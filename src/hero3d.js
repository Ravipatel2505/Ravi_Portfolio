import * as THREE from 'three';
import gsap from 'gsap';
import { nodes, edges, TYPES } from './graph-data.js';
import { C } from './theme.js';
import { mulberry32, lerp, remap } from './utils.js';

const TYPE_LABEL = { Person: 'person', Company: 'company', School: 'university', Award: 'award', Project: 'project', Tech: 'technology', Concept: 'concept' };

// Small deterministic force layout in 3D (repulsion, springs along edges, a pull to the centre).
function solveLayout() {
  const rnd = mulberry32(21);
  const n = nodes.length;
  const index = Object.fromEntries(nodes.map((nd, i) => [nd.id, i]));
  const P = nodes.map(() => new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(3));
  const V = nodes.map(() => new THREE.Vector3());
  const links = edges.map(([s, t, rel]) => ({ a: index[s], b: index[t], len: rel === 'USES' ? 1.05 : 1.5 }));
  const d = new THREE.Vector3();
  const ITER = 460;
  for (let it = 0; it < ITER; it++) {
    const alpha = 1 - it / ITER;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        d.subVectors(P[i], P[j]);
        d.multiplyScalar((1.1 / (d.lengthSq() + 0.05)) * alpha);
        V[i].add(d);
        V[j].sub(d);
      }
    }
    for (const l of links) {
      d.subVectors(P[l.b], P[l.a]);
      const len = d.length() || 1e-3;
      d.multiplyScalar(((len - l.len) * 0.08 * alpha) / len);
      V[l.a].add(d);
      V[l.b].sub(d);
    }
    for (let i = 0; i < n; i++) {
      V[i].addScaledVector(P[i], -0.05 * alpha);
      P[i].add(V[i]);
      V[i].multiplyScalar(0.55);
    }
  }
  const centre = new THREE.Vector3();
  P.forEach((p) => centre.add(p));
  centre.divideScalar(n);
  P.forEach((p) => p.sub(centre));
  const R = Math.max(...P.map((p) => p.length()));
  P.forEach((p) => p.multiplyScalar(2.5 / R));
  return P;
}

