(function () {
  'use strict';
  var apps = [
    { name: 'ZenithProof', blurb: 'Create an identity and publish document proofs, certificates, and badges on chain', url: 'https://zenithproofvault.assistant-7dd.workers.dev/' },
    { name: 'Zenith Console', blurb: 'Create a token or swap existing assets on the Zenith testnet', url: 'https://zenithconsole.assistant-7dd.workers.dev/#/' },
    { name: 'ZenithNFT', blurb: 'Mint, list, or collect NFTs using ZTH', url: 'https://zenithnftmarket.assistant-7dd.workers.dev' },
    { name: 'ZenithFinance', blurb: 'Claim DREAM tokens and explore the DeFi workspace on testnet', url: 'https://zenithfinance.pages.dev' },
    { name: 'ZenithKit', blurb: 'Track transactions, deploy contracts, and play Sudoku on chain', url: 'https://zenithkit.assistant-7dd.workers.dev/#/' },
    { name: 'Roundtrip', blurb: 'Move test ZRT between Zenith and Sepolia with burn and mint', url: 'https://roundtrip-33p.pages.dev/' }
  ];
  var currentByHost = {
    'zenithconsole.assistant-7dd.workers.dev': 'Zenith Console',
    'zenithnftmarket.assistant-7dd.workers.dev': 'ZenithNFT',
    'zenithfinance.pages.dev': 'ZenithFinance',
    'zenithkit.assistant-7dd.workers.dev': 'ZenithKit',
    'roundtrip-33p.pages.dev': 'Roundtrip'
  };
  var current = currentByHost[location.hostname];
  if (!current) return;
  var listed = apps.filter(function (app) { return app.name !== current; });
  var styleId = 'zenith-dapps-style';
  function addStyle() {
    if (document.getElementById(styleId) || !document.head) return;
    var style = document.createElement('style');
    style.id = styleId;
    style.textContent = '.zenith-dapps{margin-top:clamp(20px,3vw,34px);margin-bottom:0;min-width:0}.zenith-dapps[hidden],.zenith-dapps-old{display:none!important}.zenith-dapps-head{margin-bottom:4px}.zenith-dapps-title{margin:0;font-size:clamp(1.1rem,2vw,1.45rem);line-height:1.25;letter-spacing:-.02em;font-weight:700}.zenith-dapps-sub{margin:4px 0 0;font-size:.85rem;line-height:1.5;opacity:.62}.zenith-dapps-list{list-style:none;margin:12px 0 0;padding:0}.zenith-dapps-item+.zenith-dapps-item{border-top:1px solid rgba(127,127,127,.18);border-top:1px solid color-mix(in srgb,currentColor 16%,transparent)}.zenith-dapps-link{display:grid;grid-template-columns:minmax(145px,.65fr) minmax(0,1.35fr);align-items:baseline;gap:6px 24px;padding:11px 2px;color:inherit;text-decoration:none}.zenith-dapps-link:hover .zenith-dapps-name{text-decoration:underline;text-underline-offset:3px}.zenith-dapps-name{font-size:.9rem;font-weight:700;line-height:1.35;color:var(--color-primary,var(--primary,rgb(var(--accent,12 130 117))))}.zenith-dapps-desc{font-size:.82rem;line-height:1.55;opacity:.68}@media(max-width:640px){.zenith-dapps-link{grid-template-columns:1fr;gap:3px;padding:12px 0}.zenith-dapps-desc{font-size:.8rem}}';
    document.head.appendChild(style);
  }
  function isHome() {
    if (location.hostname === 'zenithconsole.assistant-7dd.workers.dev' || location.hostname === 'zenithfinance.pages.dev' || location.hostname === 'zenithkit.assistant-7dd.workers.dev') {
      return !location.hash || location.hash === '#' || location.hash === '#/';
    }
    return true;
  }
  function ensure() {
    if (!document.body) return;
    var main = document.querySelector('main');
    if (!main) return;
    var card = document.getElementById('zenith-dapps-card');
    if (!card) {
      card = document.createElement('section');
      card.className = 'card zenith-dapps';
      card.id = 'zenith-dapps-card';
      card.setAttribute('aria-labelledby', 'zenith-dapps-title');
      card.innerHTML = '<div class="zenith-dapps-head"><h2 class="zenith-dapps-title" id="zenith-dapps-title">Explore Zenith dApps</h2><p class="zenith-dapps-sub">Five apps built on the Zenith testnet</p></div><ul class="zenith-dapps-list">' + listed.map(function (app) {
        return '<li class="zenith-dapps-item"><a class="zenith-dapps-link" href="' + app.url + '" target="_blank" rel="noopener"><span class="zenith-dapps-name">' + app.name + '</span><span class="zenith-dapps-desc">' + app.blurb + '</span></a></li>';
      }).join('') + '</ul>';
    }
    if (card.parentNode !== main || main.lastElementChild !== card) main.appendChild(card);
    var oldTitle = document.getElementById('explore-title');
    if (oldTitle) {
      var oldCard = oldTitle.closest('section');
      if (oldCard && oldCard !== card) oldCard.classList.add('zenith-dapps-old');
    }
    card.hidden = !isHome();
  }
  var queued = false;
  function queue() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(function () { queued = false; ensure(); });
  }
  addStyle();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensure); else ensure();
  window.addEventListener('hashchange', queue);
  if (window.MutationObserver) new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
})();
