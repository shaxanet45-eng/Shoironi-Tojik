// 3D poet bust built in code with Three.js (no model files needed).
// The head is a sculpted human shape (jaw, chin, cheekbones, eye sockets,
// brow ridge), not a ball. Beard and hair are shells that hug the face.
// Uses the same `look` data as the 2D portrait in avatar.js, plus `look.face`.
//   const bust = createBust(container, poet);
//   bust.setMouth(0..1);   // how open the mouth is (while speaking)
//   bust.dispose();

import * as THREE from "three";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function webglOK() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

// ---------- Face shape ----------
// Head half-sizes in scene units (width, height, depth)
const W = 0.44, H = 0.52, D = 0.5;
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const g2 = (dx, dy, sx, sy) => Math.exp(-((dx * dx) / (sx * sx) + (dy * dy) / (sy * sy)));

const FACE_DEFAULT = { width: 1, long: 1, jaw: 0.18, chin: 0.5, cheek: 1, hollow: 0, brow: 1, nose: 1, noseW: 1, hook: 0, lips: 1 };

// Moves a point on the unit sphere (nx, ny, nz) to the head surface.
function shapeHead(nx, ny, nz, F) {
  let x = nx, y = ny, z = nz;
  const front = smooth(0.1, 0.85, nz);
  const lower = smooth(0.05, -0.95, ny);
  x *= 1 - F.jaw * lower * (0.35 + 0.65 * front);              // jaw narrows toward the chin
  if (nz < 0) z *= 1 + 0.14 * smooth(-0.4, 0.5, ny);             // rounder skull at the back
  z *= 1 - 0.3 * smooth(-0.3, -0.95, ny) * smooth(0.3, -0.5, nz); // tuck in under the skull (neck)
  z *= 1 - 0.11 * smooth(0.5, 1, nz);                            // flatter face
  x *= 1 - 0.05 * g2(Math.abs(nx) - 0.85, ny - 0.3, 0.25, 0.25); // temples
  const ax = Math.abs(nx);
  z -= 0.075 * g2(ax - 0.36, ny - 0.1, 0.17, 0.11) * front;      // eye sockets
  z += 0.055 * F.brow * g2(nx, ny - 0.28, 0.5, 0.07) * front;    // brow ridge
  const cb = g2(ax - 0.56, ny + 0.08, 0.17, 0.15) * front;       // cheekbones
  x += Math.sign(nx) * 0.045 * F.cheek * cb;
  z += 0.035 * F.cheek * cb;
  z -= 0.05 * F.hollow * g2(ax - 0.45, ny + 0.4, 0.14, 0.13) * front; // hollow cheeks (age)
  z += 0.09 * F.chin * g2(nx, ny + 0.86, 0.22, 0.12);           // chin
  y -= 0.035 * F.chin * g2(nx, ny + 0.92, 0.25, 0.15);
  z += 0.05 * g2(nx, ny + 0.55, 0.32, 0.18) * front;             // mouth area
  z += 0.02 * g2(nx, ny + 0.4, 0.12, 0.08) * front;              // groove above the lip
  z += 0.05 * g2(nx, ny + 0.02, 0.07, 0.22) * front;             // nose bridge
  return [x * W * F.width, y * H * F.long, z * D];
}
// Point on the face at a given (normalized) x, y on the front
const surface = (nx, ny, F) => shapeHead(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), F);

// A sphere geometry reshaped vertex by vertex
function sculpt(geo, fn) {
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    p.setXYZ(i, ...fn(v.x, v.y, v.z));
  }
  geo.computeVertexNormals();
  return geo;
}