export function initHero3D(canvas, { reduced, tip, track }) {
  const stub = { setProgress() {}, intro() {} };
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    return stub;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 12);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb7c2b0, 1.35));
  const key = new THREE.DirectionalLight(0xfff1d6, 2.4);
  key.position.set(-5, 6, 7);
  const rim = new THREE.DirectionalLight(0xd6ecdf, 0.9);
  rim.position.set(6, -3, -4);
  scene.add(key, rim);

  const colours = { Person: C.ink, Company: C.marigold, School: C.marigold, Award: C.marigold, Project: C.coral, Tech: C.moss, Concept: C.mauve };
  const positions = solveLayout();
  const degree = {};
  edges.forEach(([s, t]) => {
    degree[s] = (degree[s] || 0) + 1;
    degree[t] = (degree[t] || 0) + 1;
  });

  const group = new THREE.Group();
  scene.add(group);

  const sphereGeo = new THREE.SphereGeometry(1, 40, 28);
  const spheres = nodes.map((nd, i) => {
    const mat = new THREE.MeshStandardMaterial({ color: colours[nd.type], roughness: 0.6, metalness: 0 });
    const mesh = new THREE.Mesh(sphereGeo, mat);
    const r = TYPES[nd.type].r * 0.02 * (1 + (degree[nd.id] || 0) * 0.03);
    mesh.scale.setScalar(r);
    mesh.position.copy(positions[i]);
    mesh.userData = { index: i, r, target: 1, cur: 1 };
    group.add(mesh);
    return mesh;
  });

  const rodGeo = new THREE.CylinderGeometry(1, 1, 1, 6);
  const rodMat = new THREE.MeshStandardMaterial({ color: C.ink, roughness: 0.9, transparent: true, opacity: 0.5 });
  const up = new THREE.Vector3(0, 1, 0);
  const idx = Object.fromEntries(nodes.map((nd, i) => [nd.id, i]));
  edges.forEach(([s, t]) => {
    const a = positions[idx[s]];
    const b = positions[idx[t]];
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const rod = new THREE.Mesh(rodGeo, rodMat);
    rod.position.copy(a).addScaledVector(dir, 0.5);
    rod.quaternion.setFromUnitVectors(up, dir.normalize());
    rod.scale.set(0.014, len, 0.014);
    group.add(rod);
  });

  const S = { intro: 0, spin: 0, p: 0 };
  const base = { x: 0, y: 0, s: 1 };
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, nx: 2, ny: 2, px: 0, py: 0 };
  let hovered = -1;
  let visible = true;
  let lastOpacity = '';

  function place() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    if (w >= 900) {
      base.s = Math.min(halfH * 0.8, halfW * 0.4) / 2.8;
      base.x = halfW * 0.5;
      base.y = halfH * 0.08;
    } else {
      base.s = Math.min(halfH * 0.38, halfW * 0.92) / 2.8;
      base.x = 0;
      base.y = halfH * 0.36;
    }
    if (reduced) frame(0);
  }

  const raycaster = new THREE.Raycaster();
  function onMove(e) {
    const r = canvas.getBoundingClientRect();
    pointer.px = e.clientX - r.left;
    pointer.py = e.clientY - r.top;
    pointer.nx = (pointer.px / r.width) * 2 - 1;
    pointer.ny = -(pointer.py / r.height) * 2 + 1;
    pointer.tx = pointer.nx;
    pointer.ty = -pointer.ny;
  }
  window.addEventListener('pointermove', onMove, { passive: true });

  function pick() {
    raycaster.setFromCamera({ x: pointer.nx, y: pointer.ny }, camera);
    const hit = raycaster.intersectObjects(spheres, false)[0];
    const next = hit ? hit.object.userData.index : -1;
    if (next === hovered) return;
    hovered = next;
    canvas.style.cursor = hovered >= 0 ? 'pointer' : '';
    if (hovered >= 0) {
      const nd = nodes[hovered];
      tip.textContent = `${nd.label}, ${TYPE_LABEL[nd.type]}`;
      tip.style.opacity = '1';
    } else tip.style.opacity = '0';
  }

  function frame(dt) {
    const p = S.p;
    const k = S.intro;
    if (!reduced) {
      S.spin += dt * 0.16;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      pick();
      if (hovered >= 0) tip.style.transform = `translate(${pointer.px + 16}px, ${pointer.py + 16}px)`;
    }
    for (const m of spheres) {
      m.userData.target = m.userData.index === hovered ? 1.4 : 1;
      m.userData.cur += (m.userData.target - m.userData.cur) * 0.18;
      m.scale.setScalar(m.userData.r * m.userData.cur);
    }
    group.scale.setScalar(base.s * (0.0001 + k) * (1 + p * 0.5));
    group.position.set(lerp(base.x, 0, p), lerp(base.y, 0, p), 0);
    group.rotation.y = (1 - k) * -2.2 + S.spin + p * Math.PI * 1.25 + pointer.x * 0.45;
    group.rotation.x = -0.1 + p * 0.4 + pointer.y * 0.25;
    const op = String(1 - remap(p, 0.78, 1));
    if (op !== lastOpacity) {
      lastOpacity = op;
      canvas.style.opacity = op;
    }
    renderer.render(scene, camera);
  }

  new ResizeObserver(place).observe(canvas);
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 }).observe(track);
  place();
  gsap.ticker.add((_, ms) => {
    if (visible && !reduced) frame(Math.min(ms / 1000, 0.05));
  });

  return {
    setProgress(p) {
      S.p = p;
      if (reduced) frame(0);
    },
    intro() {
      if (reduced) {
        S.intro = 1;
        frame(0);
      } else gsap.to(S, { intro: 1, duration: 1.8, ease: 'expo.out' });
    }
  };
}
