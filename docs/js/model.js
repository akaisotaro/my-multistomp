// Illustrated components in millimetres. See PROJECT.md for confirmed dimensions.
import * as T from '../vendor/three.module.min.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';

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
    [-4, 6, 4, 1.42, 0xffffff],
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
export function instrument() {
  const root = new T.Group();
  const group = (parent, x = 0, y = 0, z = 0) => {
    const a = new T.Group();
    parent.add(a);
    a.position.set(x, y, z);
    return a;
  };
  const base = group(root),
    board = group(root),
    controls = group(root),
    lid = group(root);
  const mat = (color, roughness = 0.5, metalness = 0, opts = {}) =>
    new T.MeshStandardMaterial({ color, roughness, metalness, ...opts });
  const polymer = mat(0x111418, 0.74, 0.28),
    carbon = mat(0x080a0d, 0.42),
    black = mat(0x020303, 0.9),
    rubber = mat(0x222830, 0.6, 0.18);
  const chrome = mat(0xe3ecf2, 0.22, 0.94),
    gold = mat(0xe2ae57, 0.32, 0.7),
    pcb = mat(0x146052, 0.5),
    chip = mat(0x1c2122);
  const white = mat(0xe6eff3),
    edge = mat(0x285372, 0.29, 0.16),
    seam = mat(0x28526a, 0.44);
  const unlit = (map, opts) => new T.MeshBasicMaterial({ map, ...opts });
  function mesh(p, geo, m, x, y, z) {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    p.add(o);
    return o;
  }
  const box = (p, x, y, z, w, h, d, r, m) =>
    mesh(p, r ? new RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (p, x, y, z, r, h, m, n = 64) => {
    const o = mesh(p, new T.CylinderGeometry(r, r, h, n), m, x, y, z);
    o.rotation.x = Math.PI / 2;
    return o;
  };
  function plane(p, x, y, z, w, h, m) {
    return mesh(p, new T.PlaneGeometry(w, h), m, x, y, z);
  }
  const decal = (p, x, y, z, w, h, paint) =>
    plane(
      p,
      x,
      y,
      z,
      w,
      h,
      unlit(texture(Math.round(w * 20), Math.round(h * 20), paint), { transparent: true, depthWrite: false }),
    );
  function radial(color, strength) {
    return unlit(
      texture(128, 128, (c) => {
        const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, color);
        g.addColorStop(0.26, color);
        g.addColorStop(1, 'transparent');
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
      }),
      { transparent: true, opacity: strength, depthWrite: false },
    );
  }
  const shadow = radial('#00101c', 0.85);
  // Deterministic board illustration. No manufacturing traces or pinouts.
  let seed = 985;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function circuit(parent, w, h, small) {
    box(parent, 0, 0, 0, w, h, 1.6, 0.68, pcb);
    const silkscreen = texture(w * 12, h * 12, (c, W, H) => {
      c.fillStyle = small ? '#135b50' : '#116451';
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 160; i++) {
        let x = random() * W,
          y = random() * H;
        c.strokeStyle = random() > 0.5 ? '#267561' : '#125747';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 60, y);
        c.lineTo(x + 110, y + 50);
        c.lineTo(x + 145, y + 50);
        c.stroke();
        c.fillStyle = '#bcad7d';
        c.fillRect(x, y, 5, 5);
      }
      c.strokeStyle = '#daf3dc';
      c.lineWidth = 2;
      c.strokeRect(12, 12, W - 24, H - 24);
      c.font = 'bold 19px monospace';
      c.fillStyle = 'white';
      c.fillText(small ? 'CONTROL' : 'MS-60B   /   MAIN', 28, 45);
      for (let i = 0; i < 34; i++) c.strokeRect(25 + (i % 6) * 100, 70 + Math.floor(i / 6) * 125, 80, 98);
    });
    for (const side of [1, -1])
      plane(
        parent,
        0,
        0,
        side * 0.81,
        w - 0.7,
        h - 0.7,
        mat(0xffffff, 0.45, 0, { map: silkscreen }),
      ).rotation.y = side < 0 ? Math.PI : 0;
    for (let i = 0; i < (small ? 29 : 116); i++) {
      let x = (random() - 0.5) * (w - 6),
        y = (random() - 0.5) * (h - 8);
      if (!small && Math.abs(x) < 12 && Math.abs(y) < 12) continue;
      box(parent, x, y, 1.15, 2.7, 1.3, 0.7, 0, chrome);
      box(parent, x, y, 1.25, 1.7, 1.36, 0.85, 0, i % 3 ? chip : gold);
    }
    if (!small) {
      for (const [x, y, d] of [
        [0, 0, 17],
        [-16, 22, 10],
        [14, 23, 9],
        [-15, -23, 7],
        [14, -20, 11],
      ]) {
        box(parent, x, y, 2.25, d, d, 2, 0.35, chip);
        for (let i = 0; i < 4; i++) {
          const row = group(parent, x, y);
          row.rotation.z = (i * tau) / 4;
          for (let j = 1; j < d; j++) box(row, j - d / 2, d / 2 + 0.6, 1.5, 0.45, 2.4, 0.5, 0, chrome);
        }
        cyl(parent, x - d * 0.33, y + d * 0.33, 3.26, 0.57, 0.1, black, 12);
      }
      for (const x of [-25, 25])
        for (const y of [-30, -19, 8, 27]) {
          cyl(parent, x, y, 3, 2.5, 4.5, carbon);
          cyl(parent, x, y, 5.3, 2.4, 0.28, chrome);
          box(parent, x, y, 5.5, 0.25, 4, 0.15, 0, polymer);
        }
    }
    for (const x of [-1, 1])
      for (const y of [-1, 1]) {
        cyl(parent, x * (w / 2 - 3), y * (h / 2 - 3), 0.92, 1.65, 0.15, gold);
        cyl(parent, x * (w / 2 - 3), y * (h / 2 - 3), 1, 1.04, 0.2, black);
      }
  }
  circuit(board, 60, 75, false);
  const sub = group(controls, 0, -18);
  circuit(sub, 56, 28, true);
  box(controls, 0, 18, 2.1, 43, 37, 4, 1.1, polymer);
  const screen = unlit(texture(420, 310, lcd));
  const panel = plane(controls, 0, 18, 4.2, 42, 31, screen.clone());
  for (const x of [-19, 0, 19]) {
    box(sub, x, 11, 3, 10, 10, 4, 0, chrome);
    cyl(sub, x, 11, 6, 3, 6, gold);
  }
  const keys = [
    [0, -20, 0],
    [0, -40, 2],
    [-11, -30, 1],
    [11, -30, 3],
    [0, -30, 4],
  ];
  for (const [x, y] of keys) {
    box(controls, x, y, 3, 6, 6, 4, 0.2, black);
    cyl(controls, x, y, 5, 2, 2, chrome);
  }
  // Moulded edges, faint print layers and fine-grained translucent panels.
  function ice(opacity, color) {
    const m = mat(color, 0.33, 0.12, { transparent: true, opacity, depthWrite: false });
    m.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec3 pLocal;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npLocal=position;');
      s.fragmentShader =
        'varying vec3 pLocal;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
      float grain=fract(sin(dot(floor(pLocal*20.),vec3(12.9898,78.233,21.43)))*43758.5453);
      float layer=sin(pLocal.z*22.0);
      float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
      outgoingLight *= .72+.21*grain+.085*layer;
      outgoingLight += vec3(.03,.09,.11)*smoothstep(-46.,48.,pLocal.y);
      outgoingLight += vec3(.12,.26,.38)*smoothstep(26.,33.,abs(pLocal.x));
      outgoingLight += vec3(.34,.63,.75)*rim;
      diffuseColor.a=min(1.,diffuseColor.a+rim*.62+grain*.07);
      #include <opaque_fragment>`,
        );
    };
    return m;
  }
  const frost = ice(0.63, 0x61b8e2),
    glass = ice(0.43, 0x317d9e),
    ridge = ice(0.82, 0x9adfff);
  function shell(p, z, d, top) {
    const outer = box(p, 0, 0, z, 66, 98, d, 3.7, top ? frost : glass);
    outer.renderOrder = 2;
    for (const side of [-1, 1]) {
      box(p, side * 30.6, 0, z, 3, 90, d - 1.7, 1.45, glass);
      box(p, 0, side * 46.4, z, 61, 3, d - 1.6, 1.4, frost);
      for (const sign of [-1, 1]) cyl(p, side * 28.4, sign * 43.9, z, 2.7, d - 1.5, ridge);
    }
  }
  shell(base, 0, 17, false);
  shell(lid, -3, 8, true);
  box(base, 0, 0, -6.4, 64, 96, 3, 1.5, edge);

  for (const sign of [-1, 1]) {
    box(base, sign * 32, 0, 7.6, 1.85, 90, 0.8, 0.4, seam);
    box(base, 0, sign * 48, 7.6, 58, 1.85, 0.8, 0.4, seam);
  }
  for (const side of [-1, 1]) {
    const jack = group(base, 32 * side, 25, 1);
    jack.rotation.y = (side * Math.PI) / 2;
    box(jack, 0, 0, -5, 10, 12, 10, 0.6, black);
    cyl(jack, 0, 0, 1, 5.4, 1, polymer);
    cyl(jack, 0, 0, 2, 4.7, 1.55, chrome, 6);
    cyl(jack, 0, 0, 3, 3.5, 2, chrome);
    cyl(jack, 0, 0, 4.1, 2.72, 0.25, black);
    cyl(jack, 0, 0, 4.24, 2.1, 0.1, carbon);
    cyl(jack, 0, 0, 4.32, 1.8, 0.1, black);
  }
  const port = group(base, 0, 48, 1);
  port.rotation.x = -Math.PI / 2;
  box(port, 0, 0, 1, 10, 5, 2, 0.9, chrome);
  box(port, 0, 0, 1.4, 9, 4, 1.5, 0.6, black);
  box(port, 0, 0, 2, 6.5, 1, 0.6, 0.25, rubber);
  // Display surround, status lamp, and panel printing.
  box(lid, 0, 18, 1.2, 48, 37, 1.6, 0.78, seam);
  box(lid, 0, 18, 1.7, 47.4, 36.5, 1.6, 0.79, carbon);
  box(lid, 0, 18, 2, 44, 33, 1.3, 0.64, black);
  const display = plane(lid, 0, 18, 2.7, 42, 31, screen);
  const led = group(lid, -21, 41, 1);
  cyl(led, 0, 0, 0.2, 2.55, 0.5, polymer);
  cyl(led, 0, 0, 0.55, 2.23, 0.5, chrome);
  mesh(
    led,
    new T.SphereGeometry(1.96, 32, 16),
    mat(0xff2424, 0.23, 0.14, { emissive: 0xff0000, emissiveIntensity: 0.85 }),
    0,
    0,
    1.05,
  );
  const halo = plane(led, 0, 0, 3.15, 13, 13, radial('#ff0800', 0.6));
  halo.material.blending = T.AdditiveBlending;
  halo.material.premultipliedAlpha = true;
  halo.renderOrder = 6;
  const print = (x, y, w, h, label, size = 52) => {
    const o = decal(lid, x, y, 1.06, w, h, (c, W, H) => {
      c.fillStyle = '#143749';
      c.font = '900 ' + size + 'px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(label, W / 2, H / 2);
    });
    o.renderOrder = 4;
  };
  print(3, 41, 37, 5, 'My MultiStomp', 82);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 19,
      y = -8;
    const dial = group(lid, x, y, 1.2);
    dial.rotation.z = [0.68, -0.16, -1.02][i];
    const shade = plane(lid, x + 1, y - 1.25, 1.12, 23, 23, shadow);
    shade.renderOrder = 3;
    cyl(dial, 0, 0, 0.55, 7.4, 1.1, carbon);
    cyl(dial, 0, 0, 4.4, 6.8, 7.6, polymer);
    for (let j = 0; j < 44; j++) {
      const a = (j * tau) / 44;
      const ridge = box(dial, 6.76 * Math.cos(a), 6.76 * Math.sin(a), 4.7, 0.62, 0.57, 6.65, 0, carbon);
      ridge.rotation.z = a;
    }
    cyl(dial, 0, 0, 8.17, 6.72, 0.6, carbon);
    cyl(dial, 0, 0, 8.51, 6.26, 0.24, rubber);
    cyl(dial, 0, 0, 8.65, 5.88, 0.2, mat(0x0d1013, 0.49, 0.52));
    box(dial, 0, 4.52, 8.8, 0.94, 4.6, 0.19, 0.08, white);
    box(dial, 0, 6.94, 7.2, 0.94, 0.35, 3.1, 0.15, white);
  }
  for (const [x, y, dir] of keys) {
    const shade = plane(lid, x + 0.6, y - 0.8, 1.15, 14, 14, shadow);
    shade.renderOrder = 3;
    box(lid, x, y, 1.5, 9.35, 9.35, 2, 1, carbon);
    box(lid, x, y, 2.9, 8.6, 8.6, 4.5, 1.35, dir === 4 ? white : rubber);
    const icon = decal(lid, x, y, 5.18, 4, 4, (c) => {
      c.fillStyle = '#e1eef4';
      if (dir === 4) {
        c.fillStyle = '#152532';
        c.beginPath();
        c.arc(40, 40, 23, 0, tau);
        c.fill();
      } else {
        c.beginPath();
        c.moveTo(40, 10);
        c.lineTo(73, 64);
        c.lineTo(7, 64);
        c.fill();
      }
    });
    icon.rotation.z = (dir * Math.PI) / 2;
    icon.renderOrder = 5;
  }
  print(-23, -30, 10, 4, 'OUT', 42);
  print(23, -30, 10, 4, 'IN', 42);
  // Batch opaque meshes by material to keep the draw count low on mobile.
  for (const part of [board, controls, base, lid]) {
    part.updateMatrixWorld(true);
    const batches = new Map();
    part.traverse((o) => {
      if (!o.isMesh || o.material.transparent) return;
      const arr = batches.get(o.material) || [];
      arr.push(o);
      batches.set(o.material, arr);
    });
    for (const [m, list] of batches) {
      if (list.length < 2) continue;
      const geos = list.map((o) => {
        o.removeFromParent();
        const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
        return g.applyMatrix4(o.matrixWorld);
      });
      part.add(new T.Mesh(mergeGeometries(geos), m));
      geos.forEach((g) => g.dispose());
    }
  }
  function arrange(t, solo) {
    display.visible = t < 0.25;
    panel.visible = !display.visible;
    base.position.z = -4 - 45 * t;
    board.position.z = -5 - 13 * t;
    controls.position.z = 1 + 10 * t;
    lid.position.z = 12 + 34 * t;
    for (const p of [lid, controls, base]) p.visible = !solo;
    if (solo) board.position.z = 0;
  }
  return { root, base, board, controls, lid, arrange };
}
