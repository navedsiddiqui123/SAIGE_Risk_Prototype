/* ═══════════════════════════════════════════════
   RISKSENSE — Chart.js Initialisation & Updates
   ═══════════════════════════════════════════════ */

let riskChart = null;

const CHART_DEFAULTS = {
  borderColor_base:     '#6B7280',
  borderColor_stressed: '#00C9A7',
  fillColor:            'rgba(245,158,11,0.13)',
  gridColor:            'rgba(30,45,64,0.7)',
  tickColor:            '#4A6380',
  tooltipBg:            '#111822',
  tooltipBorder:        '#1E2D40',
};

function initChart() {
  const ctx = document.getElementById('loss-chart').getContext('2d');

  riskChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: PERCENTILE_LABELS,
      datasets: [
        {
          label: 'Base Portfolio',
          data: BASE_CHART_DATA,
          borderColor: CHART_DEFAULTS.borderColor_base,
          borderWidth: 2,
          borderDash: [5, 4],
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: CHART_DEFAULTS.borderColor_base,
          tension: 0.4,
          fill: false,
          order: 2,
        },
        {
          label: 'Stressed Scenario',
          data: [...BASE_CHART_DATA], // starts same as base — no fill visible until run
          borderColor: CHART_DEFAULTS.borderColor_stressed,
          borderWidth: 2.5,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: CHART_DEFAULTS.borderColor_stressed,
          tension: 0.4,
          fill: { target: 0, above: CHART_DEFAULTS.fillColor },
          order: 1,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 900, easing: 'easeOutQuart' },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: CHART_DEFAULTS.tooltipBg,
          borderColor:      CHART_DEFAULTS.tooltipBorder,
          borderWidth: 1,
          titleColor: '#8BA3BE',
          bodyColor:  '#F0F4F8',
          titleFont: { family: 'IBM Plex Mono', size: 11 },
          bodyFont:  { family: 'IBM Plex Mono', size: 12 },
          padding: 10,
          callbacks: {
            label: ctx => ` ${ctx.dataset.label}: $${ctx.parsed.y >= 1000
              ? (ctx.parsed.y / 1000).toFixed(2) + 'B'
              : ctx.parsed.y + 'M'}`
          }
        },
        annotation: {
          annotations: {
            varLine: {
              type: 'line',
              xMin: 7, xMax: 7,
              borderColor: 'rgba(245,158,11,0.55)',
              borderWidth: 1,
              borderDash: [3, 3],
              label: {
                display: true,
                content: 'VaR breach zone — $318M',
                position: 'start',
                color: '#F59E0B',
                font: { family: 'IBM Plex Mono', size: 10 },
                backgroundColor: 'rgba(17,24,34,0.92)',
                padding: { x: 6, y: 4 },
                borderRadius: 4,
                yAdjust: -28,
              }
            },
            tailLine: {
              type: 'line',
              xMin: 9, xMax: 9,
              borderColor: 'rgba(239,68,68,0.45)',
              borderWidth: 1,
              borderDash: [3, 3],
              label: {
                display: true,
                content: 'Regulatory capital buffer required',
                position: 'start',
                color: '#EF4444',
                font: { family: 'IBM Plex Mono', size: 10 },
                backgroundColor: 'rgba(17,24,34,0.92)',
                padding: { x: 6, y: 4 },
                borderRadius: 4,
                yAdjust: -28,
              }
            }
          }
        }
      },
      scales: {
        x: {
          grid:   { color: CHART_DEFAULTS.gridColor, lineWidth: 1 },
          ticks:  { color: CHART_DEFAULTS.tickColor, font: { family: 'IBM Plex Mono', size: 10 } },
          border: { color: '#1E2D40' }
        },
        y: {
          grid:   { color: CHART_DEFAULTS.gridColor, lineWidth: 1 },
          ticks: {
            color: CHART_DEFAULTS.tickColor,
            font:  { family: 'IBM Plex Mono', size: 10 },
            callback: v => '$' + (v >= 1000 ? (v / 1000).toFixed(1) + 'B' : v + 'M')
          },
          border: { color: '#1E2D40' }
        }
      }
    }
  });
}

function updateChart(stressedData, varLabel) {
  if (!riskChart) return;
  riskChart.data.datasets[1].data = stressedData;
  riskChart.options.plugins.annotation.annotations.varLine.label.content = varLabel;
  riskChart.update('active');
}

function resetChartToBase() {
  if (!riskChart) return;
  riskChart.data.datasets[1].data = [...BASE_CHART_DATA];
  riskChart.update('active');
}
