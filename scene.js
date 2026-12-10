// 3D-сцена: разрозненные бумаги по скроллу складываются в прошитое дело.
import * as THREE from 'three';

const stage = document.getElementById('stage');
const canvas = document.getElementById('gl');
const steps = [...document.querySelectorAll('.step')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK = '#141821', BLUE = '#1d45b8', MUTE = '#6b7280';
const W = 2.1, H = 2.97;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

function paint(title, big, lines) {
  const c = document.createElement('canvas');
  c.width = 724; c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#fcfcfa'; g.fillRect(0, 0, 724, 1024);
  g.fillStyle = INK; g.font = '800 68px Literata, Georgia, serif'; g.textBaseline = 'top';
  title.forEach((t, i) => g.fillText(t, 110, 90 + i * 78));
  let y = 110 + title.length * 78;
  g.fillStyle = BLUE; g.fillRect(110, y, 150, 8); y += 50;
  g.fillStyle = INK; g.font = '500 36px "Golos Text", Arial, sans-serif';
  lines.forEach(l => { g.fillText(l, 110, y); y += 56; });
  y += 24; g.fillStyle = '#d3d7df';
  for (let i = 0; y < 780; i++, y += 42) g.fillRect(110, y, [530, 500, 540, 360][i % 4], 9);
  g.fillStyle = BLUE; g.font = '800 70px Literata, Georgia, serif';
  g.fillText(big, 110, 850);
  // отверстия для прошивки
  g.fillStyle = '#9aa2b4';
  [300, 512, 724].forEach(h => { g.beginPath(); g.arc(46, h, 11, 0, 7); g.fill(); });
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
}

const PAGES = [
  [['Документы'], 'с датами', ['договор и чеки', 'переписка', 'фото и видео']],
  [['Претензия'], '10 дней', ['письменное', 'требование', 'с отметкой о получении']],
  [['Исковое', 'заявление'], 'в суд', ['что произошло', 'чего вы требуете', 'чем это подтверждается']],
  [['Заседания'], 'по повестке', ['участие в суде', 'экспертиза', 'ответы на возражения']],
  [['Решение', 'суда'], 'принимает суд', ['обжалование', 'исполнение']]
];

// где лежат листы, пока дело не собрано: x, y, z, поворот x, y, z
const LOOSE = [
  [-.12, -.2, .3, -.08, .14, .09],
  [1.5, -1.25, .15, .15, -.4, -.35],
  [-1.5, 1.3, .1, .25, .3, .26],
  [1.52, 1.22, .05, -.15, -.35, -.24],
  [-1.55, -1.3, 0, .1, .35, -.3]
];

async function start() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  try {
    await Promise.all([
      document.fonts.load('800 68px Literata', 'Дело'),
      document.fonts.load('500 36px "Golos Text"', 'Дело')
    ]);
  } catch (e) {}

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 50);
  const table = new THREE.Group();
  scene.add(table);

  // мягкая тень под делом
  const sc = document.createElement('canvas'); sc.width = sc.height = 256;
  const sg = sc.getContext('2d');
  sg.filter = 'blur(22px)'; sg.fillStyle = 'rgba(20,24,33,.34)'; sg.fillRect(52, 40, 152, 176);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 1.9, H * 1.6),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })
  );
  shadow.position.set(.14, -.18, -.2);
  table.add(shadow);

  // картонная обложка
  const board = new THREE.Mesh(new THREE.PlaneGeometry(W + .28, H + .22), new THREE.MeshBasicMaterial({ color: new THREE.Color('#8e9cc0') }));
  board.position.z = -.06;
  table.add(board);

  const vert = `
    uniform float uBend, uTime, uSeed;
    varying vec2 vUv; varying float vShade;
    void main(){
      vUv = uv;
      vec3 p = position;
      float wave = sin(p.y * 1.7 + uTime * 1.1 + uSeed) * .07;
      p.z += uBend * (p.x * p.x * .28 + wave);
      vShade = uBend * (p.x * .13 + cos(p.y * 1.7 + uTime * 1.1 + uSeed) * .05);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`;
  const frag = `
    uniform sampler2D map; uniform float uDim;
    varying vec2 vUv; varying float vShade;
    void main(){
      vec4 c = texture2D(map, vUv);
      gl_FragColor = vec4(c.rgb * (1.0 - vShade - uDim), 1.0);
      #include <colorspace_fragment>
    }`;

  const geo = new THREE.PlaneGeometry(W, H, 20, 28);
  const sheets = PAGES.map((p, i) => {
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: paint(...p) }, uBend: { value: 1 }, uTime: { value: 0 }, uSeed: { value: i * 1.7 }, uDim: { value: 0 } },
      vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(geo, mat);
    table.add(m);
    return m;
  });

  // прошивка: стежки через три прокола с обхватом корешка, концы под наклейкой
  const holeY = [300, 512, 724].map(v => H / 2 - v / 1024 * H);
  const hx = -W / 2 + 46 / 724 * W, edge = -W / 2 - .07;
  const Z = .135;
  const pts = [
    [hx, holeY[0], Z], [edge, holeY[0], Z - .03], [hx, holeY[0], Z],
    [hx, holeY[1], Z], [edge, holeY[1], Z - .03], [hx, holeY[1], Z],
    [hx, holeY[2], Z], [edge, holeY[2], Z - .03], [hx, holeY[2], Z],
    [hx + .06, -H / 2 + .3, Z], [-.42, -H / 2 + .02, Z]
  ].map(v => new THREE.Vector3(...v));
  const parts = pts.slice(1).map((p, i) => {
    const g = new THREE.TubeGeometry(new THREE.LineCurve3(pts[i], p), 24, .017, 7, false);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(BLUE) }));
    table.add(m);
    return { mesh: m, geo: g, len: pts[i].distanceTo(p), total: g.index.count };
  });
  const length = parts.reduce((n, p) => n + p.len, 0);

  const lc = document.createElement('canvas'); lc.width = 600; lc.height = 250;
  const lg = lc.getContext('2d');
  lg.fillStyle = '#fff'; lg.fillRect(0, 0, 600, 250);
  lg.strokeStyle = BLUE; lg.lineWidth = 8; lg.strokeRect(14, 14, 572, 222);
  lg.fillStyle = INK; lg.textAlign = 'center'; lg.textBaseline = 'middle';
  lg.font = '800 54px Literata, Georgia, serif';
  lg.fillText('Прошито', 300, 76); lg.fillText('и пронумеровано', 300, 140);
  lg.font = '500 38px "Golos Text", Arial, sans-serif'; lg.fillStyle = BLUE;
  lg.fillText('5 листов', 300, 200);
  const lt = new THREE.CanvasTexture(lc); lt.colorSpace = THREE.SRGBColorSpace; lt.anisotropy = 8;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.06, .44), new THREE.MeshBasicMaterial({ map: lt, transparent: true }));
  label.position.set(-.12, -H / 2 - .03, Z + .03);
  label.rotation.z = -.05;
  table.add(label);

  let narrow = false;
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    narrow = w < 560;
    const half = Math.tan(THREE.MathUtils.degToRad(16));
    const needH = H * (h < 420 ? 1.24 : 1.55), needW = W * 1.75;
    camera.position.set(0, 0, Math.max(needH / 2 / half, needW / 2 / (half * camera.aspect)));
    camera.updateProjectionMatrix();
    dirty = true;
  }

  // позиция по скроллу: 0 (герой) ... 5 (решение, дело прошито)
  function progress() {
    if (reduce) return 5;
    const mobile = innerWidth <= 900;
    const top = mobile ? stage.getBoundingClientRect().bottom : 0;
    const line = mobile ? top + (innerHeight - top) * .55 : innerHeight * .55;
    const mids = steps.map(s => {
      const r = s.getBoundingClientRect();
      return mobile ? r.top + Math.min(r.height * .4, 130) : r.top + r.height / 2;
    });
    const first = steps[0].getBoundingClientRect();
    if (scrollY < 4 || mids[0] >= line) return 0;
    for (let i = 0; i < mids.length - 1; i++) {
      if (line >= mids[i] && line < mids[i + 1]) {
        const t = (line - mids[i]) / (mids[i + 1] - mids[i]);
        // на старте не даём сцене дрогнуть до прокрутки
        return i === 0 ? clamp(t * Math.min(1, scrollY / (first.height * .5))) : i + t;
      }
    }
    return 5;
  }

  let cur = progress(), mx = 0, my = 0, tx = 0, ty = 0, visible = true, dirty = true, last = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(stage);
  new ResizeObserver(resize).observe(stage);
  resize();

  function frame(ms) {
    requestAnimationFrame(frame);
    if (document.hidden || !visible) return;
    if (reduce && !dirty) return;
    dirty = false;
    const t = reduce ? 0 : ms / 1000;
    const dt = Math.min((ms - last) / 1000, .25); last = ms;
    cur += (progress() - cur) * (reduce ? 1 : 1 - Math.exp(-dt * 6));
    mx += (tx - mx) * .05; my += (ty - my) * .05;

    sheets.forEach((m, i) => {
      // лист i ложится в дело на участке i .. i+0.85
      const k = ease(clamp((cur - i) / .85));
      const L = LOOSE[i];
      const u = m.material.uniforms;
      const float = (1 - k) * Math.sin(t * .8 + i * 1.9) * .07;
      const lift = Math.sin(k * Math.PI) * 1.1;
      const spread = narrow ? .86 : 1;
      const sx = ((i % 3) - 1) * .012, sr = ((i % 2) ? 1 : -1) * .008 * (4 - i);
      m.position.set(mix(L[0] * spread, sx, k), mix(L[1] + float, 0, k), mix(L[2] + .4, i * .024, k) + lift);
      m.rotation.set(mix(L[3], 0, k), mix(L[4] + float, 0, k), mix(L[5], sr, k));
      const s = mix(i === 4 ? .9 : .72, 1, k);
      m.scale.set(s, s, 1);
      u.uBend.value = (1 - k) * (reduce ? 0 : 1) + Math.sin(k * Math.PI) * .6;
      u.uTime.value = t;
      u.uDim.value = clamp((cur - i - 1) * .06, 0, .06);
    });

    const sew = reduce ? 1 : clamp((cur - 4.4) / .5);
    let left = sew * length;
    parts.forEach(p => {
      const f = clamp(left / p.len);
      p.mesh.visible = f > .001;
      p.geo.setDrawRange(0, Math.floor(p.total * f / 3) * 3);
      left -= p.len;
    });
    const glued = reduce ? 1 : ease(clamp((cur - 4.86) / .12));
    label.visible = glued > .001;
    label.material.opacity = glued;
    label.scale.setScalar(1.25 - .25 * glued);

    const done = clamp(cur / 5);
    table.rotation.set(-.3 + done * .14 + my * .12, mix(-.14, .05, done) + mx * .18, mix(.05, -.025, done));
    renderer.render(scene, camera);
    stage.classList.add('live');
    stage.dataset.progress = cur.toFixed(2);
  }
  requestAnimationFrame(frame);
  canvas.addEventListener('webglcontextlost', () => stage.classList.remove('live'));
}

start();
