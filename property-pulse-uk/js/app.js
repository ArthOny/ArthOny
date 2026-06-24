/* Property Pulse UK — Dashboard App JS */

/* ── TAB NAVIGATION ──────────────────────────────────────── */
const navItems = document.querySelectorAll('.nav-item[data-tab]');
const tabPanels = document.querySelectorAll('.tab-panel');
const topbarTitle = document.getElementById('topbar-title');
const topbarSub   = document.getElementById('topbar-sub');

const tabMeta = {
  'deal-radar':  ['Deal Radar', 'Scanning UK listings against your criteria'],
  'brrrr-calc':  ['BRRRR Calculator', 'Model any deal with Scotland LBTT & England SDLT'],
  'yield-map':   ['Yield Heat Map', 'Rental yield by region — click to explore'],
  'portfolio':   ['Portfolio Tracker', 'Menuchah Property Group — live performance'],
  'ai-coach':    ['AI Investment Coach', 'Powered by Claude Haiku'],
  'alerts':      ['Smart Alerts', 'Deal alerts that fire only when criteria are met'],
};

navItems.forEach(item => {
  item.addEventListener('click', () => {
    const tab = item.dataset.tab;
    navItems.forEach(n => n.classList.remove('active'));
    tabPanels.forEach(p => p.classList.remove('active'));
    item.classList.add('active');
    document.getElementById(`tab-${tab}`)?.classList.add('active');
    if (tabMeta[tab]) {
      topbarTitle.textContent = tabMeta[tab][0];
      topbarSub.textContent   = tabMeta[tab][1];
    }
  });
});

/* ── DEAL RADAR DATA ─────────────────────────────────────── */
const DEALS = [
  { id:1, title:'3-Bed Terrace, Paisley',   addr:'PA1 2NR · Renfrewshire', price:148000, rent:1125, yield:9.1, score:8.7, strategy:'BRRRR', cf:318, icon:'🏠' },
  { id:2, title:'4-Bed End-Terrace, Paisley',addr:'PA3 4JL · Renfrewshire', price:172000, rent:1400, yield:9.8, score:9.1, strategy:'HMO',   cf:490, icon:'🏚️' },
  { id:3, title:'2-Bed Flat, Renfrew',       addr:'PA4 0AB · Renfrewshire', price:89500,  rent:750,  yield:10.1,score:8.2, strategy:'BTL',   cf:212, icon:'🏢' },
  { id:4, title:'3-Bed Semi, Linwood',       addr:'PA3 3GL · Renfrewshire', price:131000, rent:975,  yield:8.9, score:7.8, strategy:'BRRRR', cf:267, icon:'🏡' },
  { id:5, title:'5-Bed Detached, Johnstone', addr:'PA5 8ST · Renfrewshire', price:195000, rent:1750, yield:10.8,score:9.3, strategy:'HMO',   cf:612, icon:'🏘️' },
  { id:6, title:'2-Bed Flat, Glasgow',       addr:'G14 0DL · Glasgow City', price:95000,  rent:780,  yield:9.9, score:8.4, strategy:'BTL',   cf:231, icon:'🏢' },
  { id:7, title:'3-Bed Terrace, Greenock',   addr:'PA15 2RN · Inverclyde',  price:79500,  rent:875,  yield:13.2,score:9.6, strategy:'BRRRR', cf:421, icon:'🏠' },
];

function scoreClass(s) {
  if (s >= 8) return 'score-high';
  if (s >= 6) return 'score-mid';
  return 'score-low';
}

