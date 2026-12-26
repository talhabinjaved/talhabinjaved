// A phone for a portfolio. Every extension in the directory is a <details>;
// dialling its number rings, then opens it. Works as a plain list without JS.
(() => {
  const $ = (s) => document.querySelector(s);
  const book = [...document.querySelectorAll("details[data-ext]")];
  const byExt = new Map(book.map((d) => [d.dataset.ext, d]));
  const exts = [...byExt.keys()];
  const keys = new Map([...document.querySelectorAll(".key")].map((b) => [b.dataset.d, b]));
  const digits = $("#digits"), status = $("#status"), clock = $("#clock");
  const bar = $("#callbar"), barNum = $("#bar-num"), barName = $("#bar-name"), barClock = $("#bar-clock");
  const soundBtn = $("#sound");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const ROW = [697, 770, 852, 941], COL = [1209, 1336, 1477], ORDER = "123456789*0#";
  const READY = "Ready. Dial a number, then press # to call.";

  // Numbers are set as one coloured cell per digit.
  const paint = (el, s) => el.replaceChildren(...[...s].map((ch) => {
    const c = document.createElement("span");
    c.dataset.d = ch;
    c.textContent = ch;
    return c;
  }));
  document.querySelectorAll(".num").forEach((n) => paint(n, n.textContent.trim()));
  book.forEach((d) => {
    const flag = document.createElement("p");
    flag.className = "flag";
    flag.setAttribute("aria-hidden", "true");
    paint(flag, d.dataset.ext);
    d.querySelector(".story").prepend(flag);
  });

  // Sound: real DTMF pairs, ringback (440 + 480 Hz) and the three rising
  // tones a network plays for a number that is not in service.
  let ctx, sound = true;
  const tone = (freqs, at, dur, vol = 0.07) => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!sound || !AC) return;
    ctx = ctx || new AC();
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime + at, g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.setValueAtTime(vol, t + dur - 0.02);
    g.gain.linearRampToValueAtTime(0, t + dur);
    g.connect(ctx.destination);
    freqs.forEach((f) => {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      o.connect(g);
      o.start(t);
      o.stop(t + dur);
    });
  };
  soundBtn.addEventListener("click", () => {
    sound = !sound;
    soundBtn.setAttribute("aria-pressed", String(sound));
    soundBtn.textContent = sound ? "Sound on" : "Sound off";
  });

  let dialled = "", live = null, stale = false, wait = 0, tick = 0;
  const show = () => paint(digits, dialled);
  const say = (t) => { status.textContent = t; };

  const hangUp = (msg = READY) => {
    clearTimeout(wait);
    clearInterval(tick);
    const d = live;
    live = null;
    stale = false;
    if (d) d.open = false;
    bar.hidden = true;
    document.body.classList.remove("oncall");
    clock.textContent = "";
    dialled = "";
    show();
    say(msg);
  };

  const connect = (ext, rang) => {
    const d = byExt.get(ext);
    clearTimeout(wait);
    clearInterval(tick);
    live = d;
    stale = false;
    dialled = ext;
    show();
    book.forEach((o) => { if (o !== d && o.open) o.open = false; });
    d.open = true;
    const name = d.querySelector(".nm").textContent;
    say(`Connected to ${ext}, ${name}.`);
    paint(barNum, ext);
    barName.textContent = name;
    bar.hidden = false;
    document.body.classList.add("oncall");
    const t0 = Date.now();
    const time = () => {
      const s = Math.floor((Date.now() - t0) / 1000);
      clock.textContent = barClock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    };
    time();
    tick = setInterval(time, 1000);
    if (rang) d.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" });
  };

  const call = () => {
    clearTimeout(wait);
    if (!dialled || live) return;
    stale = true;
    if (!byExt.has(dialled)) {
      say(`${dialled} is not in service. Pick a number from the directory.`);
      [950, 1400, 1800].forEach((f, i) => tone([f], i * 0.28, 0.26));
      return;
    }
    const ext = dialled;
    say(`Calling ${ext}.`);
    tone([440, 480], 0, 0.9, 0.05);
    wait = setTimeout(() => connect(ext, true), still.matches ? 0 : 1100);
  };

  // Like a real exchange: connect at once when the number can't get longer,
  // otherwise wait a moment in case more digits are coming.
  const plan = () => {
    clearTimeout(wait);
    if (!dialled) return say(READY);
    const exact = byExt.has(dialled);
    const more = exts.some((e) => e !== dialled && e.startsWith(dialled));
    say(more ? "Dialling. Keep going, or press # to call." : "Dialling.");
    if (exact || !more) wait = setTimeout(call, exact && !more ? 600 : exact ? 1800 : 900);
  };

  const press = (k) => {
    const b = keys.get(k), i = ORDER.indexOf(k);
    if (b) { b.classList.add("down"); setTimeout(() => b.classList.remove("down"), 120); }
    tone([ROW[Math.floor(i / 3)], COL[i % 3]], 0, 0.13);
    if (k === "#") return call();
    if (k === "*") {
      if (live || stale) return hangUp();
      dialled = dialled.slice(0, -1);
      show();
      return plan();
    }
    if (live || stale) hangUp();
    if (dialled.length >= 8) return;
    dialled += k;
    show();
    plan();
  };

  keys.forEach((b, k) => b.addEventListener("click", () => press(k)));
  $("#hang").addEventListener("click", () => hangUp());
  book.forEach((d) => d.addEventListener("toggle", () => {
    if (d.open && live !== d) connect(d.dataset.ext, false);
    else if (!d.open && live === d) hangUp();
  }));
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length === 1 && ORDER.includes(e.key)) press(e.key);
    else if (e.key === "Backspace" && !live && !stale) { dialled = dialled.slice(0, -1); show(); plan(); }
    else if (e.key === "Enter" && !e.target.closest("button, summary, a")) call();
    else if (e.key === "Escape" && (live || stale || dialled)) hangUp();
  });
})();
