import * as T from '../vendor/three.module.min.js';
import { studio, instrument } from './model.js';
import { mainBoardGLB } from './assets.js';

const views = [
  [-0.38, -0.39, -0.46, 259],
  [-0.35, -0.83, -0.32, 412],
  [-0.45, -0.45, -0.3, 233],
  [-0.64, -0.38, -0.27, 158],
];
export async function mount(host, initial, onMove) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) throw Error('WebGL2');
  const debug = context.getExtension('WEBGL_debug_renderer_info');
  const software =
    debug && /SwiftShader|llvmpipe|software/i.test(context.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 1, 1, 1000);
  studio(scene, software);
  const root = new T.Group();
  scene.add(root);
  const failed = new Set();
  let product, board, loadingProduct, loadingBoard;
  async function load(solo) {
    try {
      const { GLTFLoader } = await import('../vendor/GLTFLoader.js');
      const url = solo ? mainBoardGLB : new URL('../assets/ice10.glb', import.meta.url).href;
      const { scene: mesh } = await new GLTFLoader().loadAsync(url);
      if (solo) {
        mesh.rotation.x = Math.PI / 2;
        mesh.scale.setScalar(1000);
        board = mesh;
        root.add(board);
      } else {
        product = await instrument(mesh);
        root.add(product.group);
      }
      request();
    } catch (err) {
      console.warn('3Dデータを読み込めません。静止画で表示します。',err);
      failed.add(solo);
      request();
    }
  }
  let current = initial,
    visible = false,
    frame = 0,
    drag,
    tiltX = 0,
    tiltY = 0;
  let [rx, ry, rz, dist] = views[current],
    amount = current === 1 ? 0.87 : 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { x: rx, y: ry, z: rz, d: dist, t: amount };
  function request() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw() {
    frame = 0;
    if (!visible || document.hidden) return;
    const solo = current === 2;
    if (solo) loadingBoard ??= load(true);
    else loadingProduct ??= load(false);
    host.closest('.viewer').classList.toggle('unavailable', failed.has(solo));
    if (!(solo ? board : product)) {
      host.dataset.source = failed.has(solo) ? 'poster' : 'loading';
      host.classList.remove('rendered');
      return;
    }
    host.dataset.source = solo ? 'glb' : current === 3 ? 'control' : 'ice10';
    if (product) {
      product.group.visible = !solo;
    }
    if (board) board.visible = solo;
    let again = false;
    const goals = { x: rx + tiltX, y: ry + tiltY, z: rz, d: dist, t: amount };
    for (const key in goals) {
      const diff = goals[key] - state[key];
      if (software || reduced.matches || Math.abs(diff) < 0.002 || drag) state[key] = goals[key];
      else {
        state[key] += diff * 0.23;
        again = true;
      }
    }
    if (product && !solo) product.arrange(state.t, current === 3);
    root.rotation.set(state.x, state.y, state.z, 'ZXY');
    camera.position.z = state.d;
    renderer.render(scene, camera);
    host.classList.add('rendered');
    if (again) request();
  }
  function resize() {
    const size = Math.min(
      software ? 520 : 1600,
      Math.round(host.offsetWidth * Math.min(2, devicePixelRatio)),
    );
    if (size) {
      renderer.setSize(size, size, false);
      request();
    }
  }
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    request();
  });
  io.observe(host);
  new ResizeObserver(resize).observe(host);
  document.addEventListener('visibilitychange', request);
  canvas.addEventListener('webglcontextlost', () => host.classList.remove('rendered'));
  canvas.addEventListener('webglcontextrestored', request);
  host.append(canvas);
  resize();
  function rotate(dx, dy) {
    ry += dx;
    host.dispatchEvent(new CustomEvent("turn", {detail: ry - views[current][1]}));
    rx += dy;
    tiltX = tiltY = 0;
    onMove();
    request();
  }
  function start(e) {
    if (e.button !== 0 || !e.isPrimary) return;
    drag = [e.clientX, e.clientY];
    host.setPointerCapture(e.pointerId);
    host.classList.add('dragging');
  }
  host.addEventListener('pointerdown', start);
  host.addEventListener('pointermove', (e) => {
    if (!drag || !e.isPrimary) return;
    rotate((e.clientX - drag[0]) * 0.012, (e.clientY - drag[1]) * 0.012);
    drag = [e.clientX, e.clientY];
  });
  host.addEventListener('lostpointercapture', () => {
    drag = null;
    host.classList.remove('dragging');
  });
  document.addEventListener('pointermove', (e) => {
    if (
      software ||
      drag ||
      reduced.matches ||
      e.pointerType !== 'mouse' ||
      !visible ||
      host.closest('.moved, .show-photo')
    )
      return;
    tiltX = (e.clientY / innerHeight - 0.5) * 0.085;
    tiltY = (e.clientX / innerWidth - 0.5) * 0.12;
    request();
  });
  host.addEventListener(
    'wheel',
    (e) => {
      if (
        (document.body.classList.contains('home') && document.body.scrollHeight <= innerHeight + 1) ||
        host.closest('.expanded') ||
        e.shiftKey
      ) {
        if (e.ctrlKey) return;
        e.preventDefault();
        rotate(Math.sign(e.deltaY || e.deltaX) * 0.11, 0);
      }
    },
    { passive: false },
  );
  return {
    rotate,
    angle(radians) {
      ry = views[current][1] + radians;
      tiltX = tiltY = 0;
      onMove();
      request();
    },
    view(i, t) {
      const changed = current !== i && (i > 1 || current > 1);
      if (changed) host.classList.remove('rendered');
      current = i;

      [rx, ry, rz, dist] = views[i];
      tiltX = tiltY = 0;
      amount = t ?? (i === 1 ? 0.87 : 0);
      if (t !== undefined) {
        rx = -0.38 + t * 0.035;
        ry = -0.39 - t * 0.506;
        rz = -0.46 + t * 0.161;
        dist = 259 + t * 176;
      }
      if (changed) Object.assign(state, { x: rx, y: ry, z: rz, d: dist, t: amount });
      request();
    },
  };
}