function renderDeals(deals) {
  const grid = document.getElementById('deals-grid');
  grid.innerHTML = deals.map(d => `
    <div class="deal-card">
      <div class="deal-img">
        <span class="deal-img-placeholder">${d.icon}</span>
        <div class="deal-score-badge ${scoreClass(d.score)}">
          <span class="score-num">${d.score}</span>
          <span class="score-max">/10</span>
        </div>
        <div class="deal-strategy-tag">${d.strategy}</div>
      </div>
      <div class="deal-body">
        <div class="deal-price">£${d.price.toLocaleString()}</div>
        <div class="deal-title">${d.title} · ${d.addr}</div>
        <div class="deal-metrics">
          <div class="deal-metric">
            <div class="deal-metric-lbl">Gross Yield</div>
            <div class="deal-metric-val green">${d.yield}%</div>
          </div>
          <div class="deal-metric">
            <div class="deal-metric-lbl">Monthly CF</div>
            <div class="deal-metric-val green">+£${d.cf}</div>
          </div>
          <div class="deal-metric">
            <div class="deal-metric-lbl">Monthly Rent</div>
            <div class="deal-metric-val">£${d.rent}/mo</div>
          </div>
          <div class="deal-metric">
            <div class="deal-metric-lbl">BRRRR Score</div>
            <div class="deal-metric-val">${d.score}/10</div>
          </div>
        </div>
        <div class="deal-card-btns">
          <button class="btn btn-primary btn-sm" onclick="loadDealIntoCalc(${d.id})">Analyse</button>
          <button class="btn btn-outline btn-sm">💾 Save</button>
        </div>
      </div>
    </div>`).join('');
}

renderDeals(DEALS);
document.getElementById('deal-count').textContent = DEALS.length;

/* ── FILTER RADAR ────────────────────────────────────────── */
document.getElementById('f-price').addEventListener('input', e => {
  document.getElementById('price-label').textContent = `£${parseInt(e.target.value).toLocaleString()}`;
});
document.getElementById('f-yield').addEventListener('input', e => {
  document.getElementById('yield-label').textContent = `${parseFloat(e.target.value).toFixed(1)}%`;
});
document.getElementById('f-bscore').addEventListener('input', e => {
  document.getElementById('bscore-label').textContent = parseFloat(e.target.value).toFixed(1);
});

document.querySelectorAll('.strategy-pill').forEach(pill => {
  pill.addEventListener('click', () => pill.classList.toggle('active'));
});

document.querySelectorAll('#countryToggle .country-opt').forEach(opt => {
  opt.addEventListener('click', () => {
    opt.parentElement.querySelectorAll('.country-opt').forEach(o => o.classList.remove('active'));
    opt.classList.add('active');
  });
});

document.getElementById('scan-btn').addEventListener('click', () => {
  const btn = document.getElementById('scan-btn');
  btn.textContent = '⏳ Scanning…';
  btn.disabled = true;
  setTimeout(() => {
    const maxPrice = parseInt(document.getElementById('f-price').value);
    const minYield = parseFloat(document.getElementById('f-yield').value);
    const minScore = parseFloat(document.getElementById('f-bscore').value);
    const filtered = DEALS.filter(d => d.price <= maxPrice && d.yield >= minYield && d.score >= minScore);
    renderDeals(filtered);
    document.getElementById('deal-count').textContent = filtered.length;
    btn.textContent = '📡 Scan Listings Now';
    btn.disabled = false;
  }, 900);
});

/* ── BRRRR CALCULATOR ────────────────────────────────────── */
let calcCountry = 'scotland';

document.querySelectorAll('#calcCountryToggle .country-opt').forEach(opt => {
  opt.addEventListener('click', () => {
    opt.parentElement.querySelectorAll('.country-opt').forEach(o => o.classList.remove('active'));
    opt.classList.add('active');
    calcCountry = opt.dataset.country;
    runCalc();
  });
});

function fmt(n) { return '£' + Math.round(n).toLocaleString(); }
function pct(n) { return n.toFixed(1) + '%'; }

