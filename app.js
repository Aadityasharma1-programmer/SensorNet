/* ═══════════════════════════════════════════════════════════════
   SensorNet — IoT Dashboard App Logic
   Swap cfg.mode to 'api' and set cfg.apiUrl to go live on AWS
═══════════════════════════════════════════════════════════════ */

// ── Config (edit or change via UI settings) ──────────────────
const cfg = {
  mode:      'api',          // CHANGE from 'mock' to 'api'
  apiUrl:    'https://fcmz0qcdrb.execute-api.us-east-1.amazonaws.com/prod', // paste your URL
  interval:  3000,
  threshold: {
    temp: 38,
    co2:  500,
    hum:  80,
  },
  maxPoints: 25,
};

// ── State ────────────────────────────────────────────────────
const state = {
  labels:   [],
  temp:     [], hum: [], co2: [], press: [],
  prev:     { temp: null, hum: null, co2: null, press: null },
  paused:   false,
  timer:    null,
  readingN: 0,
};

// ── Charts ───────────────────────────────────────────────────
let mainChart, co2Chart, pressChart;

function mkMainChart() {
  const ctx = document.getElementById('mainChart').getContext('2d');
  mainChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: state.labels,
      datasets: [
        {
          label: 'Temp °C',
          data: state.temp,
          borderColor: '#e05e3a',
          backgroundColor: 'rgba(224,94,58,0.07)',
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: state.temp.map(v => v > cfg.threshold.temp ? '#ff4444' : '#e05e3a'),
          pointBorderColor: 'transparent',
          tension: 0.4,
          fill: true,
          yAxisID: 'yT',
        },
        {
          label: 'Humidity %',
          data: state.hum,
          borderColor: '#3a9ee0',
          backgroundColor: 'rgba(58,158,224,0.05)',
          borderWidth: 1.5,
          pointRadius: 2,
          pointBorderColor: 'transparent',
          tension: 0.4,
          fill: true,
          yAxisID: 'yH',
          borderDash: [5, 3],
        },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 400 },
      plugins: {
        legend: { display: false },
        annotation: {},
        tooltip: {
          backgroundColor: '#111318',
          borderColor: 'rgba(255,255,255,0.1)',
          borderWidth: 1,
          titleColor: '#8a8fa8',
          bodyColor: '#e8eaf0',
          callbacks: {
            label: ctx => ctx.dataset.label + ': ' + ctx.parsed.y + (ctx.datasetIndex === 0 ? '°C' : '%'),
          },
        },
      },
      scales: {
        x: {
          ticks: { color: '#4a4f66', font: { family: "'JetBrains Mono'", size: 9 }, maxTicksLimit: 8, autoSkip: true, maxRotation: 0 },
          grid: { color: 'rgba(255,255,255,0.04)' },
        },
        yT: {
          position: 'left',
          min: 15, max: 50,
          ticks: { color: '#e05e3a', font: { family: "'JetBrains Mono'", size: 9 }, callback: v => v + '°' },
          grid: { color: 'rgba(255,255,255,0.04)' },
        },
        yH: {
          position: 'right',
          min: 20, max: 90,
          ticks: { color: '#3a9ee0', font: { family: "'JetBrains Mono'", size: 9 }, callback: v => v + '%' },
          grid: { display: false },
        },
      },
    },
  });
}

function mkCO2Chart() {
  const ctx = document.getElementById('co2Chart').getContext('2d');
  co2Chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: state.labels,
      datasets: [{
        label: 'CO₂ ppm',
        data: state.co2,
        backgroundColor: state.co2.map(v => v > cfg.threshold.co2 ? 'rgba(255,68,68,0.5)' : 'rgba(224,184,58,0.35)'),
        borderColor:      state.co2.map(v => v > cfg.threshold.co2 ? '#ff4444' : '#e0b83a'),
        borderWidth: 1,
        borderRadius: 3,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false, animation: { duration: 300 },
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { display: false }, grid: { display: false } },
        y: {
          min: 350, max: 600,
          ticks: { color: '#4a4f66', font: { family: "'JetBrains Mono'", size: 9 }, maxTicksLimit: 4 },
          grid: { color: 'rgba(255,255,255,0.04)' },
        },
      },
    },
  });
}

