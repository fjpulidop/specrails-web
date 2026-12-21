async function episode() {
  const LANGS = {
    en: "English",
    es: "Español",
    fr: "Français",
    de: "Deutsch",
    pt: "Português",
    it: "Italiano",
    zh: "中文",
    ja: "日本語",
  };
  const LANG = ((q) => (Object.hasOwn(LANGS, q) ? q : "en"))(
    (new URLSearchParams(location.search).get("lang") || "en").toLowerCase(),
  );
  const ES = LANG === "es";
  const TR = {
    "Play|Reproducir": [
      "Lire",
      "Abspielen",
      "Reproduzir",
      "Riproduci",
      "播放",
      "再生",
    ],
    "Record video|Grabar vídeo": [
      "Enregistrer la vidéo",
      "Video aufnehmen",
      "Gravar vídeo",
      "Registra il video",
      "录制视频",
      "動画を録画",
    ],
    "Download video|Descargar vídeo": [
      "Télécharger la vidéo",
      "Video herunterladen",
      "Transferir vídeo",
      "Scarica il video",
      "下载视频",
      "動画をダウンロード",
    ],
    "Space: pause · F: fullscreen|Espacio: pausa · F: pantalla completa": [
      "Espace\u00a0: pause · F\u00a0: plein écran",
      "Leertaste: Pause · F: Vollbild",
      "Espaço: pausa · F: ecrã inteiro",
      "Spazio: pausa · F: schermo intero",
      "空格：暂停\u00a0·\u00a0F：全屏",
      "スペース：一時停止\u00a0·\u00a0F：全画面",
    ],
    "Video recorded (|Vídeo grabado (": [
      "Vidéo enregistrée (",
      "Video aufgenommen (",
      "Vídeo gravado (",
      "Video registrato (",
      "视频已录好\u00a0(",
      "録画しました\u00a0(",
    ],
    "This browser cannot record: |Este navegador no permite grabar: ": [
      "Ce navigateur ne peut pas enregistrer\u00a0: ",
      "Dieser Browser kann nicht aufnehmen: ",
      "Este navegador não consegue gravar: ",
      "Questo browser non può registrare: ",
      "此浏览器无法录制：",
      "このブラウザでは録画できません：",
    ],
    "Watch again|Ver otra vez": [
      "Revoir",
      "Noch einmal ansehen",
      "Ver de novo",
      "Riguarda",
      "再看一遍",
      "もう一度見る",
    ],
  };
  const TRI = ["fr", "de", "pt", "it", "zh", "ja"].indexOf(LANG);
  const T = (en, es) => {
    if (ES) return es;
    const r = TRI < 0 ? null : TR[en + "|" + es];
    return r ? r[TRI] : en;
  };
  document.documentElement.lang = LANG;
  {
    const set = (id, s) => {
      document.getElementById(id).textContent = s;
    };
    set("playL", T("Play", "Reproducir"));
    set("recL", T("Record video", "Grabar vídeo"));
    set("dlL", T("Download video", "Descargar vídeo"));
    set(
      "keys",
      T(
        "Space: pause · F: fullscreen",
        "Espacio: pausa · F: pantalla completa",
      ),
    );
    const box = document.getElementById("langs");
    for (const [k, v] of Object.entries(LANGS)) {
      const a = document.createElement(k === LANG ? "strong" : "a");
      a.textContent = v;
      if (k !== LANG) a.href = "?lang=" + k;
      box.appendChild(a);
    }
  }

  const W = 1920,
    H = 1080;
  const cv = document.getElementById("cv"),
    g = cv.getContext("2d");
  const ui = document.getElementById("ui"),
    msg = document.getElementById("msg"),
    playB = document.getElementById("play"),
    playL = document.getElementById("playL"),
    recB = document.getElementById("rec"),
    dl = document.getElementById("dl"),
    recdot = document.getElementById("recdot");
  function fit() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    cv.style.width = W * s + "px";
    cv.style.height = H * s + "px";
  }
  addEventListener("resize", fit);
  fit();
  /* ---------- palette & type ---------- */
  /* the page: a warm graphite a step below the app's own surfaces, so the window reads without a glow */
  const C = {
    page: "#131211",
    ink: "#e2ddd5",
    ink2: "#9b958c",
    ink3: "#6f6a63",
    rule: "#262422",
    mark: "#e58f65",
  };
  const CJK =
    LANG === "ja"
      ? '"Hiragino Sans","Yu Gothic","Noto Sans CJK JP","PingFang SC"'
      : '"PingFang SC","Hiragino Sans","Noto Sans CJK SC","Microsoft YaHei"';
  const APP =
    '-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Inter,' +
    CJK +
    ",sans-serif";
  const CODE = 'ui-monospace,"SF Mono",Menlo,Consolas,monospace';
  const SERIF =
    'Newsreader,Georgia,"Times New Roman",' +
    (LANG === "zh"
      ? '"Songti SC","Noto Serif CJK SC",SimSun,'
      : LANG === "ja"
        ? '"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",'
        : "") +
    CJK +
    ",serif";
  const PLEX = '"IBM Plex Mono","SF Mono",Menlo,monospace';
  const HAND = 'Kalam,"Bradley Hand","Segoe Print",cursive';
  const TAU = Math.PI * 2;

  /* ---------- small helpers ---------- */
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
    lerp = (a, b, t) => a + (b - a) * t,
    P = (t, a, b) => clamp((t - a) / (b - a));
  const eOut = (t) => 1 - (1 - t) ** 3,
    eIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2),
    sstep = (t) => t * t * (3 - 2 * t);
  const eCam = (t) => {
    const s = sstep(t);
    return s * s * (3 - 2 * s);
  };
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const mk = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  const FONTS = new Map();
  function font(wt, sz, f) {
    const k = wt * 1000 + sz;
    let m = FONTS.get(f);
    if (!m) {
      m = new Map();
      FONTS.set(f, m);
    }
    let s = m.get(k);
    if (!s) {
      s = `${wt} ${sz}px ${f}`;
      m.set(k, s);
    }
    return s;
  }
  function tx(s, x, y, sz, wt, f, c, al) {
    g.font = font(wt, sz, f);
    g.fillStyle = c;
    g.textAlign = al || "left";
    g.textBaseline = "middle";
    g.fillText(s, x, y);
  }
  function mw(s, sz, wt, f) {
    g.font = font(wt, sz, f);
    return g.measureText(s).width;
  }
  const WRAPS = new Map(),
    CJKL = LANG === "zh" || LANG === "ja";
  const USD = (v) =>
    new Intl.NumberFormat(LANG, { style: "currency", currency: "USD" }).format(
      v,
    );
  function wrap(s, sz, wt, f, maxW) {
    const k = s + "|" + sz + "|" + wt + "|" + f + "|" + maxW;
    let r = WRAPS.get(k);
    if (r) return r;
    g.font = font(wt, sz, f);
    r = [];
    for (const para of s.split("\n")) {
      let line = "";
      for (const w0 of (CJKL && !para.includes("\u200b")
        ? para.replace(
            /([\u3005-\u30ff\u3400-\u9fff\uff10-\uff9f、。，：；！？）」』”・])(?=[^ 、。，．：；！？）」』”・ーぁぃぅぇぉっゃゅょァィゥェォッャュョ…])|([a-zA-Z0-9.#)])(?=[\u3005-\u30ff\u3400-\u9fff])/g,
            "$1$2\u200b",
          )
        : para
      ).split(/ |(?=\u200b)/)) {
        const z = w0[0] === "\u200b",
          w = z ? w0.slice(1) : w0,
          t2 = line ? line + (z ? "" : " ") + w : w;
        if (g.measureText(t2).width > maxW && line) {
          r.push(line);
          line = w;
        } else line = t2;
      }
      r.push(line);
    }
    WRAPS.set(k, r);
    return r;
  }
  function rr(x, y, w, h, r) {
    g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, r);
    else g.rect(x, y, w, h);
  }
  function fillRR(x, y, w, h, r, c) {
    rr(x, y, w, h, r);
    g.fillStyle = c;
    g.fill();
  }
  function strokeRR(x, y, w, h, r, c, lw = 1) {
    rr(x + lw / 2, y + lw / 2, w - lw, h - lw, r);
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.stroke();
  }
  /* ---------- the logo: the flat white pill with an arrow cut through it (SpecrailsLogo.tsx) ---------- */
  const MARK_REST = 0.574,
    MARK_OFF = mk(8, 8),
    MARK_G = MARK_OFF.getContext("2d");
  function markPill(x, y, w, h, tip, col = "#ffffff") {
    const m = g.getTransform(),
      sc = Math.max(0.01, Math.hypot(m.a, m.b)),
      pad = 4,
      cw = Math.ceil((w + 2 * pad) * sc),
      ch = Math.ceil((h + 2 * pad) * sc);
    if (MARK_OFF.width < cw) MARK_OFF.width = cw;
    if (MARK_OFF.height < ch) MARK_OFF.height = ch;
    const c = MARK_G;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, MARK_OFF.width, MARK_OFF.height);
    c.setTransform(sc, 0, 0, sc, 0, 0);
    c.translate(pad, pad);
    c.beginPath();
    if (c.roundRect) c.roundRect(0, 0, w, h, h / 2);
    else c.rect(0, 0, w, h);
    c.fillStyle = col;
    c.fill();
    const ax = tip * w,
      cy = h / 2,
      hw = 0.495 * h,
      ext = h * 1.2;
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = "#000";
    c.beginPath();
    c.moveTo(ax - (cy + ext), -ext);
    c.lineTo(ax, cy);
    c.lineTo(ax - (cy + ext), h + ext);
    c.lineTo(ax - (cy + ext) + hw, h + ext);
    c.lineTo(ax + hw, cy);
    c.lineTo(ax - (cy + ext) + hw, -ext);
    c.closePath();
    c.fill();
    c.globalCompositeOperation = "source-over";
    g.drawImage(
      MARK_OFF,
      0,
      0,
      cw,
      ch,
      x - pad,
      y - pad,
      w + 2 * pad,
      h + 2 * pad,
    );
  }
  /* ---------- marker annotations: an imperfect, pressure-varied felt-tip stroke ---------- */
  function mkStroke(ctrl, seed, wd) {
    const r = rng(seed),
      px = [],
      py = [],
      n = ctrl.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)],
        p1 = ctrl[i],
        p2 = ctrl[i + 1],
        p3 = ctrl[Math.min(n - 1, i + 2)];
      for (let k = 0; k < 10; k++) {
        const u = k / 10,
          u2 = u * u,
          u3 = u2 * u,
          f = (j) =>
            0.5 *
            (2 * p1[j] +
              (-p0[j] + p2[j]) * u +
              (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 +
              (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3);
        px.push(f(0) + (r() - 0.5) * 0.7);
        py.push(f(1) + (r() - 0.5) * 0.7);
      }
    }
    px.push(ctrl[n - 1][0]);
    py.push(ctrl[n - 1][1]);
    const N = px.length,
      X = new Float32Array(px),
      Y = new Float32Array(py),
      Lc = new Float32Array(N),
      Wd = new Float32Array(N);
    for (let i = 1; i < N; i++)
      Lc[i] = Lc[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]);
    const Ln = Lc[N - 1] || 1;
    for (let i = 0; i < N; i++) {
      const u = Lc[i] / Ln;
      Wd[i] =
        wd *
        (0.42 + 0.58 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08)) ** 0.7) *
        (0.92 + 0.16 * r());
    }
    return { X, Y, Lc, Wd, N, L: Ln };
  }
  function drawStroke(s, p) {
    if (!s || p <= 0) return;
    const lim = s.L * clamp(p);
    g.strokeStyle = C.mark;
    g.lineCap = "round";
    for (let i = 1; i < s.N; i++) {
      if (s.Lc[i - 1] >= lim) break;
      let x = s.X[i],
        y = s.Y[i];
      if (s.Lc[i] > lim) {
        const f = (lim - s.Lc[i - 1]) / (s.Lc[i] - s.Lc[i - 1] || 1);
        x = lerp(s.X[i - 1], x, f);
        y = lerp(s.Y[i - 1], y, f);
      }
      g.lineWidth = s.Wd[i];
      g.beginPath();
      g.moveTo(s.X[i - 1], s.Y[i - 1]);
      g.lineTo(x, y);
      g.stroke();
    }
  }
  function linePts(x1, x2, y, seed) {
    const r = rng(seed),
      d = x2 - x1;
    return [
      [x1, y + 1.5],
      [x1 + d * 0.3, y - 0.5 + (r() - 0.5) * 2],
      [x1 + d * 0.65, y + 1 + (r() - 0.5) * 2],
      [x2, y - 3],
    ];
  }
  function ringPts(cx, cy, rx, ry, seed) {
    const r = rng(seed),
      pts = [],
      a0 = -2.5 + r() * 0.3,
      rot = -0.05;
    for (let i = 0; i <= 13; i++) {
      const u = i / 13,
        a = a0 + TAU * 1.12 * u,
        k = 1 + (r() - 0.5) * 0.07 + u * 0.06,
        x = Math.cos(a) * rx * k,
        y = Math.sin(a) * ry * k;
      pts.push([
        cx + x * Math.cos(rot) - y * Math.sin(rot),
        cy + x * Math.sin(rot) + y * Math.cos(rot),
      ]);
    }
    return pts;
  }
  const ARROW = new Path2D(
    "M0 0L0 23L5.6 17.8L9.4 26.4L13 24.8L9.3 16.4L16.6 16.4Z",
  );
  function drawCursor(x, y, down) {
    g.save();
    g.translate(x, y);
    const s = down ? 1.0 : 1.1;
    g.scale(s, s);
    g.shadowColor = "rgba(0,0,0,0.35)";
    g.shadowBlur = 3;
    g.shadowOffsetY = 1.5;
    g.fillStyle = "#ffffff";
    g.fill(ARROW);
    g.shadowColor = "transparent";
    g.lineWidth = 1.3;
    g.strokeStyle = "#111111";
    g.lineJoin = "round";
    g.stroke(ARROW);
    g.restore();
  }
  const AW = 1180,
    AH = 740,
    S = 1.14,
    WX = 490,
    WY = 118,
    WW = AW * S,
    WH = AH * S;
  const SHW = (() => {
    const pad = 130,
      c = mk(Math.ceil(WW) + pad * 2, Math.ceil(WH) + pad * 2),
      x = c.getContext("2d");
    x.shadowColor = "rgba(0,0,0,0.55)";
    x.shadowBlur = 60;
    x.shadowOffsetY = 26;
    x.fillStyle = "#000";
    x.beginPath();
    if (x.roundRect) x.roundRect(pad, pad, WW, WH, 12);
    else x.rect(pad, pad, WW, WH);
    x.fill();
    return { c, pad };
  })();
  const params = new URLSearchParams(location.search);
  const embed = params.get("embed") === "1";
  const id = Number(location.pathname.match(/ep(\d+)\.html$/)[1]);
  const video = document.querySelector("video"),
    pause = document.querySelector("#pause"),
    unmute = document.querySelector("#unmute");
  video.src = "ep" + id + ".mp4";
  const [series, points] = await Promise.all(
    ["episodes.json", "ep" + id + ".json"].map((url) =>
      fetch(url).then((r) => r.json()),
    ),
  );
  const { title, summary, cues } = series[LANG][id];
  const close = 6 + 7 * cues.length;
  document.title = "Specrails · " + title;
  msg.textContent = summary;
  const back = document.querySelector("#back");
  if (embed) document.body.classList.add("embed");
  else {
    back.style.display = "inline-flex";
    document.querySelector("#backL").textContent = {
      en: "Back",
      es: "Volver",
      de: "Zurück",
      fr: "Retour",
      pt: "Voltar",
      it: "Indietro",
      ja: "戻る",
      zh: "返回",
    }[LANG];
  }
  document.querySelector("#unmuteL").textContent = {
    en: "Turn sound on",
    es: "Activar sonido",
    fr: "Activer le son",
    de: "Ton einschalten",
    pt: "Ativar som",
    it: "Attiva audio",
    zh: "开启声音",
    ja: "音声をオン",
  }[LANG];
  unmute.setAttribute("aria-label",document.querySelector("#unmuteL").textContent);
  const phone = id >= 6 && id <= 8;
  const stroke = mkStroke(
    linePts(560, 560 + Math.min(900, mw(title, 46, 400, SERIF)), 466, 29),
    29,
    4.4,
  );
  // Keep the labels of the recorded UI, including its English control names.
  const notes = [
    ["Board", "Filters", "backend", "Done"],
    ["Add project", "Existing project", "Add project", "New project"],
    ["Mission", "@", "/", "Sonnet"],
    ["Live activity feed", "Rename", "Live activity feed", "#10"],
    ["Settings", "MCP", "Mobile"],
    ["Plugins", "Global", "Project", "All"],
    ["Menu", "acme-storefront", "Board", "Rails"],
    ["Board", "#14", "Intent"],
    ["#19", "See options", "#19", "See options"],
    ["7d", "30d", "90d"],
  ][id];
  const marks = points.map(([x, y], i) => ({
    ring: mkStroke(
      ringPts(x, y, phone ? 27 : 42, phone ? 23 : 17, 31 + i),
      53 + i,
      3.8,
    ),
    line: mkStroke(linePts(x - 32, x + 32, y + 13, 17 + i), 19 + i, 3.6),
  }));
  function note(i, u) {
    g.save();
    g.translate(100, 612);
    g.rotate(-0.045);
    const width = mw(notes[i], 32, 400, HAND);
    g.globalAlpha = 1 - P(u, 5.5, 6.1);
    g.beginPath();
    g.rect(-4, -32, (width + 14) * eOut(P(u, 0.1, 1.3)), 68);
    g.clip();
    tx(notes[i], 0, 0, 32, 400, HAND, C.mark);
    g.restore();
  }
  function phoneStatus(w, h) {
    // The device chrome sits outside the Flutter viewport.
    tx("16:20", 58, 32, 17, 600, "Inter," + APP, "#ededed", "center");
    strokeRR(330, 25, 25, 13, 4, "rgba(237,237,237,.55)", 1.2);
    fillRR(332.4, 27.4, 17, 8.2, 2.2, "#ededed");
    fillRR(w / 2 - 67, h - 13, 134, 5, 2.5, "rgba(237,237,237,.85)");
  }
  function card(t, closing) {
    g.globalAlpha = eOut(P(t, 0.1, 0.6));
    tx(title, 560, 426, 46, 400, SERIF, C.ink);
    if (closing) drawStroke(stroke, P(t, 0.6, 1.3));
    g.globalAlpha = eOut(P(t, 0.8, 1.3));
    wrap(summary, 30, 400, SERIF, 880).forEach((line, i) =>
      tx(line, 560, 530 + i * 42, 30, 400, SERIF, C.ink2),
    );
  }
  function draw(t) {
    g.globalAlpha = 1;
    g.fillStyle = C.page;
    g.fillRect(0, 0, W, H);
    if (t >= close + 6) {
      const u = t - close - 6;
      g.fillStyle = "#141414";
      g.fillRect(0, 0, W, H);
      g.globalAlpha = eOut(P(u, 0.1, 0.6));
      markPill(
        W / 2 - 120,
        440,
        240,
        53,
        lerp(-0.32, MARK_REST, eOut(P(u, 0.4, 1.8))),
      );
      g.globalAlpha = eOut(P(u, 1.8, 2.3));
      tx(title, W / 2, 596, 28, 400, SERIF, "#d8d3cb", "center");
      tx(
        "Specrails Learn · Ep. " + id + " · specrails.dev/learn",
        W / 2,
        648,
        17,
        400,
        PLEX,
        "#8f897e",
        "center",
      );
      if (id < 9)
        tx(
          series[LANG][id + 1].title + " →",
          W / 2,
          740,
          24,
          400,
          SERIF,
          "#a39d93",
          "center",
        );
      return;
    }
    g.fillStyle = C.rule;
    g.fillRect(458, 118, 1, 844);
    if (t < 6 || t >= close) return card(t < 6 ? t : t - close, t >= close);
    const i = Math.floor((t - 6) / 7),
      u = t - 6 - i * 7;
    const [x, y] = points[i];
    const w = phone ? 402 : 1280,
      h = phone ? 874 : 800;
    const deviceHeight = phone ? 59 + h + 28 : h;
    const scale = Math.min(WW / w, WH / deviceHeight),
      left = WX + (WW - w * scale) / 2,
      top = WY + (WH - deviceHeight * scale) / 2;
    g.save();
    if (phone) {
      g.translate(left, top);
      g.scale(scale, scale);
      g.save();
      g.shadowColor = "rgba(0,0,0,.6)";
      g.shadowBlur = 50;
      g.shadowOffsetY = 20;
      fillRR(-12, -12, w + 24, deviceHeight + 24, 62, "#0b0b0b");
      g.restore();
      strokeRR(
        -12,
        -12,
        w + 24,
        deviceHeight + 24,
        62,
        "rgba(255,255,255,.22)",
        1.2,
      );
      fillRR(0, 0, w, deviceHeight, 50, "#1a1a1a");
      phoneStatus(w, deviceHeight);
      rr(0, 0, w, deviceHeight, 50);
      g.clip();
      g.translate(0, 59);
    } else {
      g.drawImage(SHW.c, WX - SHW.pad, WY - SHW.pad);
      rr(WX, WY, WW, WH, 12);
      g.clip();
      g.translate(left, top);
      g.scale(scale, scale);
      const zoom = 0.24 * eCam(P(u, 1.3, 2.6)) * (1 - eCam(P(u, 5.5, 6.9)));
      g.translate(-zoom * x, -zoom * y);
      g.scale(1 + zoom, 1 + zoom);
    }
    if (video.readyState >= 2) g.drawImage(video, 0, 0, w, h);
    g.save();
    g.globalAlpha = 1 - P(u, 1, 1.3);
    drawStroke(marks[i].ring, P(u, 0.08, 0.76));
    drawStroke(marks[i].line, P(u, 0.5, 0.94));
    g.restore();
    if (phone) {
      g.globalAlpha = 1 - P(u, 1, 1.6);
      strokeRR(x - 18, y - 18, 36, 36, 18, C.mark, 3);
    } else {
      const motion = eIO(P(u, 0.12, 0.93));
      g.globalAlpha = 1 - P(u, 1.3, 1.8);
      drawCursor(
        lerp(w / 2, x, motion),
        lerp(h / 2, y, motion),
        u > 0.93 && u < 1.1,
      );
    }
    g.restore();
    tx(
      "0:" + String(Math.floor(t)).padStart(2, "0"),
      embed && innerWidth < 900 ? 320 : 100,
      160,
      20,
      400,
      PLEX,
      C.ink2,
    );
    note(i, u);
    const lines = wrap(cues[i], 27, 400, SERIF, 320);
    g.globalAlpha = eOut(P(u, 0, 0.4)) * (1 - P(u, 6.7, 7));
    lines.forEach((s, k) =>
      tx(s, 100, 930 - (lines.length - 1 - k) * 37, 27, 400, SERIF, C.ink),
    );
  }
  let animation, rec, context, dest;
  function frame() {
    draw(video.currentTime);
    if (!video.paused) animation = requestAnimationFrame(frame);
  }
  function state() {
    cancelAnimationFrame(animation);
    pause.textContent = video.paused ? "▶" : "Ⅱ";
    pause.setAttribute(
      "aria-label",
      video.paused
        ? T("Play", "Reproducir")
        : {
            en: "Pause",
            es: "Pausa",
            fr: "Pause",
            de: "Pause",
            it: "Pausa",
            pt: "Pausa",
            zh: "暂停",
            ja: "一時停止",
          }[LANG],
    );
    if (rec?.state === "recording" && video.paused && !video.ended) rec.pause();
    if (rec?.state === "paused" && !video.paused) rec.resume();
    frame();
  }
  video.onplaying = video.onpause = state;
  video.onseeked = () => draw(video.currentTime);
  video.onended = () => {
    if (rec && rec.state !== "inactive") rec.stop();
    pause.hidden = true;
    unmute.style.display = "none";
    playL.textContent = T("Watch again", "Ver otra vez");
    ui.classList.remove("hide");
    if (embed)
      parent.postMessage(
        { type: "specrails:video-ended", episode: id },
        location.origin,
      );
  };
  async function start() {
    video.currentTime = 0;
    ui.classList.add("hide");
    pause.hidden = false;
    try {
      await video.play();
    } catch {
      video.muted = true;
      unmute.style.display = "inline-flex";
      await video.play();
    }
  }
  unmute.onclick = () => {
    video.muted = false;
    unmute.style.display = "none";
  };
  function toggle() {
    if (!pause.hidden) {
      if (video.paused) video.play();
      else video.pause();
    }
  }
  cv.onclick = pause.onclick = toggle;
  playB.onclick = start;
  addEventListener("keydown", (e) => {
    if (e.code === "Space" && !e.target.closest("button,a")) {
      e.preventDefault();
      toggle();
    }
    if (e.key.toLowerCase() === "f")
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen?.()
      )?.catch(() => {});
  });
  recB.onclick = async () => {
    try {
      if (!context) {
        context = new AudioContext();
        dest = context.createMediaStreamDestination();
        const source = context.createMediaElementSource(video);
        source.connect(dest);
        source.connect(context.destination);
      }
      await context.resume();
      const stream = cv.captureStream(60);
      stream.addTrack(dest.stream.getAudioTracks()[0]);
      rec = new MediaRecorder(stream, { videoBitsPerSecond: 16000000 });
      const chunks = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: rec.mimeType });
        dl.href = URL.createObjectURL(blob);
        dl.download =
          "specrails-ep" +
          id +
          (rec.mimeType.includes("mp4") ? ".mp4" : ".webm");
        dl.style.display = "inline-flex";
        recdot.style.display = "none";
        msg.textContent =
          T("Video recorded (", "Vídeo grabado (") +
          (blob.size / 1048576).toFixed(1) +
          " MB).";
      };
      rec.start();
      recdot.style.display = "block";
      await start();
    } catch (e) {
      msg.textContent =
        T(
          "This browser cannot record: ",
          "Este navegador no permite grabar: ",
        ) + e.message;
    }
  };
  draw(2);
  if (embed) await start();
}
episode();