function calcLBTT(price) {
  /* Scotland LBTT (non-residential BTL with ADS) */
  let tax = 0;
  const bands = [[145000,0],[105000,.02],[75000,.05],[425000,.10],[Infinity,.12]];
  let remaining = price;
  const rows = [];
  const thresholds = [145000,250000,325000,750000,Infinity];
  const prev = [0,145000,250000,325000,750000];
  for (let i=0; i<bands.length; i++) {
    const slice = Math.min(Math.max(price - prev[i], 0), bands[i][0]);
    const band_tax = slice * bands[i][1];
    if (bands[i][1] > 0) {
      rows.push({ label: `£${prev[i].toLocaleString()}–${thresholds[i]===Infinity?'above':('£'+thresholds[i].toLocaleString())} @ ${(bands[i][1]*100).toFixed(0)}%`, val: fmt(band_tax) });
    }
    tax += band_tax;
  }
  // ADS = 6% of full purchase price for additional dwelling
  const ads = price * 0.06;
  rows.push({ label: `Additional Dwelling Supplement (6%)`, val: fmt(ads) });
  tax += ads;
  return { total: tax, rows };
}

function calcSDLT(price) {
  /* England SDLT with 3% additional dwelling surcharge */
  let tax = 0;
  const rows = [];
  const bands = [
    { from:0,      to:250000, rate:0.03 },
    { from:250000, to:925000, rate:0.08 },
    { from:925000, to:1500000,rate:0.13 },
    { from:1500000,to:Infinity,rate:0.15},
  ];
  for (const b of bands) {
    const slice = Math.min(Math.max(price - b.from, 0), b.to - b.from);
    const band_tax = slice * b.rate;
    if (band_tax > 0) {
      rows.push({ label: `£${b.from.toLocaleString()}–${b.to===Infinity?'above':('£'+b.to.toLocaleString())} @ ${(b.rate*100).toFixed(0)}% (incl 3% surcharge)`, val: fmt(band_tax) });
    }
    tax += band_tax;
  }
  return { total: tax, rows };
}

function calcBRRRR() {
  const purchase   = parseFloat(document.getElementById('inp-purchase').value)   || 0;
  const refurb     = parseFloat(document.getElementById('inp-refurb').value)      || 0;
  const arv        = parseFloat(document.getElementById('inp-arv').value)         || 0;
  const rent       = parseFloat(document.getElementById('inp-rent').value)        || 0;
  const expenses   = parseFloat(document.getElementById('inp-expenses').value)    || 0;
  const ltv        = parseFloat(document.getElementById('sl-ltv').value)          / 100;
  const rate       = parseFloat(document.getElementById('sl-rate').value)         / 100;
  const mgmtPct    = parseFloat(document.getElementById('sl-mgmt').value)         / 100;

  const tax = calcCountry === 'scotland' ? calcLBTT(purchase) : calcSDLT(purchase);
  const totalIn    = purchase + refurb + tax.total + 2500; // +£2500 legal fees estimate
  const refiAmount = arv * ltv;
  const cashOut    = refiAmount - (purchase * 0.75 + refurb); // simplified equity release calc
  const leftIn     = totalIn - Math.max(cashOut, 0);
  const mortgage   = (refiAmount * rate) / 12;
  const mgmt       = rent * mgmtPct;
  const cf         = rent - expenses - mortgage - mgmt;
  const grossYield = arv > 0 ? (rent * 12) / arv * 100 : 0;
  const netYield   = arv > 0 ? ((rent - expenses - mgmt) * 12) / arv * 100 : 0;
  const roi        = leftIn > 0 ? (cf * 12) / leftIn * 100 : null;

  // BRRRR score
  const cashRecovery = totalIn > 0 ? cashOut / totalIn : 0;
  const crScore      = Math.min(10, Math.max(0, cashRecovery * 12.5)) * 0.40;
  const yScore       = Math.min(10, Math.max(0, (grossYield / 9) * 10)) * 0.30;
  const cfScore      = cf > 0 ? Math.min(10, (cf / 500) * 10) * 0.20 : 0;
  const leftScore    = (leftIn < totalIn * 0.3) ? 10 * 0.10 : Math.max(0, 10 - (leftIn / totalIn) * 10) * 0.10;
  const rawScore     = crScore + yScore + cfScore + leftScore;
  const score        = Math.min(10, Math.max(0, rawScore));

  return { purchase, refurb, arv, rent, expenses, ltv, rate, mgmtPct,
    tax, totalIn, refiAmount, cashOut, leftIn, mortgage, cf, grossYield, netYield, roi, score };
}