function mkPressChart() {
  const ctx = document.getElementById('pressChart').getContext('2d');
  pressChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: state.labels,
      datasets: [{
        label: 'Pressure hPa',
        data: state.press,
        borderColor: '#3ae08a',
        backgroundColor: 'rgba(58,224,138,0.06)',
        borderWidth: 1.5,
        pointRadius: 0,
        tension: 0.5,
        fill: true,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false, animation: { duration: 300 },
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { display: false }, grid: { display: false } },
        y: {
          ticks: { color: '#4a4f66', font: { family: "'JetBrains Mono'", size: 9 }, maxTicksLimit: 3 },
          grid: { color: 'rgba(255,255,255,0.04)' },
        },
      },
    },
  });
}

function updateCharts() {
  if (!mainChart) return;

  mainChart.data.labels = [...state.labels];
  mainChart.data.datasets[0].data = [...state.temp];
  mainChart.data.datasets[1].data = [...state.hum];
  mainChart.data.datasets[0].pointBackgroundColor = state.temp.map(v =>
    v > cfg.threshold.temp ? '#ff4444' : '#e05e3a'
  );
  mainChart.update();

  co2Chart.data.labels = [...state.labels];
  co2Chart.data.datasets[0].data = [...state.co2];
  co2Chart.data.datasets[0].backgroundColor = state.co2.map(v =>
    v > cfg.threshold.co2 ? 'rgba(255,68,68,0.5)' : 'rgba(224,184,58,0.35)'
  );
  co2Chart.data.datasets[0].borderColor = state.co2.map(v =>
    v > cfg.threshold.co2 ? '#ff4444' : '#e0b83a'
  );
  co2Chart.update();

  pressChart.data.labels = [...state.labels];
  pressChart.data.datasets[0].data = [...state.press];
  pressChart.update();
}

// ── Simulated sensor reading ──────────────────────────────────
function simReading() {
  const t = Date.now();
  return {
    sensor_id: 'SN-4821',
    temp:      +(24 + Math.sin(t / 8000) * 7 + (Math.random() - 0.5) * 2.5).toFixed(1),
    humidity:  +(52 + Math.sin(t / 11000) * 13 + (Math.random() - 0.5) * 3).toFixed(1),
    co2:       Math.round(430 + Math.sin(t / 7000) * 80 + (Math.random() - 0.5) * 20),
    pressure:  +(1013 + Math.sin(t / 15000) * 5 + (Math.random() - 0.5) * 1.5).toFixed(1),
    ts:        Math.floor(t / 1000),
  };
}

