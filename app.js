/**
 * APP.JS - Main Application Logic
 * StockOracle - AI Stock Price Prediction
 * Author: Dilip.R | Reg: 711524BCS039
 */

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
  initBackgroundChart();
  initTicker();
  renderMarketGrid();
  initScrollAnimations();
  initStatCounters();

  // Enter key prediction
  document.getElementById('stockInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') predictStock();
  });

  // Uppercase input
  document.getElementById('stockInput').addEventListener('input', (e) => {
    e.target.value = e.target.value.toUpperCase();
  });
});

/* ===== TICKER TAPE ===== */
function initTicker() {
  const ticker = document.getElementById('ticker');
  const items = [...TICKER_DATA, ...TICKER_DATA]; // duplicate for seamless scroll
  ticker.innerHTML = items.map(s => `
    <div class="ticker-item">
      <span class="ticker-sym">${s.sym}</span>
      <span class="ticker-price">$${s.price.toLocaleString()}</span>
      <span class="${s.change >= 0 ? 'ticker-up' : 'ticker-down'}">
        ${s.change >= 0 ? '▲' : '▼'} ${Math.abs(s.change)}%
      </span>
    </div>
  `).join('');

  // Simulate live price updates
  setInterval(() => {
    document.querySelectorAll('.ticker-item').forEach((el, i) => {
      const stock = items[i % items.length];
      if (!stock) return;
      const delta = (Math.random() - 0.49) * 0.1;
      stock.price = parseFloat((stock.price * (1 + delta)).toFixed(2));
      stock.change = parseFloat((stock.change + delta * 10).toFixed(2));

      const priceEl  = el.querySelector('.ticker-price');
      const changeEl = el.querySelector('.ticker-up, .ticker-down');
      if (priceEl) priceEl.textContent = '$' + stock.price.toLocaleString();
      if (changeEl) {
        changeEl.textContent = (stock.change >= 0 ? '▲ ' : '▼ ') + Math.abs(stock.change).toFixed(2) + '%';
        changeEl.className = stock.change >= 0 ? 'ticker-up' : 'ticker-down';
      }
    });
  }, 2500);
}

/* ===== MARKET GRID ===== */
function renderMarketGrid() {
  const grid = document.getElementById('marketGrid');
  if (!grid) return;

  grid.innerHTML = Object.entries(STOCKS).map(([sym, s]) => {
    const isPos = s.change >= 0;
    const barW  = Math.abs(s.change) * 8;
    return `
      <div class="market-card fade-in" onclick="quickPick('${sym}')">
        <div class="mc-ticker">${sym}</div>
        <div class="mc-name">${s.name}</div>
        <div class="mc-price">$${s.price.toFixed(2)}</div>
        <div class="mc-change ${isPos ? 'positive' : 'negative'}">
          ${isPos ? '▲' : '▼'} ${Math.abs(s.change)}%
        </div>
        <div class="mc-bar">
          <div class="mc-bar-fill" style="width:${Math.min(barW,100)}%; background:${isPos ? 'var(--green)' : 'var(--red)'}"></div>
        </div>
      </div>
    `;
  }).join('');

  // Animate market cards in view
  setTimeout(() => {
    document.querySelectorAll('.market-card').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), i * 60);
    });
  }, 400);

  // Live market price updates
  setInterval(() => {
    document.querySelectorAll('.market-card').forEach((el) => {
      const sym = el.querySelector('.mc-ticker').textContent;
      const s   = STOCKS[sym];
      if (!s) return;
      const delta = (Math.random() - 0.49) * 0.008;
      s.price  = parseFloat((s.price  * (1 + delta)).toFixed(2));
      s.change = parseFloat((s.change + delta * 100 * 0.3).toFixed(2));

      const isPos = s.change >= 0;
      el.querySelector('.mc-price').textContent = '$' + s.price.toFixed(2);
      const chEl = el.querySelector('.mc-change');
      chEl.textContent = (isPos ? '▲ ' : '▼ ') + Math.abs(s.change).toFixed(2) + '%';
      chEl.className   = 'mc-change ' + (isPos ? 'positive' : 'negative');
    });
  }, 3000);
}