function runCalc() {
  const d = calcBRRRR();

  /* score display */
  const scoreEl = document.getElementById('bsd-score');
  scoreEl.textContent = d.score.toFixed(1);
  scoreEl.className = 'bsd-score ' + (d.score >= 7 ? 'score-green' : d.score >= 5 ? 'score-amber' : 'score-red');
  document.getElementById('bsd-verdict').textContent =
    d.score >= 8 ? 'BRRRR Ready — Refinance Positive' :
    d.score >= 6 ? 'Viable Deal — Review Cash Flow' :
    d.score >= 4 ? 'Marginal — Check Your Numbers' :
    'Caution — Deal Needs Work';
  document.getElementById('bsd-sub').textContent =
    d.cashOut > 0
      ? `Cash released covers ${Math.round((d.cashOut / d.totalIn) * 100)}% of total investment`
      : 'Cash not fully recovered on refinance';

  /* results */
  document.getElementById('r-total-in').textContent   = fmt(d.totalIn);
  document.getElementById('r-arv').textContent         = fmt(d.arv);
  document.getElementById('r-refi').textContent        = fmt(d.refiAmount);
  document.getElementById('r-cash-out').textContent    = (d.cashOut > 0 ? '+' : '') + fmt(d.cashOut);
  document.getElementById('r-cash-out').className      = 'result-row-val ' + (d.cashOut > 0 ? 'green' : 'red');
  document.getElementById('r-left-in').textContent     = fmt(d.leftIn);
  document.getElementById('r-mortgage').textContent    = fmt(d.mortgage) + '/mo';
  document.getElementById('r-cf').textContent          = (d.cf >= 0 ? '+' : '') + fmt(d.cf) + '/mo';
  document.getElementById('r-cf').className            = 'result-row-val ' + (d.cf >= 0 ? 'green' : 'red');
  document.getElementById('r-gross-yield').textContent = pct(d.grossYield);
  document.getElementById('r-net-yield').textContent   = pct(d.netYield);
  document.getElementById('r-net-yield').className     = 'result-row-val ' + (d.netYield >= 5 ? 'green' : 'amber');
  document.getElementById('r-roi').textContent         = d.roi !== null ? pct(d.roi) : '∞ (0 left in)';
  document.getElementById('r-roi').className           = 'result-row-val green';

  /* tax box */
  const taxTitle = document.getElementById('tax-title');
  taxTitle.innerHTML = calcCountry === 'scotland'
    ? '🏴󠁧󠁢󠁳󠁣󠁴󠁿 Scotland LBTT Calculation'
    : '🏴󠁧󠁢󠁥󠁮󠁧󠁿 England SDLT Calculation';
  document.getElementById('tax-rows').innerHTML = d.tax.rows.map(r =>
    `<div class="tcb-row"><span>${r.label}</span><strong>${r.val}</strong></div>`).join('');
  document.getElementById('tax-total').textContent = fmt(d.tax.total);
}

/* Wire up sliders */
function wireSlider(slId, inpId, lblId, fmt_fn) {
  const sl = document.getElementById(slId);
  const inp = document.getElementById(inpId);
  const lbl = document.getElementById(lblId);
  function update(val) {
    sl.value = val; inp.value = val;
    if (lbl) lbl.textContent = fmt_fn(val);
    runCalc();
  }
  sl.addEventListener('input', () => update(sl.value));
  inp.addEventListener('input', () => update(inp.value));
}

wireSlider('sl-purchase', 'inp-purchase', 'pp-display', v => '£' + parseInt(v).toLocaleString());
wireSlider('sl-refurb',   'inp-refurb',   'rc-display', v => '£' + parseInt(v).toLocaleString());
wireSlider('sl-arv',      'inp-arv',      'arv-display',v => '£' + parseInt(v).toLocaleString());
wireSlider('sl-rent',     'inp-rent',     'rent-display',v => '£' + parseInt(v).toLocaleString());
document.getElementById('inp-expenses').addEventListener('input', () => {
  document.getElementById('exp-display').textContent = '£' + parseInt(document.getElementById('inp-expenses').value).toLocaleString();
  runCalc();
});
document.getElementById('sl-ltv').addEventListener('input', e => {
  document.getElementById('ltv-display').textContent = e.target.value + '%'; runCalc();
});
document.getElementById('sl-rate').addEventListener('input', e => {
  document.getElementById('rate-display').textContent = parseFloat(e.target.value).toFixed(2) + '%'; runCalc();
});
document.getElementById('sl-mgmt').addEventListener('input', e => {
  document.getElementById('mgmt-display').textContent = e.target.value + '%'; runCalc();
});

