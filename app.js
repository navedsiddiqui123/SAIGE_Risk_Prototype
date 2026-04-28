/* ═══════════════════════════════════════════════
   RISKSENSE — App Logic
   Sliders · Run Scenario · Agent Feed · Animations
   ═══════════════════════════════════════════════ */

/* ─── state ─── */
let currentPreset = 'fedshock';
let isRunning     = false;
let agentInterval = null;
let feedCounter   = 3; // starts after the 3 ready messages

/* ─── slider display map ─── */
const SLIDER_CFG = {
  severity: { id: 'slider-severity', valId: 'val-severity', fmt: v => (v / 10).toFixed(1) + 'σ' },
  contagion: { id: 'slider-contagion', valId: 'val-contagion', fmt: v => v + '%' },
  horizon:   { id: 'slider-horizon',   valId: 'val-horizon',   fmt: v => v + '' }
};

/* ─── easing ─── */
function easeOutExpo(t) {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/* ═══════════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initChart();
  setupSliders();
});

/* ═══════════════════════════════════════════════
   SLIDERS
   ═══════════════════════════════════════════════ */
function setupSliders() {
  Object.values(SLIDER_CFG).forEach(cfg => {
    const el  = document.getElementById(cfg.id);
    const val = document.getElementById(cfg.valId);
    el.addEventListener('input', () => {
      val.textContent = cfg.fmt(parseInt(el.value, 10));
    });
  });
}

function setSliders(severity, contagion, horizon) {
  const s = document.getElementById('slider-severity');
  const c = document.getElementById('slider-contagion');
  const h = document.getElementById('slider-horizon');
  s.value = severity;  document.getElementById('val-severity').textContent  = SLIDER_CFG.severity.fmt(severity);
  c.value = contagion; document.getElementById('val-contagion').textContent = SLIDER_CFG.contagion.fmt(contagion);
  h.value = horizon;   document.getElementById('val-horizon').textContent   = SLIDER_CFG.horizon.fmt(horizon);
}

/* ═══════════════════════════════════════════════
   PRESET CHIPS
   ═══════════════════════════════════════════════ */
function applyPreset(key, el) {
  if (isRunning) return;

  currentPreset = key;
  const s = SCENARIOS[key];

  // highlight chip
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');

  // update input
  if (s.input) document.getElementById('scenario-input').value = s.input;

  // update sliders
  setSliders(s.severity, s.contagion, s.horizon);

  // reset metric display to base values (no stress yet)
  resetMetrics(s.base);

  // reset chart to base
  resetChartToBase();

  // reset attribution bars to default
  updateAttribution(s.attr);

  // hide narrative, show placeholder
  showNarrativePlaceholder();
}

/* ═══════════════════════════════════════════════
   METRICS
   ═══════════════════════════════════════════════ */
function formatMetricValue(key, val) {
  if (key === 'solvency') return Math.round(val) + '%';
  if (val >= 1000) return '$' + (val / 1000).toFixed(2) + 'B';
  return '$' + Math.round(val) + 'M';
}

function resetMetrics(base) {
  ['var', 'es', 'solvency', 'tail'].forEach(k => {
    document.getElementById('val-' + k).textContent   = formatMetricValue(k, base[k]);
    document.getElementById('delta-' + k).style.display = 'none';
    document.getElementById('card-' + k).classList.remove('stressed');
  });
}

function animateMetrics(fromVals, toVals, deltas, deltaClasses) {
  const duration = 1200;
  const keys = ['var', 'es', 'solvency', 'tail'];
  const start = performance.now();

  function tick(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = easeOutExpo(progress);

    keys.forEach(k => {
      const current = fromVals[k] + (toVals[k] - fromVals[k]) * eased;
      document.getElementById('val-' + k).textContent = formatMetricValue(k, current);
    });

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      // snap to final and show deltas
      keys.forEach(k => {
        document.getElementById('val-' + k).textContent = formatMetricValue(k, toVals[k]);
        const deltaEl = document.getElementById('delta-' + k);
        deltaEl.textContent  = deltas[k];
        deltaEl.className    = 'metric-delta ' + deltaClasses[k];
        deltaEl.style.display = 'inline-block';
        document.getElementById('card-' + k).classList.add('stressed');
      });
    }
  }

  requestAnimationFrame(tick);
}