/* ===== QUICK PICK ===== */
function quickPick(sym) {
  document.getElementById('stockInput').value = sym;
  predictStock();
  document.getElementById('predict').scrollIntoView({ behavior: 'smooth' });
}

/* ===== MODEL SELECT ===== */
function selectModel(el, model) {
  document.querySelectorAll('.model-opt').forEach(o => o.classList.remove('active'));
  el.classList.add('active');
}

/* ===== MAIN PREDICTION LOGIC ===== */
function predictStock() {
  const sym = document.getElementById('stockInput').value.trim().toUpperCase();
  if (!sym) return showError('Please enter a stock symbol.');

  const resultPanel  = document.getElementById('resultPanel');
  const placeholder  = resultPanel.querySelector('.result-placeholder');
  const resultContent = document.getElementById('resultContent');

  // Show loading
  placeholder.innerHTML = `
    <div class="spinner"></div>
    <p style="color: var(--text-muted); font-size:0.85rem;">Analyzing ${sym} with AI model...</p>
  `;
  placeholder.style.display = 'flex';
  placeholder.style.flexDirection = 'column';
  resultContent.style.display = 'none';

  // Simulate API delay
  setTimeout(() => {
    const stock = STOCKS[sym];
    if (!stock) {
      placeholder.innerHTML = `
        <div class="placeholder-icon" style="color:var(--red)">✕</div>
        <p style="color:var(--red)">Symbol "${sym}" not found. Try AAPL, TSLA, MSFT...</p>
      `;
      return;
    }

    const { history, predicted } = generatePriceData(stock.price);
    const meta = getPredictionMeta(predicted, stock.price);

    // Populate result UI
    document.getElementById('resTicker').textContent = sym;
    document.getElementById('resName').textContent   = stock.name;
    document.getElementById('resPrice').textContent  = '$' + stock.price.toFixed(2);

    const isPos = meta.pctChange > 0;
    const changeEl = document.getElementById('resChange');
    changeEl.textContent  = (isPos ? '+' : '') + meta.pctChange + '% (7d forecast)';
    changeEl.className    = 'result-change ' + (isPos ? 'positive' : 'negative');

    document.getElementById('predSummary').innerHTML = `
      <div class="pred-item">
        <div class="pred-val ${isPos ? 'positive' : 'negative'}">$${meta.finalPrice}</div>
        <div class="pred-lbl">7-Day Target</div>
      </div>
      <div class="pred-item">
        <div class="pred-val" style="color:var(--green)">$${meta.high}</div>
        <div class="pred-lbl">7-Day High</div>
      </div>
      <div class="pred-item">
        <div class="pred-val" style="color:var(--red)">$${meta.low}</div>
        <div class="pred-lbl">7-Day Low</div>
      </div>
    `;

    const confFill = document.getElementById('confFill');
    document.getElementById('confPct').textContent = meta.confidence + '%';
    confFill.style.width = '0%';
    setTimeout(() => { confFill.style.width = meta.confidence + '%'; }, 100);

    placeholder.style.display  = 'none';
    resultContent.style.display = 'block';

    renderPredictionChart(history, predicted);
  }, 1400);
}

/* ===== SCROLL ANIMATIONS ===== */
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.step-card, .fade-in').forEach(el => {
    el.classList.add('fade-in');
    observer.observe(el);
  });
}

/* ===== STAT COUNTERS ===== */
function initStatCounters() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el = e.target;
        const target = parseInt(el.dataset.target);
        let current = 0;
        const step = target / 60;
        const timer = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = Math.round(current);
          if (current >= target) clearInterval(timer);
        }, 16);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-num').forEach(el => observer.observe(el));
}

/* ===== SHOW ERROR ===== */
function showError(msg) {
  const placeholder = document.querySelector('.result-placeholder');
  if (placeholder) {
    placeholder.innerHTML = `
      <div class="placeholder-icon" style="color:var(--red)">⚠</div>
      <p style="color:var(--yellow)">${msg}</p>
    `;
    placeholder.style.display = 'flex';
    document.getElementById('resultContent').style.display = 'none';
  }
}