runCalc();

function loadDealIntoCalc(id) {
  const deal = DEALS.find(d => d.id === id);
  if (!deal) return;
  document.getElementById('inp-purchase').value = deal.price;
  document.getElementById('sl-purchase').value  = deal.price;
  document.getElementById('pp-display').textContent = '£' + deal.price.toLocaleString();
  document.getElementById('inp-rent').value = deal.rent;
  document.getElementById('sl-rent').value  = deal.rent;
  document.getElementById('rent-display').textContent = '£' + deal.rent.toLocaleString();
  runCalc();
  // Switch to calc tab
  document.querySelector('.nav-item[data-tab="brrrr-calc"]')?.click();
}

/* ── YIELD MAP ───────────────────────────────────────────── */
const REGION_DATA = {
  renfrewshire:{ name:'Renfrewshire', country:'Scotland', flag:'🏴󠁧󠁢󠁳󠁣󠁴󠁿', yield:9.1, avgPrice:148000, deals:12, trend:'+3.2%', lbtt:true,
    postcodes:[{d:'PA1',y:9.4},{d:'PA2',y:8.7},{d:'PA3',y:9.1},{d:'PA4',y:10.2},{d:'PA5',y:8.9}] },
  glasgow:{ name:'Glasgow City', country:'Scotland', flag:'🏴󠁧󠁢󠁳󠁣󠁴󠁿', yield:8.7, avgPrice:165000, deals:31, trend:'+2.8%', lbtt:true,
    postcodes:[{d:'G1',y:8.8},{d:'G11',y:8.5},{d:'G12',y:7.9},{d:'G14',y:9.9},{d:'G21',y:9.2}] },
  edinburgh:{ name:'Edinburgh', country:'Scotland', flag:'🏴󠁧󠁢󠁳󠁣󠁴󠁿', yield:7.4, avgPrice:285000, deals:8, trend:'+4.1%', lbtt:true,
    postcodes:[{d:'EH1',y:6.8},{d:'EH3',y:7.2},{d:'EH7',y:8.1},{d:'EH11',y:7.6},{d:'EH15',y:7.9}] },
  ayrshire:{ name:'Ayrshire', country:'Scotland', flag:'🏴󠁧󠁢󠁳󠁣󠁴󠁿', yield:10.1, avgPrice:98000, deals:17, trend:'+1.9%', lbtt:true,
    postcodes:[{d:'KA1',y:10.4},{d:'KA3',y:9.8},{d:'KA8',y:11.2},{d:'KA12',y:9.6},{d:'KA21',y:10.3}] },
  falkirk:{ name:'Falkirk', country:'Scotland', flag:'🏴󠁧󠁢󠁳󠁣󠁴󠁿', yield:8.4, avgPrice:135000, deals:9, trend:'+2.1%', lbtt:true,
    postcodes:[{d:'FK1',y:8.6},{d:'FK2',y:8.1},{d:'FK3',y:9.0}] },
  dundee:{ name:'Dundee', country:'Scotland', flag:'🏴󠁧󠁢󠁳󠁣󠁴󠁿', yield:7.9, avgPrice:142000, deals:6, trend:'+1.5%', lbtt:true,
    postcodes:[{d:'DD1',y:8.2},{d:'DD3',y:7.6},{d:'DD4',y:8.4}] },
  aberdeen:{ name:'Aberdeen', country:'Scotland', flag:'🏴󠁧󠁢󠁳󠁣󠁴󠁿', yield:7.2, avgPrice:155000, deals:5, trend:'-0.8%', lbtt:true,
    postcodes:[{d:'AB10',y:7.4},{d:'AB11',y:6.9},{d:'AB24',y:8.1}] },
  manchester:{ name:'Manchester', country:'England', flag:'🏴󠁧󠁢󠁥󠁮󠁧󠁿', yield:6.8, avgPrice:195000, deals:28, trend:'+3.5%', lbtt:false,
    postcodes:[{d:'M1',y:6.5},{d:'M14',y:7.2},{d:'M19',y:7.8},{d:'M40',y:7.1}] },
  liverpool:{ name:'Liverpool', country:'England', flag:'🏴󠁧󠁢󠁥󠁮󠁧󠁿', yield:7.1, avgPrice:162000, deals:22, trend:'+2.2%', lbtt:false,
    postcodes:[{d:'L1',y:6.9},{d:'L7',y:7.4},{d:'L15',y:7.8}] },
  leeds:{ name:'Leeds', country:'England', flag:'🏴󠁧󠁢󠁥󠁮󠁧󠁿', yield:6.5, avgPrice:210000, deals:19, trend:'+2.7%', lbtt:false,
    postcodes:[{d:'LS1',y:6.1},{d:'LS6',y:6.8},{d:'LS7',y:7.2},{d:'LS9',y:7.5}] },
  london:{ name:'London', country:'England', flag:'🏴󠁧󠁢󠁥󠁮󠁧󠁿', yield:4.2, avgPrice:520000, deals:4, trend:'+1.1%', lbtt:false,
    postcodes:[{d:'E1',y:4.5},{d:'N8',y:4.1},{d:'SE15',y:4.8},{d:'SW9',y:3.9}] },
};

