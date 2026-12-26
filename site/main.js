// The call: two lanes of a recording. Time only moves while someone is
// speaking, and asking a new question mid-answer cuts the answer off.
(() => {
  const LINES = [
    ["What do you do?", "I build AI agents that hold a conversation in real time, over phone lines and in the browser. Then I build the rest of the product around them."],
    ["What's hard about voice?", "Interruptions. People change their mind halfway through your sentence, and the agent has to stop at once and remember how much it actually said. Try it on me."],
    ["Only AI work?", "No. I've built online stores, kitchen screens, courier dispatch and healthcare audit tools. Usually I take the whole thing, from the database to the interface."],
    ["Where are you?", "Lahore, working remotely with clients in the US and Qatar. Email is the quickest way to reach me."],
  ];
  const $ = (id) => document.getElementById(id);
  const asked = $("asked"), answer = $("answer"), live = $("live");
  const buttons = [...document.querySelectorAll("#questions button")];
  const lanes = [[$("lane-you"), "#ffb81c"], [$("lane-me"), "#93e6cb"]];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const STEP = 7, BAR = 4, TICK = 55, WORD = 175;

  const tape = []; // [who, level]; who: 0 caller, 1 Talha, -1 silence
  let n = 0;
  const speak = (who) => {
    n++;
    const syllable = Math.abs(Math.sin(n * 0.55) * Math.sin(n * 0.17 + 1));
    tape.push([who, who < 0 ? 0 : 0.15 + 0.85 * syllable * (0.55 + 0.45 * Math.random())]);
    if (tape.length > 400) tape.shift();
  };

  const draw = () => lanes.forEach(([canvas, color], who) => {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
    if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
    const c = canvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    const fit = Math.floor(w / STEP);
    for (let i = 0; i < fit; i++) {
      const s = tape[tape.length - 1 - i];
      const on = s && s[0] === who;
      const bar = on ? Math.max(BAR, s[1] * h) : 2;
      c.fillStyle = on ? color : "#6b4a78";
      c.fillRect(w - (i + 1) * STEP, (h - bar) / 2, BAR, bar);
    }
  });

  const record = (id) => {
    const [q, a] = LINES[id];
    for (let i = 0; i < 12; i++) speak(0);
    for (let i = 0; i < 3; i++) speak(-1);
    for (let i = 0; i < a.split(" ").length; i++) speak(1);
    asked.textContent = q;
    answer.textContent = a;
  };

  let timer = 0, talking = false;
  const press = (id) => buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === id)));

  const ask = (id) => {
    const [q, a] = LINES[id];
    clearInterval(timer);
    press(id);
    live.textContent = a;
    if (still.matches) { record(id); draw(); return; }

    // Caught mid-sentence: leave the cut-off words up while the caller speaks.
    if (talking) answer.textContent = answer.textContent.replace(/[.,]?$/, "") + "\u2026";
    else answer.textContent = "";
    talking = false;
    asked.textContent = q;

    const words = a.split(" ");
    const listen = 14, pause = 5;
    let t = 0;
    timer = setInterval(() => {
      t++;
      if (t <= listen) speak(0);
      else if (t <= listen + pause) speak(-1);
      else {
        talking = true;
        const said = Math.ceil(((t - listen - pause) * TICK) / WORD);
        answer.textContent = words.slice(0, said).join(" ");
        speak(1);
        if (said >= words.length) { clearInterval(timer); talking = false; }
      }
      draw();
    }, TICK);
  };

  buttons.forEach((b, i) => b.addEventListener("click", () => ask(i)));
  addEventListener("resize", draw);
  record(0);
  press(0);
  draw();
})();
