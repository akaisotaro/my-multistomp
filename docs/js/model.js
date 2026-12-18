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

function lcd(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#9fae92');
  g.addColorStop(0.23, '#c6d8ad');
  g.addColorStop(1, '#adc29c');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const ink = '#20312a';
  c.fillStyle = ink;
  c.strokeStyle = ink;
  c.lineWidth = 6;
  c.fillRect(13, 12, 77, 52);
  c.font = 'bold 48px monospace';
  c.fillStyle = '#bdcea8';
  c.fillText('01', 22, 55);
  c.fillStyle = ink;
  c.fillText('TapeEcho', 109, 54);
  c.fillRect(12, 73, 396, 5);
  for (let i = 0; i < 6; i++) c.fillRect(357 + i * 7, 53 - i * 5, 5, i * 5 + 4);
  c.strokeRect(113, 98, 194, 125);
  c.fillRect(124, 109, 172, 42);
  for (const x of [145, 188, 231, 274]) {
    c.beginPath();
    c.fillStyle = '#b9c9ad';
    c.arc(x, 130, 12, 0, tau);
    c.fill();
    c.fillStyle = ink;
    c.fillRect(x - 2, 116, 4, 12);
  }
  c.fillRect(141, 166, 138, 43);
  c.fillStyle = '#b9c9ad';
  c.font = 'bold 33px monospace';
  c.fillText('DELAY', 161, 199);
  c.fillStyle = ink;
  for (let i = 0; i < 2; i++) {
    c.save();
    c.translate(i ? 405 : 15, 160);
    c.scale(i ? -1 : 1, 1);
    c.fillRect(0, -3, 95, 7);
    c.fillRect(78, -13, 16, 27);
    for (let j = 0; j < 4; j++) c.fillRect(36 - j * 6, -14 + j * 4, 6, 29 - j * 8);
    c.restore();
  }
  for (let i = 0; i < 6; i++) {
    c.strokeRect(25 + i * 63, 248, 53, 31);
    if (i === 0) c.fillRect(25, 248, 53, 31);
  }
  c.fillRect(12, 292, 396, 4);
  // LCD dot matrix
  const data = c.getImageData(0, 0, w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let k = (y * w + x) * 4,
        src = (Math.floor(y / 3) * 3 * w + Math.floor(x / 3) * 3) * 4;
      for (let j = 0; j < 3; j++)
        data.data[k + j] = data.data[src + j] * (x % 3 === 2 || y % 3 === 2 ? 0.93 : 1);
    }
  c.putImageData(data, 0, 0);
}
// CAD geometry is in metres, Y up. Display distances are in millimetres.
export function instrument(assembly) {
  const layer = (name) => assembly.getObjectByName(name);
  const lid = layer('Shell'), base = layer('Base');
  const screen = new T.Mesh(new T.PlaneGeometry(41.96, 30.98),
    new T.MeshBasicMaterial({map: texture(420,310,lcd)}));
  screen.rotation.x = Math.PI / 60;
  screen.position.set(0, 22.1, 3.8);
  const group = new T.Group();
  group.add(assembly,screen);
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
      screen.visible = ribs.visible = !controlOnly;
      screen.position.z = 3.8 + lift.LCD * t;
      ribs.position.z = lift.Knobs * t;
      group.position.set(0, controlOnly ? 21 : 0, controlOnly ? -8 : 0);
    },
  };
}