function renderMapDetail(regionKey) {
  const r = REGION_DATA[regionKey];
  if (!r) return;
  document.getElementById('md-area').textContent    = r.name;
  document.getElementById('md-country').innerHTML   = `${r.flag} ${r.country} · ${r.lbtt ? 'LBTT' : 'SDLT'}`;
  document.getElementById('md-yield').textContent   = r.yield + '%';
  document.getElementById('md-yield').style.color   = r.yield >= 8 ? 'var(--green)' : r.yield >= 6 ? 'var(--amber)' : 'var(--red)';
  document.getElementById('md-rows').innerHTML = `
    <div class="mdc-row"><span class="mdc-row-label">Avg Property Price</span><span class="mdc-row-val">£${r.avgPrice.toLocaleString()}</span></div>
    <div class="mdc-row"><span class="mdc-row-label">BRRRR Viable Listings</span><span class="mdc-row-val green">${r.deals} deals</span></div>
    <div class="mdc-row"><span class="mdc-row-label">Annual Price Trend</span><span class="mdc-row-val ${r.trend.startsWith('+') ? 'green' : 'red'}">${r.trend}</span></div>
    <div class="mdc-row"><span class="mdc-row-label">Tax Regime</span><span class="mdc-row-val">${r.lbtt ? 'Scotland LBTT + ADS' : 'England SDLT + 3% surcharge'}</span></div>
  `;
  const maxYield = Math.max(...r.postcodes.map(p => p.y));
  document.getElementById('yield-bars').innerHTML = r.postcodes.map(p => `
    <div class="yield-bar-item">
      <span class="ybi-label">${p.d}</span>
      <div class="ybi-track">
        <div class="ybi-fill" style="width:${(p.y/maxYield)*100}%;background:${p.y>=8?'var(--green)':p.y>=6?'var(--amber)':'var(--red)'}"></div>
      </div>
      <span class="ybi-val">${p.y}%</span>
    </div>`).join('');
}

document.querySelectorAll('.region-tile').forEach(tile => {
  tile.addEventListener('click', () => {
    document.querySelectorAll('.region-tile').forEach(t => t.classList.remove('selected'));
    tile.classList.add('selected');
    renderMapDetail(tile.dataset.region);
  });
});

renderMapDetail('renfrewshire');

