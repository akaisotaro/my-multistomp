import * as T from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { mainBoardGLB } from './assets.js';
import { lcdScreen } from './model.js';

// Replacement GLBs: metres, Y up, top edge towards -Z, centred at the origin.
// Use null for the display embedded in Ice10. Set overlay=false for a textured LCD.
const iceURL = new URL('../assets/ice10.glb', import.meta.url).href;
const sources = {
  main: { url: mainBoardGLB, width: .060 },
  display: { url: null, width: .043, overlay: true },
};
const loader = new GLTFLoader();
const cache = new Map();
let sharedScreen;
async function copy(url) {
  if (!cache.has(url)) cache.set(url, loader.loadAsync(url));
  return (await cache.get(url)).scene.clone(true);
}
const tilt = Math.PI / 60;
const lcdCenter = new T.Vector3(0, .001671365, -.02020799);

function fromIce(node) {
  const local = new T.Group();
  local.rotation.x = -tilt;
  local.position.copy(lcdCenter).negate().applyEuler(local.rotation);
  local.add(node);
  return local;
}

function part(name, mesh, source) {
  const slot = new T.Group();
  slot.name = name;
  // D237 connectors protrude past the edges. Align on the PCB itself.
  const reference = mesh.getObjectByProperty('name', 'Laminate') || mesh.children[0]?.children.find(n => /Laminate/i.test(n.name)) || mesh;
  mesh.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(reference);
  const scale = source.width / (box.max.x - box.min.x);
  mesh.position.sub(box.getCenter(new T.Vector3())).multiplyScalar(scale);
  mesh.scale.multiplyScalar(scale);
  slot.add(mesh);
  return slot;
}

export async function comparisonParts(stock) {
  const [ice, board, lcd] = await Promise.all([
    stock && sources.display.url ? null : copy(iceURL),
    copy(sources.main.url),
    sources.display.url ? copy(sources.display.url) : null,
  ]);
  const main = part('Main', board, sources.main);
  const display = lcd ? part('LCD', lcd, sources.display) : new T.Group();
  display.name = 'LCD';
  const embedded = ice?.getObjectByName('LCD');
  if (!lcd) display.add(fromIce(embedded));
  else embedded?.removeFromParent();
  if (sources.display.overlay) {
    sharedScreen ??= await lcdScreen();
    const plane = sharedScreen.clone();
    const frame = new T.Group();
    frame.rotation.x = -Math.PI / 2;
    frame.scale.setScalar(.001);
    frame.add(plane);
    display.add(fromIce(frame));
  }
  if (!stock) {
    ice.getObjectByName('Main').removeFromParent();
    main.position.set(0, -.00422, -.00149);
    main.rotation.set(tilt, 0, Math.PI);
    display.position.copy(lcdCenter);
    display.rotation.x = tilt;
    ice.add(main, display);
  }
  return { main, display, ice };
}

export async function stockParts() {
  const names = ['Red','Base','Input','Output','Keys','Encoder'];
  const parts = await Promise.all(names.map(name =>
    copy(new URL('../assets/MS60B-' + name + '.glb', import.meta.url).href)));
  return Object.fromEntries(names.map((name,i) => [name,parts[i]]));
}