export function createBust(container, poet) {
  const L = poet.look;
  const F = { ...FACE_DEFAULT, ...(L.face || {}) };
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.domElement.className = "bust3d";
  renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 200 / 230, 0.1, 50);
  camera.position.set(0, 1.62, 4.5);
  camera.lookAt(0, 1.52, 0);

  // Lights: warm key from the front-left, soft fill, coloured rim from behind
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2a1c12, 0.85));
  const key = new THREE.DirectionalLight(0xffe2bd, 2.3);
  key.position.set(-2, 3, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xbfd4ff, 0.55);
  fill.position.set(3, 0.5, 2.5);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(new THREE.Color(poet.accent), 2.4);
  rim.position.set(0, 2.5, -4);
  scene.add(rim);

  const owned = []; // geometries/materials/textures to free on dispose
  const mat = (color, opts = {}) => {
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.75, metalness: 0, ...opts });
    owned.push(m);
    return m;
  };
  const mesh = (geo, material, parent, pos = [0, 0, 0], scale = [1, 1, 1], rot = [0, 0, 0]) => {
    owned.push(geo);
    const m = new THREE.Mesh(geo, material);
    m.position.set(...pos);
    m.scale.set(...scale);
    m.rotation.set(...rot);
    parent.add(m);
    return m;
  };
  const sphere = (r, w = 32, h = 24, ...cut) => new THREE.SphereGeometry(r, w, h, ...cut);

  const skin = mat(L.skin, { roughness: 0.58 });
  const skinDark = mat(L.skinShade, { roughness: 0.65 });
  const lipMat = mat(new THREE.Color(L.skinShade).lerp(new THREE.Color("#a0463c"), 0.45), { roughness: 0.45 });

  // ---------- Body ----------
  const body = new THREE.Group();
  scene.add(body);
  const clothColor = L.jacket || L.robe;
  // Ikat-striped robe (атлас/адрас) when `robeStripes` lists colours
  const cloth = L.leather ? mat(clothColor, { roughness: 0.62 })
    : L.robeStripes ? mat("#ffffff", { map: stripesTexture(L.robeStripes, owned, 7), roughness: 0.7 })
    : mat(clothColor, { roughness: 0.85 });
  // Shoulders: a wide, flattened shape that slopes down from the neck
  const torso = sculpt(sphere(1, 64, 40), (x, y, z) => {
    const shoulder = smooth(-0.1, 0.6, y);
    return [x * (1 - 0.35 * shoulder * shoulder), y, z * (1 - 0.15 * shoulder)];
  });
  mesh(torso, cloth, body, [0, 0.42, -0.02], [1.0, 0.55, 0.56]);
  mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.55, 24), skinDark, body, [0, 0.98, -0.02]);

  if (L.suit) {
    const shirtMat = L.plaid ? mat("#ffffff", { map: plaidTexture(L.plaid, owned), roughness: 0.9 }) : mat(L.trim, { roughness: 0.8 });
    mesh(sphere(1, 24, 16), shirtMat, body, [0, 0.8, 0.33], [0.17, 0.26, 0.07]);
    if (L.tie !== false) mesh(new THREE.BoxGeometry(0.07, 0.3, 0.03), mat(L.tieColor || "#7a1f2b", { roughness: 0.45, metalness: L.tieColor ? 0.3 : 0 }), body, [0, 0.72, 0.4], [1, 1, 1], [0.12, 0, 0]);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.06, 0.45, 0.04), cloth, body, [s * 0.15, 0.72, 0.37], [1, 1, 1], [0.2, 0, s * 0.32]);
  } else if (L.tunic) {
    mesh(new THREE.TorusGeometry(0.17, 0.05, 12, 32), cloth, body, [0, 0.9, 0.0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    const btn = mat("#1a1a1a", { roughness: 0.4 });
    [0.78, 0.62, 0.46].forEach((y) => mesh(sphere(0.022, 12, 8), btn, body, [0, y, 0.56 * Math.sqrt(Math.max(0, 1 - ((y - 0.42) / 0.55) ** 2)) - 0.005]));
  } else {
    // Robe: a gold-trimmed opening around the neck
    mesh(new THREE.TorusGeometry(0.2, 0.028, 10, 40, Math.PI), mat(L.trim, { roughness: 0.4, metalness: 0.3 }), body, [0, 0.92, 0.15], [1, 1.25, 1], [0.35, 0, Math.PI]);
    mesh(sphere(1, 24, 16), skinDark, body, [0, 0.86, 0.18], [0.16, 0.16, 0.08]);
  }

  // ---------- Head ----------
  const head = new THREE.Group();
  head.position.set(0, 1.55, 0);
  scene.add(head);
  mesh(sculpt(sphere(1, 96, 72), (x, y, z) => shapeHead(x, y, z, F)), skin, head);

  // Ears (hidden under a hijab)
  for (const s of L.turbanStyle === "scarf" ? [] : [-1, 1]) {
    const [ex] = surface(s * 0.99, 0.02, F);
    const ear = mesh(sphere(0.1, 20, 16), skin, head, [ex - s * 0.01, -0.01, -0.03], [0.32, 1, 0.62], [0, s * 0.35, s * 0.05]);
    mesh(sphere(0.06, 16, 12), skinDark, ear, [s * 0.2, 0.02, 0.1], [0.5, 0.8, 0.6]);
  }

  // Nose: narrow at the bridge, wider at the nostrils, with a rounded tip
  const [, noseY, noseZ] = surface(0, -0.12, F);
  const nose = new THREE.Group();
  nose.position.set(0, noseY, noseZ - 0.03);
  nose.rotation.x = -0.06 + F.hook * 0.12;
  head.add(nose);
  const noseGeo = sculpt(sphere(1, 32, 24), (x, y, z) => {
    const t = (1 - y) / 2; // 0 top .. 1 bottom
    const w = 0.3 + 0.7 * t ** 1.3;
    const d = z > 0 ? 0.35 + 0.65 * t : 0.25;
    return [x * w, y, z * d];
  });
  mesh(noseGeo, skin, nose, [0, 0.01, 0], [0.07 * F.noseW, 0.14 * F.nose, 0.1 * F.nose]);
  mesh(sphere(0.04), skin, nose, [0, -0.105 * F.nose, 0.07 * F.nose], [F.noseW, 0.85, 0.9]);
  for (const s of [-1, 1]) mesh(sphere(0.03), skin, nose, [s * 0.043 * F.noseW, -0.115 * F.nose, 0.04], [1, 0.8, 0.9]);
  for (const s of [-1, 1]) mesh(sphere(0.011), mat("#3a2016"), nose, [s * 0.02 * F.noseW, -0.138 * F.nose, 0.05], [1.3, 0.6, 1]);

  // Eyes with eyelids that blink
  const eyes = [];
  for (const s of [-1, 1]) {
    const [, ey, ez] = surface(s * 0.36, 0.1, F);
    const g = new THREE.Group();
    g.position.set(s * 0.36 * W * F.width, ey, ez - 0.03);
    head.add(g);
    mesh(sphere(0.064), mat("#efe6da", { roughness: 0.25 }), g);
    const iris = mesh(sphere(0.035), mat(L.eyeColor || "#3b2414", { roughness: 0.2 }), g, [0, 0, 0.056], [1, 1, 0.4]);
    mesh(sphere(0.018), mat("#0d0805", { roughness: 0.1 }), iris, [0, 0, 0.03], [1, 1, 0.6]);
    mesh(sphere(0.007), mat("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.8 }), iris, [0.012, 0.012, 0.036]);
    const lid = mesh(sphere(0.069, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), skin, g);
    const lower = mesh(sphere(0.067, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), skin, g, [0, 0, 0], [1, 1, 1], [0.55, 0, 0]);
    mesh(new THREE.TorusGeometry(0.067, 0.005, 6, 24, Math.PI), skinDark, g, [0, 0.012, 0.012], [1, 0.8, 1], [-0.2, 0, 0]);
    g.userData = { iris, lid, lower };
    eyes.push(g);
  }
  if (L.glasses) {
    const gm = mat(L.glasses, { roughness: 0.3, metalness: 0.6 });
    for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.085, 0.008, 8, 32), gm, head, [s * 0.155, surface(0.36, 0.1, F)[1], surface(0.36, 0.1, F)[2] + 0.06]);
  }
  // Eyebrows follow the brow ridge
  const browMat = mat(L.brow, { roughness: 0.95 });
  for (const s of [-1, 1]) {
    const [bx, by, bz] = surface(s * 0.36, 0.27, F);
    // `frown` pulls the inner ends of the brows down and together
    const fr = L.frown || 0;
    mesh(new THREE.CapsuleGeometry(0.014, 0.13, 4, 8), browMat, head, [bx - s * fr * 0.012, by - fr * 0.006, bz - 0.002], [L.heavyBrows ? 1.6 : 1.1, 1, 0.6], [0, -s * 0.25, Math.PI / 2 + s * (0.1 - fr * 0.38)]);
  }

  // Mouth: lips and the dark opening between them
  const [, my, mz] = surface(0, -0.55, F);
  const upperLip = mesh(new THREE.CapsuleGeometry(0.016, 0.1, 6, 12), lipMat, head, [0, my + 0.016, mz + 0.008], [1, 1, 0.8 * F.lips], [0, 0, Math.PI / 2]);
  const lowerLip = mesh(new THREE.CapsuleGeometry(0.02, 0.085, 6, 12), lipMat, head, [0, my - 0.02, mz + 0.004], [1, 1, 0.8 * F.lips], [0, 0, Math.PI / 2]);
  const mouthIn = mesh(sphere(0.05), mat("#2a1210", { roughness: 0.6 }), head, [0, my - 0.002, mz - 0.012], [1.05, 0.08, 0.35]);
  void upperLip;

  // ---------- Hair and beard: shells over the head shape ----------
  const strands = strandTexture(owned);
  const shell = (color, thick, mask, extra) => {
    const geo = sculpt(sphere(1, 96, 72), (x, y, z) => {
      const m = mask(x, y, z);
      // Grows smoothly out of the skin where m > 0; tucked inside the head elsewhere
      const s = 0.94 + (1 + thick * m - 0.94) * smooth(0, 0.3, m);
      let [px, py, pz] = shapeHead(x, y, z, F);
      px *= s; py *= s; pz *= s;
      return extra ? extra(px, py, pz, x, y, z, m) : [px, py, pz];
    });
    return mesh(geo, mat(color, { roughness: 1, map: strands }), head);
  };

  let beard = null;
  if (L.beard) {
    const kind = { long: [0.11, 0.5], full: [0.1, 0.3], round: [0.12, 0.2], neat: [0.06, 0.06] }[L.beard] || [0.1, 0.25];
    const [thick, len] = kind;
    // Beard grows below a line that is low at the front (under the lip) and high at the sides (sideburns)
    // (front: just under the lower lip; sides: rising slowly to the ears, leaving the mouth and cheeks clear)
    const line = (x) => -0.67 + 0.78 * smooth(0.38, 0.97, Math.abs(x));
    // Thinner sideburns, fuller at the chin
    beard = shell(L.beardColor, thick, (x, y, z) => smooth(line(x) + 0.03, line(x) - 0.07, y) * smooth(-0.6, -0.25, z) * (1 - 0.55 * smooth(0.55, 0.95, Math.abs(x)) * smooth(-0.45, -0.1, y)),
      (px, py, pz, x, y, z, m) => {
        if (m > 0.01 && y < -0.5) {
          const k = smooth(-0.5, -1, y) * m;
          py -= len * k;
          px *= 1 - 0.45 * k * (len / 0.5);
          pz += 0.12 * len * k;
        }
        return [px, py, pz];
      });
  }
  if (L.beard || L.mustache) {
    const thin = L.mustache === "thin";
    const mm = mat(L.beardColor, { roughness: 1, map: strands });
    for (const s of [-1, 1]) {
      mesh(new THREE.CapsuleGeometry(thin ? 0.013 : 0.026, thin ? 0.075 : 0.11, 4, 10), mm, head,
        [s * (thin ? 0.045 : 0.062), my + (thin ? 0.036 : 0.04), mz + 0.014], [1, 1, 0.75], [0, -s * 0.25, Math.PI / 2 - s * (thin ? 0.12 : 0.32)]);
    }
  }

  // Hair line: low at the back, around the ears on the sides, high at the forehead
  const hairLine = (x, z, frontY) => {
    const side = -0.1, back = -0.5;
    return back + (side - back) * smooth(-0.7, 0.1, z) + (frontY - side) * smooth(0.25, 0.8, z) * smooth(0.95, 0.4, Math.abs(x));
  };
  if (L.turbanStyle === "toqi" && L.hair) {
    // Bald on top: hair only in a band around the sides and back
    shell(L.hair, 0.03, (x, y, z) => smooth(hairLine(x, z, -0.4) - 0.05, hairLine(x, z, -0.4) + 0.05, y) * smooth(0.42, 0.25, y) * smooth(0.5, 0.25, z));
  } else if (!L.turbanStyle && L.hair) {
    if (L.hairStyle === "shaggy") {
      // Thick hair with a fringe over the forehead, covering the tops of the ears
      // Volume is bigger on top and swept to one side; the fringe edge waves softly
      shell(L.hair, 0.07, (x, y, z) => {
        const line = hairLine(x, z, 0.4 + 0.04 * Math.sin(x * 5 + 1) - 0.08 * x);
        return smooth(line - 0.1, line + 0.1, y);
      }, (px, py, pz, x, y, z, m) => {
        const k = 1 + 0.035 * m * smooth(0.2, 0.9, y);
        return [px * k + 0.02 * m * smooth(0.3, 0.9, y), py * k, pz * k];
      });
    } else if (L.hairStyle === "swept") {
      // Thick hair brushed up and back from the forehead, short on the sides
      shell(L.hair, 0.07, (x, y, z) => {
        const line = hairLine(x, z, 0.5) + 0.15 * smooth(0.5, 0.95, Math.abs(x)) * smooth(-0.3, 0.3, z);
        return smooth(line - 0.05, line + 0.07, y) * (1 - 0.55 * smooth(0.6, 0.95, Math.abs(x)) * smooth(0.5, 0.1, y));
      }, (px, py, pz, x, y, z, m) => {
        // Brushed up: the front and top stand up in a tall quiff
        const lift = smooth(0.3, 0.6, m) * smooth(0.3, 0.8, y) * smooth(-0.3, 0.5, z);
        return [px * (1 + 0.04 * lift), py + 0.2 * lift, pz + 0.07 * lift];
      });
    } else {
      // Short and combed back: more volume on top, close-cut above the ears
      shell(L.hair, 0.06, (x, y, z) => {
        const line = hairLine(x, z, 0.55) + 0.12 * smooth(0.5, 0.95, Math.abs(x)) * smooth(-0.3, 0.3, z);
        return smooth(line - 0.06, line + 0.08, y) * (1 - 0.5 * smooth(0.6, 0.95, Math.abs(x)) * smooth(0.45, 0.1, y));
      });
    }
  }

  // ---------- Headwear ----------
  const top = shapeHead(0, 1, 0, F)[1];
  // Turban cloth: plain with folds, or striped (`turbanStripe`); a band of another colour (`turbanBand`)
  const turbanMat = () => mat(L.turbanStripe ? "#ffffff" : L.turban, {
    roughness: 0.9,
    map: L.turbanStripe ? stripesTexture([L.turban, L.turban, L.turbanStripe], owned, 6) : strands,
  });
  // Cloth end hanging down behind the ear onto the shoulder
  const addTail = (parent, x, y, z) => {
    const tail = mesh(sphere(1, 20, 24), turbanMat(), parent, [x, y, z], [0.09, 0.42, 0.035], [0.12, 0.3, -0.12]);
    mesh(sphere(1, 20, 12), tail.material, tail, [0, -0.85, 0.4], [0.9, 0.35, 0.9]);
  };
  if (L.turbanStyle === "round" || L.turbanStyle === "big") {
    const k = L.turbanStyle === "big" ? 1.17 : 1;
    const tm = turbanMat();
    const t = new THREE.Group();
    t.position.set(0, top - 0.17, -0.03);
    t.scale.setScalar(k * F.width);
    head.add(t);
    if (L.capTop) mesh(sphere(0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(L.capTop, { roughness: 0.8 }), t, [0, 0.25, 0], [1.15, 1.0, 1.15]);
    mesh(sphere(0.4), tm, t, [0, 0.11, 0], [1.12, L.capTop ? 0.5 : 0.62, 1.08]);
    mesh(new THREE.TorusGeometry(0.34, 0.12, 16, 48), tm, t, [0, 0, 0], [1.13, 1.1, 1], [Math.PI / 2 - 0.12, 0, 0]);
    mesh(new THREE.TorusGeometry(0.31, 0.1, 16, 48), L.turbanBand ? mat(L.turbanBand, { roughness: 0.6, metalness: 0.15, map: strands }) : tm, t, [0, 0.12, 0], [1.08, 1.06, 1], [Math.PI / 2 + 0.15, 0.1, 0]);
    mesh(new THREE.TorusGeometry(0.33, 0.06, 12, 48), tm, t, [0, 0.07, 0.01], [1.1, 1.08, 1], [Math.PI / 2 - 0.35, -0.12, 0]);
    if (L.turbanTail) addTail(t, 0.42, -0.42, -0.1);
  } else if (L.turbanStyle === "tall") {
    const capMat = mat(L.cap, L.capShape === "dome" ? { roughness: 0.45, metalness: 0.35, map: strands } : { roughness: 0.95 });
    if (L.capShape === "dome") {
      // Tall rounded cap (Rumi's golden cap) rising out of a white turban
      mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.42, 40), capMat, head, [0, top + 0.08, -0.05], [1, 1, 1], [-0.08, 0, 0]);
      mesh(sphere(0.25, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), capMat, head, [0, top + 0.28, -0.065], [1, 0.75, 1]);
    } else {
      mesh(new THREE.CylinderGeometry(0.13, 0.27, 0.62, 32), capMat, head, [0, top + 0.13, -0.05], [1, 1, 1], [-0.08, 0, 0]);
      mesh(sphere(0.13, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), capMat, head, [0, top + 0.44, -0.075]);
    }
    const tm = turbanMat();
    mesh(new THREE.TorusGeometry(0.33, 0.11, 16, 48), tm, head, [0, top - 0.15, -0.03], [1.13 * F.width, 1.1, 1], [Math.PI / 2 - 0.1, 0, 0]);
    mesh(new THREE.TorusGeometry(0.3, 0.09, 16, 48), tm, head, [0, top - 0.05, -0.04], [1.05 * F.width, 1.05, 1], [Math.PI / 2 + 0.12, 0, 0]);
    if (L.turbanTail) addTail(head, 0.44, -0.55, -0.12);
  } else if (L.turbanStyle === "toqi") {
    // Tajik skullcap (тоқӣ chustī): sits on the head, tilted back, square at the rim and
    // rounding into a dome, with a white pepper motif on each of its four sides.
    const tilt = new THREE.Matrix4().makeRotationX(-0.3);
    const v = new THREE.Vector3();
    const capGeo = sculpt(sphere(1, 96, 28, 0, Math.PI * 2, 0, 1.0), (x, y, z) => {
      const phi = Math.atan2(z, -x);
      const rim = 1 - y;                                  // 0 at the top .. ~0.4 at the rim
      const square = 1 + 0.16 * smooth(0.02, 0.4, rim) * (1 / Math.max(Math.abs(Math.cos(phi)), Math.abs(Math.sin(phi))) - 1);
      v.set(x, y, z).applyMatrix4(tilt).normalize();
      const [px, py, pz] = shapeHead(v.x, v.y, v.z, F);
      const lift = 1.045 + 0.05 * smooth(0.35, 0, rim);   // stiff crown stands off the head
      return [px * lift * square, py * lift + 0.01, pz * lift * square];
    });
    mesh(capGeo, mat("#ffffff", { map: toqiTexture(L.turban, owned), roughness: 0.75, side: THREE.DoubleSide }), head);
  } else if (L.turbanStyle === "scarf") {
    // Hijab for women poets: soft cloth that covers all the hair, the ears, the neck and under
    // the chin, leaves only an oval for the face (edged with a thin band), and falls over the
    // shoulders in folds.
    const sm = mat(L.turban, { roughness: 0.92, side: THREE.DoubleSide });
    // Face oval on the unit sphere: from the hairline (above the brows) down to the chin
    const OX = 0.76, OY0 = -0.21, OR = 0.71;
    const oval = (x, y) => (x / OX) ** 2 + ((y - OY0) / OR) ** 2;
    const hood = sculpt(sphere(1, 128, 96), (x, y, z) => {
      // m: 1 where there is cloth, 0 inside the face opening
      const m = Math.max(smooth(0.8, 1.0, oval(x, y)), smooth(0.3, 0.1, z));
      const thick = 0.06 + 0.05 * smooth(0.1, 0.9, y) + 0.03 * smooth(0, -0.7, z); // fuller on top and at the back
      const s = 0.94 + (1 + thick * m - 0.94) * smooth(0, 0.35, m);
      let [px, py, pz] = shapeHead(x, y, z, F);
      px *= s; py *= s; pz *= s;
      // Below the head the cloth keeps going down over the neck instead of tucking in
      const low = smooth(-0.55, -1, y) * m;
      py -= 0.22 * low;
      px *= 1 + 0.12 * low;
      pz = pz * (1 + 0.1 * low) + 0.03 * low;
      return [px, py, pz];
    });
    mesh(hood, sm, head);
    // Thin band along the edge of the face opening, so the shape reads clearly
    const edge = [];
    for (let i = 0; i < 72; i++) {
      const t = (i / 72) * Math.PI * 2;
      const x = OX * 0.95 * Math.cos(t), y = OY0 + OR * 0.95 * Math.sin(t);
      const [px, py, pz] = shapeHead(x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y)), F);
      edge.push(new THREE.Vector3(px * 1.035, py * 1.035, pz * 1.035));
    }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge, true), 144, 0.011, 8, true),
      mat(new THREE.Color(L.turban).multiplyScalar(0.72), { roughness: 0.8 }), head);
    // Drape: a bell of cloth from under the chin over the neck onto the shoulders, with soft folds
    const prof = [[0.001, -0.92], [0.68, -0.92], [0.76, -0.86], [0.72, -0.76], [0.56, -0.62], [0.41, -0.5], [0.31, -0.38], [0.26, -0.27], [0.001, -0.24]]
      .map(([r, y]) => new THREE.Vector2(r, y));
    const drape = new THREE.LatheGeometry(prof, 96);
    const p = drape.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const a = Math.atan2(z, x), down = smooth(-0.5, -0.88, y);
      const k = 1 + 0.03 * Math.sin(a * 11) * down;    // folds grow toward the hem
      const zf = 0.6 + 0.14 * down;                     // stays behind the chin at the top
      p.setXYZ(i, x * k * F.width, y, z * k * zf - 0.02);
    }
    drape.computeVertexNormals();
    mesh(drape, sm, head);
  }

  // ---------- Animation ----------
  let mouthOpen = 0, mouthNow = 0;
  let lookX = 0, lookY = 0, aimX = 0, aimY = 0;
  let nextBlink = performance.now() + 2000, blinkUntil = 0;
  const onMove = (e) => {
    const r = container.getBoundingClientRect();
    aimX = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
    aimY = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.35)) / (innerHeight / 2)));
  };
  addEventListener("pointermove", onMove);

  const resize = () => {
    const w = container.clientWidth || 200, h = container.clientHeight || 230;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // ---------- Gestures: small actions that make the poet feel alive ----------
  // Each returns offsets for a moment k (0..1) of the gesture.
  const bump = (k) => Math.sin(Math.PI * Math.min(1, Math.max(0, k))) ** 2;
  const GESTURES = {
    nod: { dur: 1.3, f: (k) => ({ pitch: 0.16 * Math.sin(k * Math.PI * 4) * (1 - k) }) },
    lookLeft: { dur: 2.6, f: (k) => ({ yaw: 0.5 * bump(k), pitch: -0.03 * bump(k) }) },
    lookRight: { dur: 2.6, f: (k) => ({ yaw: -0.5 * bump(k), pitch: -0.03 * bump(k) }) },
    tilt: { dur: 2.2, f: (k) => ({ roll: 0.16 * bump(k), yaw: 0.08 * bump(k) }) },
    shrug: { dur: 1.4, f: (k) => ({ bodyY: 0.06 * bump(k), roll: -0.05 * bump(k), pitch: -0.04 * bump(k) }) },
    // Swaying from foot to foot, as if walking slowly on the spot
    sway: { dur: 3.6, f: (k) => ({ bodyRoll: 0.05 * Math.sin(k * Math.PI * 4) * bump(k), bodyY: 0.025 * Math.abs(Math.sin(k * Math.PI * 4)) * bump(k), yaw: 0.12 * Math.sin(k * Math.PI * 2) }) },
    bow: { dur: 1.8, f: (k) => ({ pitch: 0.32 * bump(k), bodyPitch: 0.14 * bump(k) }) },
    think: { dur: 2.6, f: (k) => ({ pitch: -0.16 * bump(k * 1.6), yaw: 0.25 * bump(k * 1.6), roll: 0.07 * bump(k * 1.6), eyesUp: bump(k * 1.6) }) },
  };
  // Gestures only happen while the poet is answering (talking); when idle he just breathes and blinks
  const TALK = ["nod", "tilt", "lookLeft", "lookRight", "shrug", "sway", "nod", "tilt"];
  const lively = L.age === "old" ? 1.4 : L.age === "young" ? 0.7 : 1; // older poets move less often
  let gesture = null; // { g, start }
  let nextGesture = 0, lastTalk = -1e9;
  const play = (name, now = performance.now()) => { if (GESTURES[name]) gesture = { g: GESTURES[name], start: now }; };

  const LID_OPEN = -0.45, LID_SHUT = 1.45;
  let raf = 0;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    const t = now / 1000;
    const motion = reduced ? 0 : 1;
    lookX += (aimX - lookX) * 0.06;
    lookY += (aimY - lookY) * 0.06;
    mouthNow += (mouthOpen - mouthNow) * 0.45;
    const talking = mouthNow > 0.05;

    // While answering, pick a new gesture every second or two (none with reduced motion)
    if (talking) lastTalk = now;
    const answering = now - lastTalk < 600; // short pauses between sentences still count
    if (motion && answering && !gesture && now > nextGesture) {
      play(TALK[Math.floor(Math.random() * TALK.length)], now);
    }
    let G = {};
    if (gesture) {
      const k = (now - gesture.start) / 1000 / gesture.g.dur;
      if (k >= 1) { gesture = null; nextGesture = now + (400 + Math.random() * 1200) * lively; }
      else G = gesture.g.f(k);
    }
    const bodyPitch = G.bodyPitch || 0, bodyRoll = G.bodyRoll || 0;
    body.position.y = motion * Math.sin(t * 1.4) * 0.008 + (G.bodyY || 0);
    body.scale.y = 1 + motion * Math.sin(t * 1.4) * 0.006;
    body.rotation.set(bodyPitch, 0, bodyRoll);
    // The head rides on the body (which turns around its base) and adds its own turn
    head.position.set(-1.55 * Math.sin(bodyRoll), 1.55 * Math.cos(bodyPitch) * Math.cos(bodyRoll) + body.position.y, 1.55 * Math.sin(bodyPitch));
    head.rotation.y = lookX * 0.38 + motion * Math.sin(t * 0.5) * 0.04 + (G.yaw || 0);
    head.rotation.x = lookY * 0.16 + motion * (talking ? Math.sin(t * 7) * 0.025 : Math.sin(t * 0.7) * 0.015) + (G.pitch || 0) + bodyPitch;
    head.rotation.z = motion * Math.sin(t * 0.45) * 0.03 + (G.roll || 0) + bodyRoll;

    // Jaw: the lower lip and beard drop as the mouth opens
    lowerLip.position.y = my - 0.02 - mouthNow * 0.045;
    mouthIn.scale.y = 0.08 + mouthNow * 0.75;
    mouthIn.position.y = my - 0.002 - mouthNow * 0.022;
    if (beard) beard.position.y = -mouthNow * 0.03;

    // Blink every few seconds; eyes follow the pointer a little
    if (now > nextBlink) { blinkUntil = now + 140; nextBlink = now + 2500 + Math.random() * 3500; }
    const shut = now < blinkUntil;
    for (const g of eyes) {
      const { iris, lid, lower } = g.userData;
      lid.rotation.x = shut ? LID_SHUT : LID_OPEN;
      lower.rotation.x = shut ? 0.35 : 0.75;
      // Eyes follow the pointer, lead the head when it turns, and look up while thinking
      iris.position.x = lookX * 0.02 + (G.yaw || 0) * 0.025;
      iris.position.y = -lookY * 0.012 + (G.eyesUp || 0) * 0.018;
    }
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  return {
    setMouth(v) { mouthOpen = Math.max(0, Math.min(1, v)); },
    // Play a gesture now: "bow", "think", "nod", "tilt", "lookLeft", "lookRight", "shrug", "sway"
    gesture(name) { if (!reduced) play(name); },
    dispose() {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      ro.disconnect();
      for (const o of owned) o.dispose?.();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

// ---------- Small canvas textures ----------

function canvasTexture(draw, owned, size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d"), size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  owned.push(tex);
  return tex;
}

// Fine light/dark streaks so hair, beard and turban cloth are not flat
function strandTexture(owned) {
  const tex = canvasTexture((g, s) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * s;
      const shade = 200 + Math.floor(Math.random() * 55);
      g.strokeStyle = `rgb(${shade},${shade},${shade})`;
      g.lineWidth = 1 + Math.random() * 1.5;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + (Math.random() - 0.5) * 6, s);
      g.stroke();
    }
  }, owned);
  tex.repeat.set(4, 1);
  return tex;
}

