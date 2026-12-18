import * as T from '../vendor/three.module.min.js';
import { studio, instrument } from './model.js';
import { mainBoardGLB } from './assets.js';

const views = [
  [-0.38, -0.39, -0.46, 281],
  [-0.34, -0.94, -0.18, 380],
  [-0.45, -0.45, -0.3, 233],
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
  const model = instrument();
  scene.add(model.root);
  // The photographed board has taller components than the schematic stack.
  // Keep it in its own view, and load it only on the first visible board frame.
  let boardRequest, detailed;
  async function loadBoard() {
    host.dataset.source = 'loading';
    try {
      const { GLTFLoader } = await import('../vendor/GLTFLoader.js');
      const { scene: board } = await new GLTFLoader().loadAsync(mainBoardGLB);
      // D237 uses metres and +Y as its face normal. Keep the 60 × 75 mm
      // substrate to scale, excluding overhanging USB and power connectors.
      board.rotation.x = Math.PI / 2;
      board.scale.setScalar(1000);
      board.visible = false;
      model.root.add(board);
      detailed = board;
      host.dataset.source = 'glb';
    } catch {
      host.dataset.source = 'illustration';
    }
    request();
  }
  let interactive = !software || initial === 2;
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
    if (!interactive) {
      host.classList.remove('rendered');
      return;
    }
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
    model.arrange(state.t, current === 2);
    if (current === 2 && mainBoardGLB) boardRequest ??= loadBoard();
    const useDetail = current === 2 && !!detailed;
    model.board.visible = !useDetail;
    if (detailed) detailed.visible = useDetail;
    model.root.rotation.set(state.x, state.y, state.z, 'ZXY');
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
    interactive = true;
    ry += dx;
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
      host.closest('.moved')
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
    view(i, t) {
      current = i;
      interactive = !software || t !== undefined || current === 2;
      [rx, ry, rz, dist] = views[i];
      tiltX = tiltY = 0;
      amount = t ?? (i === 1 ? 0.87 : 0);
      if (t !== undefined) {
        rx = -0.38 + t * 0.04;
        ry = -0.39 - t * 0.63;
        rz = -0.46 + t * 0.32;
        dist = 281 + t * 114;
      }
      request();
    },
  };
}