/* ── ALERTS TOGGLES ──────────────────────────────────────── */
document.querySelectorAll('.toggle').forEach(toggle => {
  toggle.addEventListener('click', () => toggle.classList.toggle('on'));
});

/* ── AI COACH CHAT ───────────────────────────────────────── */
const chatMessages = document.getElementById('chat-messages');
const chatInput    = document.getElementById('chat-input');
const chatSend     = document.getElementById('chat-send');

const AI_RESPONSES = {
  brrrr: `**BRRRR Analysis — 14 Ferry Rd, Paisley PA1 1JH**

Based on the property data:
- **Purchase:** £148,000 · **Refurb est.:** £18,000 · **ARV:** £185,000
- **LBTT (Scotland):** £1,010 (includes 6% ADS for additional dwelling)
- **Total capital in:** ~£169,500

**After 75% LTV refinance on ARV:**
- Refinance amount: £138,750
- Cash released: ~£28,750 (covers 70% of capital)

**Monthly performance:**
- Rent: £950 · Mortgage: ~£549 · Expenses: £180
- **Net cash flow: +£221/month**

**BRRRR Score: 8.7/10** — This is a strong BRRRR candidate. The Scotland LBTT advantage keeps your entry costs low versus an equivalent English deal.

**Risk flags:** Check planning permission for any loft conversion to support the ARV. Confirm PA1 rental demand with at least 3 comparable lettings.`,

  lbtt: `**LBTT Calculation — £165,000 additional dwelling (Scotland)**

LBTT standard rate:
- Up to £145,000: £0 (0%)
- £145,001–£165,000 = £20,000 @ 2%: **£400**
- LBTT base tax: **£400**

Additional Dwelling Supplement (ADS):
- 6% of £165,000: **£9,900**

**Total LBTT + ADS: £10,300**

Compare with SDLT in England for the same property:
- Up to £250,000 @ 3% surcharge: £4,950 + standard SDLT
- Total SDLT would be approximately **£4,950** — England is cheaper at this price point.

**Tip:** For Scotland properties under £145,000, LBTT base is £0. Combined with ADS = 6% of purchase price only. The BRRRR Calculator in this app models both regimes — switch between Scotland and England to compare.`,

  renfrewshire: `**Renfrewshire vs Glasgow BRRRR Comparison — June 2026**

| Area | Avg Price | Gross Yield | BRRRR Deals | LBTT Advantage |
|------|-----------|------------|-------------|----------------|
| Renfrewshire | £148k | 9.1% | 12 | ✓ Scotland |
| Glasgow G14 | £165k | 9.9% | 31 | ✓ Scotland |
| Glasgow G21 | £135k | 9.2% | (subset) | ✓ Scotland |

**Recommendation for you specifically (Arthur, Menuchah):**

Renfrewshire remains your strongest zone because:
1. Your existing portfolio and professional network are there
2. PA postcodes under £145k attract **zero base LBTT** (only 6% ADS)
3. You understand the local market — no information asymmetry
4. Renfrewshire has lower tenant void risk than some G postcodes

Glasgow G14/G21 is your next expansion zone. Higher deal volume (31 vs 12) means faster pipeline, but slightly higher prices reduce the LBTT zero-band advantage.

**Action:** Set your Deal Radar to PA1–PA5 + G14 and G21 simultaneously.`,

  spv: `**Limited Company (SPV) vs Personal Ownership — Scotland 2026**

**Use a Limited Company SPV if:**
- You pay 40%+ income tax (Section 24 impact is severe in personal name)
- You plan to hold more than 4–5 properties long-term
- You want to reinvest rental income into more deals (lower corp tax rate)
- You're financing via SPV BTL mortgage products

**Considerations specific to Scotland:**
- LBTT applies to company purchases — same rates as personal for residential
- SDLT equivalent (LBTT) Additional Dwelling Supplement (6%) applies regardless of structure
- Company ownership means no residential CGT rates (20%/24% vs 18%/24%)
- Corporate CGT applies at current main rate

**Menuchah Property Group SC877241 is already set up.** Your optimal structure:
- Hold new BRRRR acquisitions through the company
- Keep existing personal portfolio until refinance windows align with restructuring
- Consult your accountant on an inter-spouse transfer timing if applicable

*This is general information — always verify with a Scottish property solicitor and accountant.*`,

  section24: `**Section 24 Impact — Greenock SA Property**

Section 24 (UK-wide, including Scotland) restricts mortgage interest relief to basic rate (20%) only. You cannot deduct the full mortgage interest from rental income before paying tax.

**Your 8 Glebe St, Greenock SA property:**
- Monthly rent: £1,200 · Annual rent: £14,400
- Mortgage interest (est.): ~£3,600/year
- Under old rules: taxable income = £10,800
- Under Section 24: taxable income = £14,400, then 20% mortgage relief credit

**At 40% tax bracket:**
- Old rules: tax = £4,320
- Section 24: tax = £5,760 – £720 credit = **£5,040**
- Annual extra tax cost: **~£720**

**Mitigation:** Transfer to limited company (SPV) — mortgage interest is fully deductible as a business expense. The Greenock property's 12.2% yield gives you strong justification to absorb any SDLT/LBTT cost on restructuring.

**Recommendation:** Review SA licence compliance first (short-term let licence requirement in Scotland since 2023), then model the SPV transfer cost vs 5-year Section 24 savings.`,
};

