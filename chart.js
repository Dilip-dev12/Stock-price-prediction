/**
 * CHART.JS - Canvas Chart Rendering
 * StockOracle - AI Stock Price Prediction
 * Author: Dilip.R | Reg: 711524BCS039
 */

/* ===== BACKGROUND ANIMATED CHART ===== */
function initBackgroundChart() {
  const canvas = document.getElementById('chartBg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  let points = [];
  const numPts = 80;

  function generatePoints() {
    points = [];
    let y = canvas.height * 0.6;
    for (let i = 0; i < numPts; i++) {
      y += (Math.random() - 0.48) * 18;
      y = Math.min(Math.max(y, canvas.height * 0.2), canvas.height * 0.9);
      points.push({ x: (i / (numPts - 1)) * canvas.width, y });
    }
  }
  generatePoints();

  let offset = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    offset = (offset + 0.4) % (canvas.width / numPts);

    const shifted = points.map((p, i) => ({ x: p.x - offset + (canvas.width / numPts), y: p.y }));

    // Gradient fill
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, 'rgba(0,229,160,0.25)');
    grad.addColorStop(1, 'rgba(0,229,160,0)');

    ctx.beginPath();
    ctx.moveTo(shifted[0].x, shifted[0].y);
    for (let i = 1; i < shifted.length - 1; i++) {
      const mx = (shifted[i].x + shifted[i + 1].x) / 2;
      const my = (shifted[i].y + shifted[i + 1].y) / 2;
      ctx.quadraticCurveTo(shifted[i].x, shifted[i].y, mx, my);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.lineTo(0, canvas.height);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.moveTo(shifted[0].x, shifted[0].y);
    for (let i = 1; i < shifted.length - 1; i++) {
      const mx = (shifted[i].x + shifted[i + 1].x) / 2;
      const my = (shifted[i].y + shifted[i + 1].y) / 2;
      ctx.quadraticCurveTo(shifted[i].x, shifted[i].y, mx, my);
    }
    ctx.strokeStyle = 'rgba(0,229,160,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Occasionally regenerate for organic motion
    if (Math.random() < 0.005) generatePoints();

    requestAnimationFrame(draw);
  }
  draw();
}

/* ===== PREDICTION CHART ===== */
let predChartInstance = null;

function renderPredictionChart(history, predicted) {
  const canvas = document.getElementById('predChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  if (predChartInstance) {
    predChartInstance.destroy();
    predChartInstance = null;
  }

  const totalLen = history.length + predicted.length;
  const labels = [];
  for (let i = 0; i < totalLen; i++) {
    if (i < history.length) {
      labels.push(`D-${history.length - i}`);
    } else {
      labels.push(`+${i - history.length + 1}d`);
    }
  }

  const historyFull = [...history, ...Array(predicted.length).fill(null)];
  const predFull    = [...Array(history.length - 1).fill(null), history[history.length - 1], ...predicted];

  // Gradient for history
  const histGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  histGrad.addColorStop(0, 'rgba(0,170,255,0.25)');
  histGrad.addColorStop(1, 'rgba(0,170,255,0)');

  const predGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  predGrad.addColorStop(0, 'rgba(0,229,160,0.25)');
  predGrad.addColorStop(1, 'rgba(0,229,160,0)');

  predChartInstance = new SimpleChart(canvas, {
    labels,
    datasets: [
      { data: historyFull, color: '#00aaff', fillColor: histGrad, label: 'Historical' },
      { data: predFull,    color: '#00e5a0', fillColor: predGrad, label: 'Predicted', dashed: true }
    ]
  });
}

/* ===== SIMPLE CANVAS CHART CLASS ===== */
class SimpleChart {
  constructor(canvas, config) {
    this.canvas  = canvas;
    this.ctx     = canvas.getContext('2d');
    this.config  = config;
    this._destroyed = false;
    this.animate();
  }

  destroy() { this._destroyed = true; }

  animate() {
    if (this._destroyed) return;
    this.draw();
  }

  draw() {
    const { canvas, ctx, config } = this;
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight || 220;
    canvas.width  = W;
    canvas.height = H;

    ctx.clearRect(0, 0, W, H);

    const PAD = { top: 16, right: 16, bottom: 36, left: 56 };
    const chartW = W - PAD.left - PAD.right;
    const chartH = H - PAD.top - PAD.bottom;

    // All data for scale
    const allVals = config.datasets.flatMap(d => d.data.filter(v => v !== null));
    const minVal = Math.min(...allVals);
    const maxVal = Math.max(...allVals);
    const range = maxVal - minVal || 1;

    const toX = (i) => PAD.left + (i / (config.labels.length - 1)) * chartW;
    const toY = (v) => PAD.top + chartH - ((v - minVal) / range) * chartH;

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = PAD.top + (i / 4) * chartH;
      ctx.beginPath(); ctx.moveTo(PAD.left, y); ctx.lineTo(PAD.left + chartW, y);
      ctx.stroke();

      const val = maxVal - (i / 4) * range;
      ctx.fillStyle = 'rgba(107,122,150,0.8)';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'right';
      ctx.fillText('$' + val.toFixed(0), PAD.left - 6, y + 4);
    }

    // X labels (every ~5)
    ctx.fillStyle = 'rgba(107,122,150,0.8)';
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    config.labels.forEach((lbl, i) => {
      if (i % 5 === 0 || i === config.labels.length - 1) {
        ctx.fillText(lbl, toX(i), H - 8);
      }
    });

    // Divider line (historical/predicted boundary)
    const histLen = config.datasets[0].data.filter(v => v !== null).length;
    const divX = toX(histLen - 1);
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.moveTo(divX, PAD.top); ctx.lineTo(divX, PAD.top + chartH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw datasets
    config.datasets.forEach(ds => {
      const pts = ds.data
        .map((v, i) => v !== null ? { x: toX(i), y: toY(v) } : null)
        .filter(Boolean);
      if (!pts.length) return;

      // Fill area
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      pts.forEach((p, i) => {
        if (i > 0) {
          const prev = pts[i - 1];
          const mx = (prev.x + p.x) / 2;
          ctx.quadraticCurveTo(prev.x, prev.y, mx, (prev.y + p.y) / 2);
        }
      });
      ctx.lineTo(pts[pts.length - 1].x, PAD.top + chartH);
      ctx.lineTo(pts[0].x, PAD.top + chartH);
      ctx.closePath();
      ctx.fillStyle = ds.fillColor;
      ctx.fill();

      // Stroke
      ctx.beginPath();
      if (ds.dashed) ctx.setLineDash([6, 3]);
      ctx.moveTo(pts[0].x, pts[0].y);
      pts.forEach((p, i) => {
        if (i > 0) {
          const prev = pts[i - 1];
          const mx = (prev.x + p.x) / 2;
          ctx.quadraticCurveTo(prev.x, prev.y, mx, (prev.y + p.y) / 2);
        }
      });
      ctx.strokeStyle = ds.color;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);

      // Last point dot
      const last = pts[pts.length - 1];
      ctx.beginPath();
      ctx.arc(last.x, last.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = ds.color;
      ctx.fill();
    });
  }
}
