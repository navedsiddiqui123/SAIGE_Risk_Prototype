/* ═══════════════════════════════════════════════
   RISKSENSE — Scenario Data & Constants
   ═══════════════════════════════════════════════ */

const PERCENTILE_LABELS = [
  '90th','92nd','94th','95th','96th','97th','98th','99th','99.5th','99.9th'
];

const BASE_CHART_DATA = [65, 80, 95, 110, 124, 135, 140, 142, 195, 612];

const SCENARIOS = {

  fedshock: {
    label: 'Fed Shock',
    input: 'Simulate a correlated credit + equity drawdown triggered by Fed rate shock of +150bps, with concurrent commercial real estate distress in Tier 1 cities',
    severity: 21, contagion: 68, horizon: 12,
    metrics: { var: 318, es: 441, solvency: 134, tail: 1040 },
    base:    { var: 142, es: 198, solvency: 187, tail: 612  },
    deltas:  { var: '▲ +124%', es: '▲ +123%', solvency: '▼ −53pp', tail: '▲ +70%' },
    deltaClass: { var: 'delta-up', es: 'delta-up', solvency: 'delta-down', tail: 'delta-up' },
    chartStressed: [120, 148, 180, 210, 242, 275, 305, 318, 480, 1040],
    attr: { ig: 34, hy: 28, re: 22, other: 16 },
    narrative: {
      title: 'Scenario: Fed Shock + Credit Contagion — 12-Month Horizon',
      p1: 'Under a +150bps Fed rate shock scenario with simultaneous commercial real estate distress, Meridian Re\'s global cat portfolio faces a stressed VaR of <strong>$318M</strong> — a <strong>124% increase</strong> over the base case. The primary loss driver is the IG Credit book, contributing <strong>34% of incremental stress exposure</strong> due to duration mismatch at the 5–7 year tenor bucket.',
      p2: 'Correlation contagion is the key amplifier. Our <strong>LQM simulation</strong> identifies that IG Credit and HY spread widening become <strong>78% correlated</strong> under this scenario (vs. 41% in normal markets), creating a loss concentration not visible in standard ERM models. The 99.9th percentile tail reaches <strong>$1.04B</strong>, crossing the internal capital buffer threshold by $88M.',
      actions: [
        'Reduce duration in IG Credit by 1.2 years via rate overlay to mitigate rate shock sensitivity.',
        'Add $120M HY CDS protection to reduce contagion exposure in stressed correlation regime.',
        'Flag to board: solvency ratio falls to 134% — 6pp above regulatory minimum with limited headroom.'
      ]
    },
    varAnnotation: 'VaR breach — $318M',
    agentMessages: [
      { agent: 'Macro Agent', cls: 'agent-macro', msg: 'Ingesting yield curve data... ✓' },
      { agent: 'Correlation', cls: 'agent-corr',  msg: 'Computing cross-asset correlation matrix (847 instruments)...' },
      { agent: 'Tail Agent',  cls: 'agent-tail',  msg: 'Identifying 99th percentile loss paths...' },
      { agent: 'Attribution', cls: 'agent-attr',  msg: 'Decomposing P&L impact by book: IG Credit 34%, HY 28%, RE 22%...' },
      { agent: 'Narrative',   cls: 'agent-narr',  msg: 'Drafting risk summary for CRO review...' },
      { agent: 'Macro Agent', cls: 'agent-macro', msg: 'Scenario complete. Confidence: 91.4% ✓' }
    ]
  },

  gfc: {
    label: '2008 GFC Replay',
    input: 'Simulate a 2008-style liquidity freeze with equity drawdown of 45%, credit spread widening of 380bps, and interbank market seizure',
    severity: 38, contagion: 89, horizon: 18,
    metrics: { var: 425, es: 580, solvency: 118, tail: 1380 },
    base:    { var: 142, es: 198, solvency: 187, tail: 612  },
    deltas:  { var: '▲ +199%', es: '▲ +193%', solvency: '▼ −69pp', tail: '▲ +125%' },
    deltaClass: { var: 'delta-up', es: 'delta-up', solvency: 'delta-down', tail: 'delta-up' },
    chartStressed: [180, 225, 270, 305, 340, 378, 405, 425, 680, 1380],
    attr: { ig: 38, hy: 32, re: 18, other: 12 },
    narrative: {
      title: 'Scenario: 2008 GFC Replay — 18-Month Horizon',
      p1: 'Under a 2008-style systemic liquidity crisis, Meridian Re faces a stressed VaR of <strong>$425M</strong> — a <strong>199% increase</strong> from base. Equity drawdown of 45% combined with credit spread widening of 380bps creates a perfect storm of correlated losses. Interbank market seizure eliminates short-term liquidity buffers within weeks.',
      p2: 'The LQM simulation identifies near-total correlation breakdown: all major asset classes converge to <strong>91% correlation</strong> under peak stress (vs. 35% in normal markets). Solvency drops to <strong>118%</strong> — <strong>below the 128% regulatory minimum</strong> — triggering mandatory capital raise requirements. The 99.9th tail at $1.38B represents a potential insolvency scenario without intervention.',
      actions: [
        'Immediately liquidate 20% of HY bond position to build liquidity buffer before market seizure.',
        'Activate contingent capital facility of $250M to preemptively shore up solvency ratio.',
        'Engage regulator with remediation plan: solvency falls to 118%, 10pp below regulatory minimum.'
      ]
    },
    varAnnotation: 'VaR breach — $425M',
    agentMessages: [
      { agent: 'Macro Agent', cls: 'agent-macro', msg: 'Loading 2008 crisis data: equity −45%, spread +380bps...' },
      { agent: 'Correlation', cls: 'agent-corr',  msg: 'Stress-testing interbank contagion channels...' },
      { agent: 'Tail Agent',  cls: 'agent-tail',  msg: 'Running 50,000 Monte Carlo paths under liquidity freeze...' },
      { agent: 'Attribution', cls: 'agent-attr',  msg: 'Decomposing P&L: IG Credit 38%, HY 32%, RE 18%...' },
      { agent: 'Narrative',   cls: 'agent-narr',  msg: 'Generating GFC replay narrative...' },
      { agent: 'Macro Agent', cls: 'agent-macro', msg: 'WARNING: Solvency breach detected. Confidence: 94.2% ✓' }
    ]
  },

  covid: {
    label: 'COVID Liquidity Shock',
    input: 'Model a COVID-style liquidity shock with rapid equity sell-off, credit market freeze, and central bank emergency intervention',
    severity: 32, contagion: 75, horizon: 6,
    metrics: { var: 285, es: 390, solvency: 148, tail: 920 },
    base:    { var: 142, es: 198, solvency: 187, tail: 612 },
    deltas:  { var: '▲ +101%', es: '▲ +97%', solvency: '▼ −39pp', tail: '▲ +50%' },
    deltaClass: { var: 'delta-up', es: 'delta-up', solvency: 'delta-down', tail: 'delta-up' },
    chartStressed: [105, 132, 160, 188, 215, 244, 268, 285, 420, 920],
    attr: { ig: 28, hy: 35, re: 20, other: 17 },
    narrative: {
      title: 'Scenario: COVID-Style Liquidity Shock — 6-Month Horizon',
      p1: 'The COVID shock scenario generates a stressed VaR of <strong>$285M</strong>, a <strong>101% increase</strong>, driven by the speed and simultaneity of market dislocations. Rapid equity sell-off compresses mark-to-market values by 32% within the first 3 weeks, while credit market freeze eliminates normal rebalancing opportunities.',
      p2: 'Unlike typical recessions, the LQM model captures the <strong>V-shaped central bank intervention effect</strong>: without policy response, tail losses reach $920M; with full QE intervention, modeled recovery brings losses back 40% within 6 months. Solvency at <strong>148%</strong> remains above regulatory minimum but capital headroom is thin.',
      actions: [
        'Pre-position $80M in T-Bill ladder to ensure liquidity during credit market freeze period.',
        'Model CB intervention scenario separately: staged recovery could limit ultimate loss to $180M.',
        'Increase solvency reporting frequency to weekly during shock period for regulatory compliance.'
      ]
    },
    varAnnotation: 'VaR breach — $285M',
    agentMessages: [
      { agent: 'Macro Agent', cls: 'agent-macro', msg: 'Calibrating COVID market microstructure (Mar 2020 data)...' },
      { agent: 'Correlation', cls: 'agent-corr',  msg: 'Modeling liquidity premium spike: bid-ask spreads ×12...' },
      { agent: 'Tail Agent',  cls: 'agent-tail',  msg: 'Running 6-month path simulations with CB intervention branch...' },
      { agent: 'Attribution', cls: 'agent-attr',  msg: 'Decomposing P&L: HY 35%, IG Credit 28%, RE 20%...' },
      { agent: 'Narrative',   cls: 'agent-narr',  msg: 'Drafting COVID scenario analysis...' },
      { agent: 'Macro Agent', cls: 'agent-macro', msg: 'CB intervention modeled. Confidence: 88.7% ✓' }
    ]
  },

  climate: {
    label: 'Climate Tail — Cat 5',
    input: 'Stress test a Category 5 hurricane season with simultaneous Gulf Coast landfall, Florida market disruption, and reinsurance capacity constraints',
    severity: 28, contagion: 45, horizon: 24,
    metrics: { var: 262, es: 365, solvency: 156, tail: 845 },
    base:    { var: 142, es: 198, solvency: 187, tail: 612 },
    deltas:  { var: '▲ +85%', es: '▲ +84%', solvency: '▼ −31pp', tail: '▲ +38%' },
    deltaClass: { var: 'delta-up', es: 'delta-up', solvency: 'delta-down', tail: 'delta-up' },
    chartStressed: [95, 120, 145, 168, 194, 220, 245, 262, 390, 845],
    attr: { ig: 15, hy: 22, re: 38, other: 25 },
    narrative: {
      title: 'Scenario: Climate Tail — Category 5 Season — 24-Month Horizon',
      p1: 'Under a Category 5 hurricane season with simultaneous Gulf Coast landfall, Meridian Re\'s catastrophe portfolio faces a stressed VaR of <strong>$262M</strong>. Florida market disruption creates secondary losses through property claim acceleration and premium erosion, while reinsurance capacity constraints prevent full loss transfer — net retained loss increases by <strong>85%</strong> over base.',
      p2: 'The LQM model captures <strong>climate-financial correlation</strong>: physical losses trigger financial market stress as CAT bond spreads widen 240bps and equity of exposed insurers drops 18%. Over the 24-month horizon, compounding effects bring solvency to <strong>156%</strong> — manageable but requiring active capital management.',
      actions: [
        'Purchase additional CAT XL reinsurance layer: $150M xs $200M to cap net retained loss.',
        'Accelerate reserve building: increase IBNR reserve by $45M for hurricane tail exposure.',
        'Review Florida homeowners book: consider 12% rate increase at renewal to restore technical pricing.'
      ]
    },
    varAnnotation: 'VaR breach — $262M',
    agentMessages: [
      { agent: 'Macro Agent', cls: 'agent-macro', msg: 'Loading Atlantic hurricane season climatology data...' },
      { agent: 'Correlation', cls: 'agent-corr',  msg: 'Modeling CAT bond spread / equity correlation under landfall...' },
      { agent: 'Tail Agent',  cls: 'agent-tail',  msg: 'Simulating 24-month loss development with claim tail...' },
      { agent: 'Attribution', cls: 'agent-attr',  msg: 'Decomposing by line: RE 38%, HY 22%, IG 15%...' },
      { agent: 'Narrative',   cls: 'agent-narr',  msg: 'Drafting climate risk narrative...' },
      { agent: 'Macro Agent', cls: 'agent-macro', msg: 'CAT scenario complete. Confidence: 89.1% ✓' }
    ]
  },

  custom: {
    label: 'Custom',
    input: '',
    severity: 21, contagion: 68, horizon: 12,
    metrics: { var: 200, es: 280, solvency: 162, tail: 780 },
    base:    { var: 142, es: 198, solvency: 187, tail: 612 },
    deltas:  { var: '▲ +41%', es: '▲ +41%', solvency: '▼ −25pp', tail: '▲ +27%' },
    deltaClass: { var: 'delta-up', es: 'delta-up', solvency: 'delta-down', tail: 'delta-up' },
    chartStressed: [80, 100, 118, 136, 154, 172, 188, 200, 310, 780],
    attr: { ig: 30, hy: 30, re: 25, other: 15 },
    narrative: {
      title: 'Scenario: Custom Stress — 12-Month Horizon',
      p1: 'Your custom scenario generates a stressed VaR of <strong>$200M</strong>, a <strong>41% increase</strong> over the base case. Adjust the severity, contagion, and horizon sliders above to explore alternative stress paths and observe how tail exposures shift.',
      p2: 'The LQM simulation runs <strong>50,000 Monte Carlo paths</strong> against your parameters, dynamically recomputing cross-asset correlations under stress. Solvency falls to <strong>162%</strong> — 34pp above the regulatory minimum — leaving adequate headroom under this configuration.',
      actions: [
        'Increase severity slider to explore deeper tail scenarios and identify capital buffer requirements.',
        'Adjust contagion to model varying levels of cross-asset correlation under stress.',
        'Change horizon to assess short-term liquidity pressure vs. long-term solvency drift.'
      ]
    },
    varAnnotation: 'VaR breach — $200M',
    agentMessages: [
      { agent: 'Macro Agent', cls: 'agent-macro', msg: 'Ingesting custom scenario parameters...' },
      { agent: 'Correlation', cls: 'agent-corr',  msg: 'Computing correlation matrix for custom shock...' },
      { agent: 'Tail Agent',  cls: 'agent-tail',  msg: 'Running tail simulations across 50,000 paths...' },
      { agent: 'Attribution', cls: 'agent-attr',  msg: 'Attributing P&L impact by book...' },
      { agent: 'Narrative',   cls: 'agent-narr',  msg: 'Generating narrative for custom scenario...' },
      { agent: 'Macro Agent', cls: 'agent-macro', msg: 'Custom scenario complete. ✓' }
    ]
  }

};