/* ═══════════════════════════════════════════════
   ATTRIBUTION BARS
   ═══════════════════════════════════════════════ */
function updateAttribution(attr) {
  const map = { ig: '#3B82F6', hy: '#F59E0B', re: '#F87171', other: '#6B7280' };
  Object.entries(attr).forEach(([key, pct]) => {
    document.getElementById('attr-' + key).textContent  = pct + '%';
    const bar = document.getElementById('bar-' + key);
    bar.style.width      = pct + '%';
    bar.style.background = map[key];
  });
}

/* ═══════════════════════════════════════════════
   NARRATIVE
   ═══════════════════════════════════════════════ */
function showNarrativePlaceholder() {
  document.getElementById('narrative-placeholder').style.display = '';
  const body = document.getElementById('narrative-body');
  body.classList.remove('visible');
  body.style.display = 'none';
}

function showNarrative(n) {
  document.getElementById('narrative-placeholder').style.display = 'none';

  document.getElementById('narrative-title').textContent = n.title;
  document.getElementById('narrative-p1').innerHTML      = n.p1;
  document.getElementById('narrative-p2').innerHTML      = n.p2;

  let actionsHTML = '<div class="action-title">Recommended Actions</div>';
  n.actions.forEach((a, i) => {
    actionsHTML += `<div class="action-item"><span class="action-num">[${i + 1}]</span><span>${a}</span></div>`;
  });
  document.getElementById('narrative-actions').innerHTML = actionsHTML;

  const body = document.getElementById('narrative-body');
  body.style.display = 'block';
  requestAnimationFrame(() => body.classList.add('visible'));
}

/* ═══════════════════════════════════════════════
   AGENT FEED
   ═══════════════════════════════════════════════ */
function addFeedSeparator() {
  const hr = document.createElement('hr');
  hr.className = 'feed-sep';
  document.getElementById('agent-feed').appendChild(hr);
}

function addFeedEntry(agent, cls, msg, delay) {
  setTimeout(() => {
    feedCounter++;
    const mins = String(Math.floor(feedCounter / 60)).padStart(2, '0');
    const secs = String(feedCounter % 60).padStart(2, '0');

    const entry = document.createElement('div');
    entry.className = 'feed-entry';
    entry.innerHTML =
      `<span class="feed-time">${mins}:${secs}</span>` +
      `<span class="feed-agent ${cls}">${agent}</span>` +
      `<span class="feed-msg">${msg}</span>`;

    const feed = document.getElementById('agent-feed');
    feed.appendChild(entry);
    feed.scrollTop = feed.scrollHeight;
  }, delay);
}

function runAgentFeed(messages) {
  messages.forEach((m, i) => {
    addFeedEntry(m.agent, m.cls, m.msg, i * 420);
  });
}

/* ═══════════════════════════════════════════════
   STATUS BAR
   ═══════════════════════════════════════════════ */
function setStatus(text) {
  document.getElementById('status-text').textContent = text;
}

/* ═══════════════════════════════════════════════
   RUN SCENARIO — main entry point
   ═══════════════════════════════════════════════ */
function runScenario() {
  if (isRunning) return;
  isRunning = true;

  const s      = SCENARIOS[currentPreset];
  const btn    = document.getElementById('run-btn');
  const spinner = document.getElementById('spinner');
  const btnText = document.getElementById('run-btn-text');

  // Button → loading state
  btn.disabled = true;
  spinner.style.display = 'block';
  btnText.textContent   = 'Agents running…';
  setStatus('5 agents running · Scenario in progress…');

  // Feed separator + messages
  addFeedSeparator();
  runAgentFeed(s.agentMessages);

  // After 2.5s → apply results
  setTimeout(() => {
    // Chart
    updateChart(s.chartStressed, s.varAnnotation);

    // Metrics count-up
    animateMetrics(s.base, s.metrics, s.deltas, s.deltaClass);

    // Attribution bars
    updateAttribution(s.attr);

    // Narrative
    if (s.narrative) showNarrative(s.narrative);

    // Restore button
    btn.disabled = false;
    spinner.style.display = 'none';
    btnText.textContent   = '▶ Run Scenario';
    setStatus('3 agents active · Last run: just now');
    isRunning = false;

  }, 2500);
}
