// Deployment fee quote for Zenith EVM Testnet (chain 936486).
// Uses the network's own standard quote (eth_maxPriorityFeePerGas / eth_gasPrice / eth_feeHistory)
// and never goes below it. No "lower tier" tricks: a transaction priced under the standard quote can be
// rejected as underpriced by the RPC.

function wei(value) {
  if (typeof value === "bigint") return value >= 0n ? value : null;
  return typeof value === "string" && /^0x[\da-f]+$/i.test(value) ? BigInt(value) : null;
}

async function within(promise, ms) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("Network fee quote timed out")), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

const order = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const positive = n => n !== null && n > 0n;
const max = (a, b) => (a > b ? a : b);
// +25% gas headroom over the node estimate (unused gas is refunded)
const paddedGas = gas => gas + (gas + 3n) / 4n;
// Fee cap: room for the base fee to double plus the tip, so the transaction cannot be priced out by a base fee bump
const gasCap = (base, tip) => base * 2n + tip;

export async function deploymentFees(client, request) {
  const budget = 5000;
  const account = typeof request.account === "string" ? request.account : request.account?.address;
  const call = (method, params = []) => within(client.request({ method, params }), budget);
  const prices = Promise.allSettled([
    call("eth_feeHistory", ["0x10", "latest", [25]]),
    call("eth_maxPriorityFeePerGas"),
    call("eth_gasPrice"),
    call("eth_getBlockByNumber", ["latest", false]),
    account ? call("eth_getBalance", [account, "latest"]) : Promise.resolve(null),
  ]);
  const [gas, results] = await Promise.all([client.estimateGas(request), prices]);
  const [historyResult, priorityQuote, priceQuote, headResult, balanceResult] = results.map(item => item.value);
  const head = headResult ?? null;

  if (gas <= 0n) throw new Error("The network returned an empty gas estimate");

  let gasLimit = paddedGas(gas);
  const blockLimit = wei(head?.gasLimit);
  if (blockLimit !== null && gas > blockLimit) throw new Error("This deployment is larger than the network block gas limit");
  if (blockLimit !== null && gasLimit > blockLimit) gasLimit = blockLimit;

  // Base fee for the next block (last element of feeHistory), falling back to the latest block
  const baseFees = Array.isArray(historyResult?.baseFeePerGas) ? historyResult.baseFeePerGas : [];
  const base = wei(baseFees[baseFees.length - 1]) ?? wei(head?.baseFeePerGas);
  const nodeGasPrice = wei(priceQuote);
  const nodeTip = wei(priorityQuote);

  // Legacy fallback when the node does not expose EIP-1559 data
  if (base === null) return nodeGasPrice ? { gas: gasLimit, gasPrice: nodeGasPrice } : { gas: gasLimit };

  // Standard tip: the node's own quote, and what the node's gas price implies above the base fee
  const impliedTip = nodeGasPrice !== null && nodeGasPrice > base ? nodeGasPrice - base : null;
  let standardTip = max(nodeTip ?? 0n, impliedTip ?? 0n);

  // Recent network tip (25th percentile of the last blocks that paid one) — never pay less than what the network actually takes
  const rewards = Array.isArray(historyResult?.reward)
    ? historyResult.reward.map(row => wei(row?.[0])).filter(positive).sort(order)
    : [];
  const recentTip = rewards.length >= 4 ? rewards[Math.floor((rewards.length - 1) / 4)] : null;

  let tip = recentTip !== null ? max(standardTip, recentTip) : standardTip;
  if (!positive(tip)) tip = 1n;

  // Keep the quote affordable: if the wallet cannot cover the higher recent-tip price, use the node's own standard quote
  const balance = wei(balanceResult);
  const value = typeof request.value === "bigint" ? request.value : 0n;
  if (balance !== null && gasLimit * gasCap(base, tip) + value > balance && positive(standardTip)) {
    tip = standardTip;
  }
  if (!positive(tip)) tip = 1n;

  // Fee cap can never be lower than the node's quoted gas price
  let maxFeePerGas = gasCap(base, tip);
  if (nodeGasPrice !== null) maxFeePerGas = max(maxFeePerGas, nodeGasPrice + tip);
  return { gas: gasLimit, maxPriorityFeePerGas: tip, maxFeePerGas };
}

export async function submitWithDeploymentFees(quote, send) {
  return send();
}

export function feePaid(receipt) {
  return typeof receipt?.gasUsed === "bigint" && typeof receipt?.effectiveGasPrice === "bigint"
    ? (receipt.gasUsed * receipt.effectiveGasPrice).toString()
    : null;
}

export function formatZthFee(raw) {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) return null;
  const amount = BigInt(raw);
  const precision = 10n ** 18n;
  const fraction = (amount % precision).toString().padStart(18, "0").replace(/0+$/, "");
  return `${amount / precision}${fraction ? `.${fraction}` : ""} ZTH`;
}