// Black chusti skullcap: a white "pepper" (қаламфур) on each side, arches at the corners,
// a fine star on the crown and a trimmed rim. Canvas top = crown, bottom = rim.
function toqiTexture(base, owned) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = base;
  g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = g.fillStyle = "#f4f0e6";
  g.lineCap = g.lineJoin = "round";
  const pepper = (cx) => {
    // Pod: wide rounded base near the rim, curling tip toward the crown
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(cx - 46, 215);
    g.bezierCurveTo(cx - 70, 150, cx - 20, 95, cx + 6, 70);
    g.bezierCurveTo(cx + 22, 56, cx + 30, 70, cx + 18, 82);
    g.bezierCurveTo(cx + 40, 120, cx + 62, 170, cx + 46, 215);
    g.closePath();
    g.stroke();
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(cx - 22, 205);
    g.bezierCurveTo(cx - 30, 160, cx - 6, 120, cx + 8, 96);
    g.stroke();
    g.beginPath();
    g.moveTo(cx + 4, 205);
    g.bezierCurveTo(cx + 2, 165, cx + 18, 130, cx + 20, 110);
    g.stroke();
    for (const dx of [-30, -6, 20]) { g.beginPath(); g.arc(cx + dx, 226, 4, 0, Math.PI * 2); g.fill(); }
  };
  const arch = (cx) => {
    g.lineWidth = 6;
    for (const r of [34, 22]) { g.beginPath(); g.arc(cx, 222, r, Math.PI, 0); g.stroke(); }
    g.beginPath(); g.arc(cx, 160, 6, 0, Math.PI * 2); g.fill();
  };
  for (let i = 0; i <= 4; i++) { pepper(i * 256); arch(i * 256 + 128); }
  // Crown star lines
  g.lineWidth = 4;
  for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 32, 34); g.stroke(); }
  // Rim: dark band with a fine white line
  g.fillStyle = "#121212";
  g.fillRect(0, 238, 1024, 18);
  g.fillStyle = "#f4f0e6";
  g.fillRect(0, 238, 1024, 3);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  owned.push(tex);
  return tex;
}

