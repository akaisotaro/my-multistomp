// Ice10 CAD viewer. The LCD content is illustrative.
import * as T from '../vendor/three.module.min.js';

const tau = Math.PI * 2;
function texture(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d'), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function studio(scene, software = false) {
  const env = texture(software ? 256 : 1024, software ? 128 : 512, (c) => {
    if (software) c.scale(0.25, 0.25);
    c.fillStyle = '#232935';
    c.fillRect(0, 0, 1024, 512);
    for (const [x, y, w, h, v] of [
      [0, 50, 1024, 76, '#c3d4e1'],
      [45, 92, 138, 201, 'white'],
      [200, 20, 15, 345, '#b6f1ff'],
      [330, 90, 270, 97, 'white'],
      [666, 30, 27, 311, 'white'],
      [750, 120, 130, 148, '#97b8de'],
      [939, 100, 67, 327, 'white'],
      [385, 333, 300, 31, '#90b4de'],
    ]) {
      c.fillStyle = v;
      c.fillRect(x, y, w, h);
    }
  });
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environment = env;
  scene.environmentIntensity = 0.5;
  for (const [x, y, z, p, color] of [
    [-4, 6, 4, 1.12, 0xffffff],
    [5, 2, -3, 3.6, 0xb7ebff],
    [1, -4, 3, 0.62, 0xbdd9ff],
  ]) {
    const l = new T.DirectionalLight(color, p);
    l.position.set(x, y, z);
    scene.add(l);
  }
}

// The same LCD artwork is used across the exploded views and the gallery.
let artwork;
export async function lcdScreen() {
  artwork ??= new T.TextureLoader().loadAsync(new URL('../assets/BassDrive.png',import.meta.url).href);
  const map = await artwork;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const screen = new T.Mesh(new T.PlaneGeometry(41.96, 30.98),
    new T.MeshPhysicalMaterial({
      map, roughness:.38, clearcoat:.8, clearcoatRoughness:.16,
      emissiveMap:map, emissive:0xffffff, emissiveIntensity:.18,
    }));
  screen.rotation.x = Math.PI / 60;
  screen.position.set(0, 22.1, 3.8);
  return screen;
}

export async function instrument(assembly, builtInScreen = true) {
  const layer = (name) => assembly.getObjectByName(name);
  const lid = layer('Shell'), base = layer('Base');
  const screen = builtInScreen ? await lcdScreen() : null;
  const group = new T.Group();
  group.add(assembly);
  if (builtInScreen) group.add(screen);
  assembly.rotation.x = Math.PI / 2;
  assembly.scale.setScalar(1000);
  // Tinted resin with a stronger reflection around the silhouette.
  for (const part of [lid, base]) {
    part.traverse(o => {
      if (!o.isMesh) return;
      o.material = new T.MeshPhysicalMaterial({
        color: 0x76cafa, roughness: 0.35, metalness: 0.12,
        clearcoat: 0.32, clearcoatRoughness: 0.28,
        opacity: 0.60, transparent: true, side: T.DoubleSide, depthWrite: false,
      });
      o.renderOrder = part === lid ? 3 : 2;
    });
  }
  // The ribs on the black caps are visual detail only.
  const ribs = new T.Group();
  const rib = new T.BoxGeometry(.21,.22,7.7);
  const plastic = new T.MeshStandardMaterial({color:0x20232b, roughness: .38});
  for (let i=0;i<3;i++) {
    const ring = new T.Group();
    ring.position.set(-8+14*i, -23.4+3*i,16.9+.157*i);
    ring.rotation.x = Math.PI/60;
    for(let j=0;j<36;j++){
      const a=tau*j/36;
      const strip=new T.Mesh(rib,plastic);
      strip.position.set(4.52*Math.cos(a),4.52*Math.sin(a),0);
      strip.rotation.set(0,-.107,a,'ZXY');
      ring.add(strip);
    }
    ribs.add(ring);
  }
  group.add(ribs);
  const rest = new Map(assembly.children.map(o=>[o,o.position.y]));
  const lift = { Base: -63, Main: -29, Control: 8, LCD: 8, Shell: 43, Keys: 43, Knobs: 63 };
  return {
    group,
    arrange(t, controlOnly) {
      for (const [part, y] of rest) {
        part.visible = !controlOnly || part.name === 'Control';
        part.position.y = y + lift[part.name] * t / 1000;
      }
      ribs.visible = !controlOnly;
      if (screen) screen.visible = !controlOnly;
      if (screen) screen.position.z = 3.8 + lift.LCD * t;
      ribs.position.z = lift.Knobs * t;
      group.position.set(0, controlOnly ? 21 : 0, controlOnly ? -8 : 0);
    },
  };
}
