// The orbit: a dotted Earth, one ring per company and one satellite per
// product. The page's own HTML list is the data, so the 3D scene and the
// list can never disagree.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import LAND from "./land.json";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = Math.PI / 180, R = 5, TAU = Math.PI * 2;
const PLACES = { doha: [25.3, 51.5, "Doha", "l"], dubai: [25.2, 55.3, "Dubai", "r"], us: [39, -98, "United States", "r"], lahore: [31.5, 74.3, "Lahore, home base", "r"] };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const xyz = (lat, lon, r = 1) => V(r * Math.cos(lat * D) * Math.sin(lon * D), r * Math.sin(lat * D), r * Math.cos(lat * D) * Math.cos(lon * D));
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function boot() {
  const stage = $(".stage"), view = $(".view"), labels = $(".labels");
  const panel = $("#panel"), body = $("#panel-body"), nav = $(".panel-nav");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = () => innerWidth < 768;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); } catch { return; }
  document.body.classList.add("has3d");
  view.append(renderer.domElement);
  const canvas = renderer.domElement;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x02030a);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 3000);
  camera.position.copy(xyz(24, 34, 23));

  // ---------- Earth
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.995, 96, 96), new THREE.MeshBasicMaterial({ color: 0x050b1c })));
  const earth = scene.children[0];
  const sun = V(0.75, 0.4, 0.55).normalize();
  {
    const n = LAND.length / 2, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const night = new THREE.Color(0x1b3a7a), day = new THREE.Color(0xbfe8ff), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const p = xyz(LAND[i * 2] / 10, LAND[i * 2 + 1] / 10, R * 1.002);
      pos.set([p.x, p.y, p.z], i * 3);
      const lit = clamp(p.normalize().dot(sun) * 1.6 + 0.4, 0, 1);
      c.copy(night).lerp(day, lit);
      if (lit < 0.2 && (i * 7919) % 11 === 0) c.set(0xffc978);
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.06, vertexColors: true })));
  }
  const vs = "varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}";
  const air = (rad, fs, side) => scene.add(new THREE.Mesh(new THREE.SphereGeometry(rad, 96, 96), new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, side, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })));
  air(R * 1.003, "varying vec3 n;varying vec3 v;void main(){float f=pow(1.-max(dot(n,v),0.),3.2);gl_FragColor=vec4(.3,.62,1.,1.)*f*.6;}", THREE.FrontSide);
  air(R * 1.2, "varying vec3 n;varying vec3 v;void main(){float f=pow(max(0.,.82+dot(n,v)),5.);gl_FragColor=vec4(.25,.5,1.,1.)*f*.65;}", THREE.BackSide);
  {
    const n = small() ? 1800 : 4200, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < n; i++) {
      const u = rnd() * 2 - 1, a = rnd() * TAU, q = Math.sqrt(1 - u * u), k = 0.25 + rnd() * rnd() * 0.9;
      pos.set([600 * q * Math.cos(a), 600 * u, 600 * q * Math.sin(a)], i * 3);
      col.set([k, k, k * 1.08], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true })));
  }
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.copy(sun).multiplyScalar(30);
  scene.add(key);

  // A soft round glow, used on satellites and places so they shine without bloom.
  const glowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const glow = (color, size, opacity = 0.9) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.scale.setScalar(size);
    return s;
  };
  const tag = (cls, html, color) => {
    const e = document.createElement("div");
    e.className = cls;
    e.innerHTML = html;
    if (color) e.style.setProperty("--c", color);
    labels.append(e);
    return e;
  };

  // ---------- Places on the ground
  const places = {};
  for (const [id, [lat, lon, name, side]] of Object.entries(PLACES)) {
    const unit = xyz(lat, lon), p = unit.clone().multiplyScalar(R * 1.004), out = unit.clone().multiplyScalar(2 * R);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    dot.position.copy(p);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.01, 6, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }));
    ring.position.copy(p);
    ring.lookAt(out);
    const g = glow(0xffffff, 0.4, 0.5);
    g.position.copy(p);
    scene.add(dot, ring, g);
    places[id] = { unit, p, ring, side, el: tag("place", name) };
  }

  // ---------- Companies, orbits and satellites, read from the page
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const sats = [], orbits = [], hits = [];
  $$(".list .co").forEach((el, k) => {
    const color = getComputedStyle(el).getPropertyValue("--c").trim(), c3 = new THREE.Color(color);
    const name = $("h3", el).textContent.trim(), home = places[el.dataset.place];
    const r = R * (1.27 + k * 0.058), u = home.unit.clone();
    const a = V(Math.sin(k * 0.9 + 0.4), Math.cos(k * 0.9 + 0.4) * 0.8, Math.cos(k * 1.7) * 0.6).normalize();
    const n = u.clone().cross(a).normalize(), v = n.clone().cross(u).normalize();
    const ringMat = new THREE.MeshBasicMaterial({ color: c3, transparent: true, opacity: 0.38 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.011, 6, 240), ringMat);
    ring.quaternion.setFromUnitVectors(V(0, 0, 1), n);
    scene.add(ring);
    const prods = $$(".pr", el);
    const orbit = { id: el.dataset.co, cls: "c-" + el.dataset.co, name, color, about: $(".about", el).textContent, r, u, v, n, home, ringMat, offset: 0, w: (0.11 / Math.pow(r / R, 1.5)) * (k % 2 ? 1 : -1), sats: [], btn: $(`.co-btn[data-co="${el.dataset.co}"]`) };
    orbits.push(orbit);
    prods.forEach((art, i) => {
      const retired = art.dataset.status === "Retired";
      const g = new THREE.Group(), tint = retired ? new THREE.Color(0x6f7690) : c3;
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.3), new THREE.MeshStandardMaterial({ color: 0xd8dcec, metalness: 0.8, roughness: 0.3, emissive: tint, emissiveIntensity: 0.4 })));
      for (const s of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.24), new THREE.MeshStandardMaterial({ color: 0x10204a, metalness: 0.6, roughness: 0.3, emissive: tint, emissiveIntensity: 0.9 }));
        w.position.x = s * 0.38;
        g.add(w);
      }
      g.add(glow(tint, retired ? 0.7 : 1.05, retired ? 0.3 : 0.55));
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      g.add(hit);
      scene.add(g);
      const place = places[art.dataset.place || el.dataset.place];
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.07, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: c3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      beam.visible = false;
      scene.add(beam);
      const title = art.querySelector("h4").firstChild.textContent.trim();
      const sat = { id: art.id, art, title, orbit, g, beam, place, retired, a0: (i / prods.length) * TAU + k * 0.7, pos: V(), station: Math.atan2(place.unit.dot(v), place.unit.dot(u)), el: tag("tag", `${esc(title)}<small>${esc(name)}</small>`, color) };
      hit.userData.sat = sat;
      hits.push(hit);
      orbit.sats.push(sat);
      sats.push(sat);
    });
  });
  const angle = (s) => s.a0 + s.orbit.offset + s.orbit.w * clock;
  const at = (o, th, out) => out.copy(o.u).multiplyScalar(Math.cos(th) * o.r).addScaledVector(o.v, Math.sin(th) * o.r);

  // ---------- Camera, controls and the look
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = controls.enableZoom = false;
  controls.enableDamping = true;
  controls.rotateSpeed = 0.5;
  controls.autoRotate = !still;
  controls.autoRotateSpeed = 0.35;
  let idle = 0;
  controls.addEventListener("start", () => { controls.autoRotate = false; clearTimeout(idle); });
  controls.addEventListener("end", () => { idle = setTimeout(() => { controls.autoRotate = !still && !selected; }, 7000); });

  let composer = null, W = 1, H = 1, homeDist = 23;
  const view2 = { ox: 0, oy: 0, tx: 0, ty: 0 };
  const aim = () => {
    const open = !panel.hidden;
    if (small()) { view2.tx = 0; view2.ty = open ? H * 0.26 : -H * 0.03; }
    else { view2.tx = open ? W * 0.11 : -W * 0.13; view2.ty = 0; }
  };
  const resize = () => {
    W = view.clientWidth; H = view.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small() ? 1.5 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = W < H ? 50 : 40;
    homeDist = W < H ? 33 : 23;
    if (!selected && !fly) camera.position.setLength(homeDist);
    if (!small() && !composer) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.42, 0.5, 0.32));
      composer.addPass(new OutputPass());
    }
    if (composer) composer.setSize(W, H);
    aim();
    view2.ox = view2.tx; view2.oy = view2.ty;
  };

  // ---------- State and movement
  let clock = 0, selected = null, lit = null, hover = null, fly = null, spin = null, opener = null;
  const flyTo = (pos, target, dur = 1500) => {
    controls.enabled = false;
    fly = { t: 0, dur: still ? 1 : dur, d0: camera.position.clone().normalize(), d1: pos.clone().normalize(), l0: camera.position.length(), l1: pos.length(), t0: controls.target.clone(), t1: target };
  };
  const goHome = () => flyTo(camera.position.clone().sub(controls.target).setLength(homeDist), V(0, 0, 0), 1300);

  const fill = (orbit, html, showNav) => {
    panel.className = "panel " + orbit.cls;
    body.innerHTML = html;
    nav.hidden = !showNav;
    const was = panel.hidden;
    panel.hidden = false;
    document.body.classList.add("open");
    body.scrollTop = 0;
    $("h2", body).focus({ preventScroll: true });
    aim();
    orbits.forEach((o) => o.btn.classList.toggle("on", o === orbit));
    return was;
  };

  const openProduct = (sat, from) => {
    if (from) opener = from;
    selected = sat;
    lit = sat.orbit;
    controls.autoRotate = false;
    const a = sat.art.cloneNode(true), h = a.querySelector("h4"), chip = h.querySelector(".chip");
    h.remove();
    fill(sat.orbit, `<p class="p-co"><i></i>${esc(sat.orbit.name)}</p><h2 id="panel-title" tabindex="-1">${esc(sat.title)}</h2>${chip.outerHTML}${a.innerHTML}`, true);
    // Bring the satellite over its place, then fly to it.
    const o = sat.orbit;
    let d = (sat.station - angle(sat)) % TAU;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    spin = { o, from: o.offset, to: o.offset + d, t: 0, dur: still ? 1 : 1400 };
    const S = at(o, sat.station, V()), out = S.clone().normalize(), side = out.clone().cross(o.n).normalize();
    // A side-on shot: the satellite above the curve of the Earth, its beam running down to the ground.
    const mid = S.clone().lerp(sat.place.p, 0.5);
    const pos = mid.clone().addScaledVector(side, small() ? 13 : 9.5).addScaledVector(out, small() ? 4.5 : 3.5).addScaledVector(o.n, 1);
    flyTo(pos, mid);
  };

  const openCompany = (o, from) => {
    if (from) opener = from;
    selected = null;
    lit = o;
    controls.autoRotate = false;
    fill(o, `<p class="p-co"><i></i>${o.sats.length} ${o.sats.length === 1 ? "product" : "products"}</p><h2 id="panel-title" tabindex="-1">${esc(o.name)}</h2><p>${esc(o.about)}</p><ul class="p-list">${o.sats.map((s) => `<li><button type="button" data-sat="${s.id}"><b>${esc(s.title)}</b><span>${esc($(".what", s.art).textContent)}</span></button></li>`).join("")}</ul>`, false);
    flyTo(o.home.unit.clone().addScaledVector(o.n, 0.35).setLength(homeDist * 0.95), V(0, 0, 0), 1200);
  };

  const close = () => {
    if (panel.hidden) return;
    panel.hidden = true;
    document.body.classList.remove("open");
    selected = lit = null;
    orbits.forEach((o) => o.btn.classList.remove("on"));
    aim();
    goHome();
    idle = setTimeout(() => { controls.autoRotate = !still && !selected; }, 4000);
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  };

  orbits.forEach((o) => {
    o.btn.addEventListener("click", () => openCompany(o, o.btn));
    o.btn.addEventListener("pointerenter", () => { if (panel.hidden) lit = o; });
    o.btn.addEventListener("pointerleave", () => { if (panel.hidden) lit = null; });
  });
  body.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sat]");
    if (b) openProduct(sats.find((s) => s.id === b.dataset.sat));
  });
  $("#panel-close").addEventListener("click", close);
  const step = (d) => { if (selected) openProduct(sats[(sats.indexOf(selected) + d + sats.length) % sats.length]); };
  $("#prev").addEventListener("click", () => step(-1));
  $("#next").addEventListener("click", () => step(1));
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  // ---------- Picking satellites
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let px = -1, py = -1, down = null;
  const pick = (x, y) => {
    const b = canvas.getBoundingClientRect();
    ndc.set(((x - b.left) / b.width) * 2 - 1, -((y - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const first = ray.intersectObjects([earth, ...hits], false)[0];
    return first && first.object.userData.sat ? first.object.userData.sat : null;
  };
  canvas.addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; });
  canvas.addEventListener("pointerleave", () => { px = -1; hover = null; canvas.classList.remove("hit"); });
  canvas.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY, performance.now()]; });
  canvas.addEventListener("pointerup", (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7 || performance.now() - down[2] > 600) return;
    const s = pick(e.clientX, e.clientY);
    if (s) openProduct(s);
  });

  // ---------- Each frame
  const tmp = V(), tmp2 = V(), up = V(0, 1, 0), cdir = V();
  const hidden = (p) => {
    // True when the Earth sits between the camera and the point.
    tmp2.copy(p).sub(camera.position);
    const len = tmp2.length();
    tmp2.divideScalar(len);
    const tca = -camera.position.dot(tmp2);
    return tca > 0 && tca < len && camera.position.lengthSq() - tca * tca < R * R;
  };
  const ANCHOR = { t: "translate(-50%,-100%) translateY(-16px)", l: "translate(-100%,-50%) translateX(-12px)", r: "translate(12px,-50%)" };
  const put = (el, p, show, side) => {
    if (show) {
      tmp.copy(p).project(camera);
      el.style.transform = `translate(${((tmp.x * 0.5 + 0.5) * W).toFixed(1)}px,${((-tmp.y * 0.5 + 0.5) * H).toFixed(1)}px) ${ANCHOR[side]}`;
    }
    el.classList.toggle("on", show);
  };
  let last = performance.now(), seen = true;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(stage);

  const frame = (now) => {
    requestAnimationFrame(frame);
    if (!seen) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!selected && !still) clock += dt;

    if (spin) {
      spin.t += (dt * 1000) / spin.dur;
      const k = ease(Math.min(1, spin.t));
      spin.o.offset = spin.from + (spin.to - spin.from) * k;
      if (spin.t >= 1) spin = null;
    }
    if (fly) {
      fly.t += (dt * 1000) / fly.dur;
      const k = ease(Math.min(1, fly.t));
      // Travel around the Earth, never through it.
      const dot = clamp(fly.d0.dot(fly.d1), -1, 1), th = Math.acos(dot);
      if (th < 1e-3) tmp.copy(fly.d1);
      else tmp.copy(fly.d0).multiplyScalar(Math.sin((1 - k) * th) / Math.sin(th)).addScaledVector(fly.d1, Math.sin(k * th) / Math.sin(th));
      camera.position.copy(tmp).multiplyScalar(fly.l0 + (fly.l1 - fly.l0) * k);
      controls.target.lerpVectors(fly.t0, fly.t1, k);
      camera.lookAt(controls.target);
      if (fly.t >= 1) { fly = null; controls.enabled = true; }
    } else controls.update();

    view2.ox += (view2.tx - view2.ox) * Math.min(1, dt * 5);
    view2.oy += (view2.ty - view2.oy) * Math.min(1, dt * 5);
    camera.setViewOffset(W, H, view2.ox, view2.oy, W, H);
    camera.updateMatrixWorld();

    if (px >= 0 && !fly) {
      hover = pick(px, py);
      canvas.classList.toggle("hit", !!hover);
    }
    cdir.copy(camera.position).normalize();
    for (const o of orbits) o.ringMat.opacity = lit ? (lit === o ? 0.95 : 0.12) : hover && hover.orbit === o ? 0.9 : 0.38;

    for (const s of sats) {
      at(s.orbit, angle(s), s.pos);
      s.g.position.copy(s.pos);
      s.g.lookAt(0, 0, 0);
      // The beam shows only while the satellite can see its place.
      const reach = Math.acos(R / s.orbit.r) - 0.1, away = s.pos.angleTo(s.place.unit);
      let on = s.retired ? 0 : clamp((reach - away) / 0.3, 0, 1);
      if (lit && lit !== s.orbit) on *= 0.15;
      s.beam.visible = on > 0.01;
      if (s.beam.visible) {
        tmp.copy(s.place.p).sub(s.pos);
        const len = tmp.length();
        s.beam.material.opacity = (selected === s ? 0.75 : 0.45) * on;
        s.beam.scale.set(1, len, 1);
        s.beam.position.copy(s.pos).addScaledVector(tmp, 0.5);
        s.beam.quaternion.setFromUnitVectors(up, tmp.divideScalar(len));
      }
      const show = (hover === s || (lit === s.orbit && !selected)) && !hidden(s.pos);
      put(s.el, s.pos, show, "t");
    }
    const beat = (now / 1600) % 1;
    for (const id in places) {
      const p = places[id];
      p.ring.scale.setScalar(1 + beat * 2);
      p.ring.material.opacity = 1 - beat;
      put(p.el, p.p, p.unit.dot(cdir) > 0.25 && !fly && !hidden(p.p), p.side);
    }
    if (composer) composer.render();
    else renderer.render(scene, camera);
  };

  new ResizeObserver(resize).observe(view);
  resize();
  requestAnimationFrame(frame);
}
boot();