// Vertical stripes in the given colours (ikat robe, striped turban cloth)
function stripesTexture(colors, owned, repeat = 4, diagonal = false) {
  const tex = canvasTexture((g, s) => {
    const w = s / (colors.length * 2);
    for (let i = 0; i < colors.length * 2; i++) {
      g.fillStyle = colors[i % colors.length];
      g.fillRect(i * w, 0, w + 1, s);
    }
    // soft blurred edges like ikat
    g.globalAlpha = 0.25;
    for (let i = 0; i < colors.length * 2; i++) {
      g.fillStyle = colors[(i + 1) % colors.length];
      for (let y = 0; y < s; y += 16) g.fillRect(i * w + w - 4 + Math.sin(y) * 3, y, 6, 10);
    }
    g.globalAlpha = 1;
  }, owned);
  tex.repeat.set(repeat, 1);
  if (diagonal) { tex.rotation = 0.6; tex.repeat.set(repeat, repeat); }
  return tex;
}

// Gold embroidery band for robe edges
function embroideryTexture(color, owned) {
  return canvasTexture((g, s) => {
    g.fillStyle = color;
    g.fillRect(0, 0, s, s);
    g.strokeStyle = "#3a2410";
    g.lineWidth = 4;
    for (let y = 0; y < s; y += 32) {
      g.beginPath();
      g.arc(s / 2, y + 16, 12, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(s / 2 - 22, y + 16); g.lineTo(s / 2 + 22, y + 16);
      g.stroke();
    }
    g.fillStyle = "#3a2410";
    g.fillRect(0, 0, 10, s);
    g.fillRect(s - 10, 0, 10, s);
  }, owned, 128);
}

// Checked shirt
function plaidTexture(color, owned) {
  const tex = canvasTexture((g, s) => {
    g.fillStyle = "#d8d6d0";
    g.fillRect(0, 0, s, s);
    g.fillStyle = color;
    g.globalAlpha = 0.75;
    for (let i = 0; i < s; i += 32) {
      g.fillRect(i, 0, 12, s);
      g.fillRect(0, i, s, 12);
    }
    g.globalAlpha = 1;
  }, owned, 128);
  tex.repeat.set(3, 3);
  return tex;
}