// ── AWS API Fetch ─────────────────────────────────────────────
async function fetchFromAWS() {
  const res = await fetch(cfg.apiUrl, {
    method: 'GET',
    headers: { 'Accept': 'application/json' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  // Support single object OR array — take first sensor
  const r = Array.isArray(data) ? data[0] : data;
  return {
    sensor_id: r.sensor_id || 'UNKNOWN',
    temp:      parseFloat(r.temp)     || 0,
    humidity:  parseFloat(r.humidity) || 0,
    co2:       parseInt(r.co2)        || 0,
    pressure:  parseFloat(r.pressure) || 0,
    ts:        r.ts || Math.floor(Date.now() / 1000),
  };
}

// ── Get reading (mock or live) ────────────────────────────────
async function getReading() {
  if (cfg.mode === 'api' && cfg.apiUrl) {
    return await fetchFromAWS();
  }
  return simReading();
}

// ── Update a metric card ──────────────────────────────────────
function setMetric(id, value, prev, barPct, isAlert) {
  const valEl    = document.getElementById('val-' + id);
  const deltaEl  = document.getElementById('delta-' + id);
  const trendEl  = document.getElementById('trend-' + id);
  const barEl    = document.getElementById('bar-' + id);
  const badgeEl  = document.getElementById('badge-' + id);
  const cardEl   = document.getElementById('card-' + id);

  if (valEl) valEl.textContent = value;

  if (prev !== null) {
    const diff = (parseFloat(value) - parseFloat(prev));
    const absDiff = Math.abs(diff).toFixed(1);
    if (diff > 0.1) {
      trendEl.textContent = '↑'; trendEl.className = 'trend-arrow trend-up';
      deltaEl.textContent = '+' + absDiff;
    } else if (diff < -0.1) {
      trendEl.textContent = '↓'; trendEl.className = 'trend-arrow trend-dn';
      deltaEl.textContent = '−' + absDiff;
    } else {
      trendEl.textContent = '→'; trendEl.className = 'trend-arrow trend-st';
      deltaEl.textContent = 'Stable';
    }
  }

  if (barEl) barEl.style.width = Math.min(100, Math.max(0, barPct)) + '%';

  if (isAlert) {
    cardEl.classList.add('alert');
    badgeEl.textContent = 'ALERT';
    badgeEl.className = 'metric-badge';
    if (id === 'temp') barEl.classList.add('red');
  } else {
    cardEl.classList.remove('alert');
    badgeEl.textContent = 'NORMAL';
    badgeEl.className = 'metric-badge normal';
    if (id === 'temp') barEl.classList.remove('red');
  }
}

// ── Update node sidebar ───────────────────────────────────────
function updateNodes(reading) {
  const t = reading.temp;
  document.getElementById('node-temp-4821').textContent = t + '°C';
  document.getElementById('node-temp-4822').textContent = (t - 1.5).toFixed(1) + '°C';
  document.getElementById('node-temp-4830').textContent = (t + 3.2).toFixed(1) + '°C';
  document.getElementById('online-count').textContent = 3;
}

// ── Log helper ────────────────────────────────────────────────
function addLog(msg, type = '') {
  const list = document.getElementById('log-list');
  const now  = new Date().toTimeString().split(' ')[0];
  const el   = document.createElement('div');
  el.className = 'log-entry ' + type;
  el.innerHTML = `<span class="log-ts">${now}</span><span class="log-msg">${msg}</span>`;
  list.insertBefore(el, list.firstChild);
  if (list.children.length > 60) list.removeChild(list.lastChild);
}

function clearLog() {
  document.getElementById('log-list').innerHTML = '';
}

// ── Alert banner ──────────────────────────────────────────────
let lastAlertTs = 0;
function showAlert(msg) {
  const now = Date.now();
  if (now - lastAlertTs < 10000) return;
  lastAlertTs = now;
  const banner = document.getElementById('alert-banner');
  document.getElementById('alert-text').textContent = msg;
  banner.style.display = 'flex';
  setTimeout(() => { banner.style.display = 'none'; }, 8000);
}

// ── Main tick ─────────────────────────────────────────────────
async function tick() {
  const now = new Date().toTimeString().split(' ')[0];
  document.getElementById('ts-display').textContent = now;

  let reading;
  try {
    reading = await getReading();
    if (cfg.mode === 'api') {
      document.getElementById('connection-status').textContent = 'AWS CONNECTED';
      document.getElementById('connection-status').className = 'conn-ok';
    } else {
      document.getElementById('connection-status').textContent = 'SIMULATED';
      document.getElementById('connection-status').className = 'conn-mock';
    }
  } catch (err) {
    document.getElementById('connection-status').textContent = 'AWS ERROR';
    document.getElementById('connection-status').className = 'conn-err';
    addLog('Fetch failed: ' + err.message, 'error');
    return;
  }

  const { temp, humidity: hum, co2, pressure: press } = reading;
  const p = state.prev;

  // Alerts
  const tempAlert = temp > cfg.threshold.temp;
  const co2Alert  = co2  > cfg.threshold.co2;
  const humAlert  = hum  > cfg.threshold.hum;
  if (tempAlert) showAlert(`High temp on ${reading.sensor_id}: ${temp}°C`);
  if (co2Alert)  addLog(`CO₂ elevated: ${co2} ppm`, 'warn');

  // Cards
  setMetric('temp',  temp.toFixed(1), p.temp,  ((temp - 10) / 60) * 100, tempAlert);
  setMetric('hum',   hum.toFixed(1),  p.hum,   (hum / 100) * 100,         humAlert);
  setMetric('co2',   co2,             p.co2,   ((co2 - 350) / 250) * 100, co2Alert);
  setMetric('press', press.toFixed(1),p.press, ((press - 990) / 40) * 100, false);

  // History
  state.labels.push(now);
  state.temp.push(temp);
  state.hum.push(hum);
  state.co2.push(co2);
  state.press.push(press);
  if (state.labels.length > cfg.maxPoints) {
    state.labels.shift(); state.temp.shift();
    state.hum.shift(); state.co2.shift(); state.press.shift();
  }

  updateCharts();
  updateNodes(reading);

  state.prev = { temp, hum, co2, press };
  state.readingN++;
  document.getElementById('reading-count').textContent = state.readingN + ' readings';

  // Log every 5 ticks
  if (state.readingN % 5 === 0) {
    addLog(`${reading.sensor_id} — ${temp}°C · ${hum}% · ${co2}ppm`, 'ok');
  }
}

// ── Timer management ─────────────────────────────────────────
function startTimer() {
  if (state.timer) clearInterval(state.timer);
  state.timer = setInterval(() => {
    if (!state.paused) tick();
  }, cfg.interval);
}

// ── Pause / resume ────────────────────────────────────────────
document.getElementById('btn-pause').addEventListener('click', () => {
  state.paused = !state.paused;
  const btn  = document.getElementById('btn-pause');
  const ring = document.getElementById('refresh-ring');
  btn.textContent = state.paused ? '▶' : '⏸';
  ring.classList.toggle('paused', state.paused);
  addLog(state.paused ? 'Dashboard paused' : 'Dashboard resumed');
});

// ── Settings panel ────────────────────────────────────────────
document.getElementById('btn-aws').addEventListener('click', () => {
  document.getElementById('aws-config').classList.toggle('open');
});

document.getElementById('btn-save-cfg').addEventListener('click', () => {
  cfg.apiUrl    = document.getElementById('cfg-api-url').value.trim();
  cfg.interval  = parseInt(document.getElementById('cfg-interval').value);
  cfg.mode      = document.getElementById('cfg-mode').value;
  cfg.threshold.temp = parseInt(document.getElementById('cfg-threshold').value);

  startTimer();
  addLog(`Settings saved — mode: ${cfg.mode}, interval: ${cfg.interval}ms`, 'ok');
  document.getElementById('aws-config').classList.remove('open');
  tick(); // immediate refresh
});

// ── AWS help modal ────────────────────────────────────────────
document.getElementById('btn-modal-cancel').addEventListener('click', () => {
  document.getElementById('modal-overlay').style.display = 'none';
});
document.getElementById('btn-modal-connect').addEventListener('click', () => {
  document.getElementById('modal-overlay').style.display = 'none';
  document.getElementById('aws-config').classList.add('open');
  document.getElementById('btn-aws').scrollIntoView({ behavior: 'smooth' });
});

// ── Boot ─────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', async () => {
  // Pre-fill 10 historical points
  for (let i = 10; i > 0; i--) {
    const r = simReading();
    const fakeTime = new Date(Date.now() - i * cfg.interval).toTimeString().split(' ')[0];
    state.labels.push(fakeTime);
    state.temp.push(r.temp);
    state.hum.push(r.humidity);
    state.co2.push(r.co2);
    state.press.push(r.pressure);
  }

  mkMainChart();
  mkCO2Chart();
  mkPressChart();

  addLog('SensorNet dashboard initialised', 'ok');
  addLog('Mode: simulated — click ⚙ to connect AWS', '');

  await tick();
  startTimer();
});