function getBotResponse(msg) {
  const lower = msg.toLowerCase();
  if (lower.includes('brrrr') && (lower.includes('ferry') || lower.includes('paisley') || lower.includes('14'))) return AI_RESPONSES.brrrr;
  if (lower.includes('lbtt') || lower.includes('land and buildings') || lower.includes('165')) return AI_RESPONSES.lbtt;
  if (lower.includes('renfrewshire') || lower.includes('glasgow') || lower.includes('postcode')) return AI_RESPONSES.renfrewshire;
  if (lower.includes('limited company') || lower.includes('spv') || lower.includes('personal name')) return AI_RESPONSES.spv;
  if (lower.includes('section 24') || lower.includes('greenock') || lower.includes('sa property')) return AI_RESPONSES.section24;
  return `I'm analysing your question about *"${msg}"*...\n\nTo give you a precise answer, I'd need a bit more detail. Try asking about a specific property address, postcode, or strategy — for example:\n\n- "Analyse PA1 2NR at £148,000 for BRRRR"\n- "Calculate LBTT on a £175,000 Scottish property"\n- "Compare Renfrewshire vs Glasgow yield"\n\nI have full access to your portfolio data and Scotland-specific tax rates.`;
}

function appendMessage(role, text) {
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  const avatar = document.createElement('div');
  avatar.className = `chat-avatar ${role === 'bot' ? 'avatar-bot' : 'avatar-user'}`;
  avatar.textContent = role === 'bot' ? 'PP' : 'AO';
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${role === 'bot' ? 'bubble-bot' : 'bubble-user'}`;
  // Simple markdown: bold, line breaks
  bubble.innerHTML = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  div.appendChild(avatar);
  div.appendChild(bubble);
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTyping() {
  const div = document.createElement('div');
  div.className = 'chat-msg bot'; div.id = 'typing-indicator';
  div.innerHTML = `<div class="chat-avatar avatar-bot">PP</div>
    <div class="chat-bubble bubble-bot">
      <div class="chat-typing"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>
    </div>`;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendChat() {
  const msg = chatInput.value.trim();
  if (!msg) return;
  appendMessage('user', msg);
  chatInput.value = '';
  showTyping();
  setTimeout(() => {
    document.getElementById('typing-indicator')?.remove();
    appendMessage('bot', getBotResponse(msg));
  }, 1200 + Math.random() * 800);
}

chatSend.addEventListener('click', sendChat);
chatInput.addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });

document.querySelectorAll('.coach-prompt').forEach(prompt => {
  prompt.addEventListener('click', () => {
    chatInput.value = prompt.textContent.trim();
    sendChat();
    // Navigate to coach tab
    document.querySelector('.nav-item[data-tab="ai-coach"]')?.click();
  });
});
