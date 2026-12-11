(() => {
  // .esbuild-tmp/pf-qeu4pm30x8.ts
  var I18N = { "en": { "check": "Check token", "addr": "Contract / pair address", "go": "\u25B6 Analyze", "demo": "\u2684 Demo token", "score": "Risk score", "disc": "Heuristic risk gauge only \u2014 not a security audit. Always verify on-chain." }, "de": { "check": "Token pr\xFCfen", "addr": "Contract- / Pair-Adresse", "go": "\u25B6 Analysieren", "demo": "\u2684 Demo-Token", "score": "Risiko-Score", "disc": "Nur heuristische Risikoanzeige \u2014 kein Security-Audit. Immer on-chain pr\xFCfen." } };
  var lang = localStorage.getItem("lang") || "en";
  var t = (k) => I18N[lang][k] || k;
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i]").forEach((el) => el.textContent = t(el.dataset.i));
    document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
  }
  document.querySelectorAll(".lang button").forEach((b) => b.onclick = () => {
    lang = b.dataset.lang;
    localStorage.setItem("lang", lang);
    applyLang();
  });
  var $ = (id) => document.getElementById(id);
  var cv = $("cv");
  var ctx = cv.getContext("2d");
  var rep = $("report");
  function resize() {
    const r = cv.parentElement.getBoundingClientRect();
    cv.width = r.width * devicePixelRatio;
    cv.height = 220 * devicePixelRatio;
    drawGauge(0);
  }
  addEventListener("resize", resize);
  resize();
  var DEMO = "0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce";
  var fmt$ = (v) => v >= 1e6 ? "$" + (v / 1e6).toFixed(2) + "M" : v >= 1e3 ? "$" + (v / 1e3).toFixed(1) + "K" : "$" + v.toFixed(0);
  function drawGauge(v) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    const cx = cv.width / 2, cy = cv.height * 0.75, R = cv.height * 0.55;
    const a0 = Math.PI, a1 = 2 * Math.PI;
    const grad = ctx.createLinearGradient(cx - R, 0, cx + R, 0);
    grad.addColorStop(0, "#2ee66b");
    grad.addColorStop(0.5, "#ffd23f");
    grad.addColorStop(1, "#ff5d5d");
    ctx.lineWidth = cv.height * 0.09;
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,255,255,.08)";
    ctx.beginPath();
    ctx.arc(cx, cy, R, a0, a1);
    ctx.stroke();
    ctx.strokeStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, R, a0, a0 + (a1 - a0) * v / 100);
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = cv.height * 0.4 + "px monospace";
    ctx.textAlign = "center";
    ctx.fillText(Math.round(v), cx, cy - cv.height * 0.08);
    ctx.font = cv.height * 0.16 + "px monospace";
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.fillText(v < 34 ? "LOW RISK" : v < 67 ? "MODERATE" : "HIGH RISK", cx, cy + cv.height * 0.22);
  }
  function riskOf(p) {
    let s = 20;
    if (p.liq < 5e4) s += 30;
    else if (p.liq < 2e5) s += 15;
    else if (p.liq > 1e6) s -= 10;
    const ratio = p.buys + p.sells ? p.buys / (p.buys + p.sells) : 0.5;
    s += Math.abs(ratio - 0.5) * 40;
    if (p.vol < p.liq * 2) s += 15;
    if (p.chg < -30 || p.chg > 300) s += 10;
    return Math.max(2, Math.min(98, Math.round(s)));
  }
  async function analyze(addr) {
    rep.innerHTML = '<p class="dim">fetching pairs\u2026</p>';
    $("score").textContent = "\u2026";
    drawGauge(50);
    try {
      const res = await fetch("https://api.dexscreener.com/latest/dex/tokens/" + encodeURIComponent(addr));
      const data = await res.json();
      const pairs = (data.pairs || []).slice(0, 5);
      if (!pairs.length) throw new Error("no pairs");
      const best = pairs.reduce((a, b) => (a.liquidity?.usd || 0) > (b.liquidity?.usd || 0) ? a : b);
      const p = {
        liq: +best.liquidity?.usd || 0,
        vol: +best.volume?.h24 || 0,
        buys: best.txns?.h24?.buys || 0,
        sells: best.txns?.h24?.sells || 0,
        chg: +best.priceChange?.h24 || 0
      };
      const score = riskOf(p);
      drawGauge(score);
      $("score").textContent = score + "/100";
      rep.innerHTML = "<h3>" + best.baseToken.name + " (" + best.baseToken.symbol + ")</h3>" + pairs.map((x) => `<div class="prow"><span>${x.dexId} \xB7 ${x.pairAddress.slice(0, 8)}\u2026</span><span>liq ${fmt$(+x.liquidity?.usd || 0)}</span><span class="chg ${(x.priceChange?.h24 || 0) >= 0 ? "up" : "dn"}">${(x.priceChange?.h24 || 0).toFixed(1)}%</span></div>`).join("") + '<p class="dim">' + pairs.length + " pair(s) \xB7 best on " + best.dexId + "</p>";
    } catch (e) {
      rep.innerHTML = '<p class="dim">token not found or API unreachable \u2014 try the demo.</p>';
      $("score").textContent = "\u2014";
      drawGauge(0);
    }
  }
  $("go").onclick = () => {
    const a = $("addr").value.trim();
    if (a) analyze(a);
  };
  $("demo").onclick = () => {
    $("addr").value = DEMO;
    analyze(DEMO);
  };
  $("addr").addEventListener("keydown", (e) => {
    if (e.key === "Enter") $("go").click();
  });
  analyze(DEMO);
  applyLang();
})();
