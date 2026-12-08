import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import soundManager from '../audio/SoundManager';

const RUNNERS = [
  {
    id: 'bear',
    name: 'Gấu Mật',
    emoji: '🐻',
    fur: 0xd98a4e,
    belly: 0xfef3c7,
    innerEar: 0xfde68a,
    scarf: 0x0b7a69,
    cap: 0xef4444,
    overalls: 0x2563eb,
  },
  {
    id: 'bunny',
    name: 'Thỏ Bông',
    emoji: '🐰',
    fur: 0xf9a8d4,
    belly: 0xfff1f2,
    innerEar: 0xf472b6,
    scarf: 0xfacc15,
    cap: 0x0284c7,
    overalls: 0x7c3aed,
  },
  {
    id: 'puppy',
    name: 'Cún Con',
    emoji: '🐶',
    fur: 0xfbbf24,
    belly: 0xfefce8,
    innerEar: 0x92400e,
    scarf: 0x38bdf8,
    cap: 0x059669,
    overalls: 0xdc2626,
  },
];

const DIFFICULTY_MODES = [
  { id: 'unlimited', label: 'Tự do', emoji: '♾️', secPerKey: null, desc: 'Không giới hạn' },
  { id: 'easy', label: 'Dễ', emoji: '🐢', secPerKey: 4.0, desc: 'Thoải mái (4s/phím)' },
  { id: 'medium', label: 'Vừa', emoji: '🐇', secPerKey: 2.4, desc: 'Cân bằng (2.4s/phím)' },
  { id: 'hard', label: 'Khó', emoji: '⚡', secPerKey: 1.2, desc: 'Nhanh (1.2s/phím)' },
  { id: 'turbo', label: 'Siêu tốc', emoji: '🔥', secPerKey: 0.65, desc: 'Thử thách (0.65s/phím)' },
];

const OBSTACLE_SPACING = 6.4;
const START_X = 0;

function getObstacleType(idx, totalItems) {
  if (idx >= totalItems - 1) return 'flag';
  const mod = idx % 3;
  if (mod === 0) return 'block';
  if (mod === 1) return 'pipe';
  return 'koopa';
}

// --- PROCEDURAL HIGH-RES TEXTURES ---
function createQuestionTexture(symbol = '?', used = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (used) {
    grad.addColorStop(0, '#D97706');
    grad.addColorStop(1, '#92400E');
  } else {
    grad.addColorStop(0, '#FEF08A');
    grad.addColorStop(0.45, '#FACC15');
    grad.addColorStop(1, '#F59E0B');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Inner soft border
  ctx.strokeStyle = used ? '#78350F' : '#B45309';
  ctx.lineWidth = 26;
  ctx.strokeRect(18, 18, 476, 476);

  // Corner rivets
  ctx.fillStyle = used ? '#78350F' : '#92400E';
  for (const [rx, ry] of [
    [62, 62],
    [450, 62],
    [62, 450],
    [450, 450],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp symbol with warm shadow
  ctx.font = '900 300px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#78350F';
  ctx.fillText(symbol, 266, 280);
  ctx.fillStyle = used ? '#FEF3C7' : '#FFFFFF';
  ctx.fillText(symbol, 256, 268);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrickTexture(repeatX = 24) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#78350F';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 4;
  const cols = 2;
  const bh = 256 / rows;
  const bw = 256 / cols;

  for (let r = 0; r < rows; r += 1) {
    const offset = r % 2 === 1 ? bw / 2 : 0;
    for (let c = -1; c <= cols; c += 1) {
      const x = c * bw + offset;
      const y = r * bh;
      const g = ctx.createLinearGradient(x, y, x, y + bh);
      g.addColorStop(0, '#D97736');
      g.addColorStop(1, '#B45309');
      ctx.fillStyle = g;
      ctx.fillRect(x + 4, y + 4, bw - 8, bh - 8);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(x + 4, y + 4, bw - 8, 6);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGrassTexture(repeatX = 24) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#22C55E';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle organic grass patches
  for (let i = 0; i < 40; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#4ADE80' : '#16A34A';
    ctx.beginPath();
    ctx.ellipse(
      (i * 53) % 256,
      (i * 89) % 256,
      18 + (i % 4) * 6,
      10 + (i % 3) * 4,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKoopaShellTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#16A34A';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#DCFCE7';
  ctx.lineWidth = 8;
  ctx.fillStyle = '#22C55E';

  // Hexagonal scutes
  for (const [cx, cy, r] of [
    [128, 128, 46],
    [60, 72, 36],
    [196, 72, 36],
    [60, 184, 36],
    [196, 184, 36],
  ]) {
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI / 3) * i;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyDome() {
  const geo = new THREE.SphereGeometry(85, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x38bdf8) },
      midColor: { value: new THREE.Color(0x7dd3fc) },
      bottomColor: { value: new THREE.Color(0xfef3c7) },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y;
        vec3 col = mix(bottomColor, midColor, smoothstep(-0.05, 0.25, h));
        col = mix(col, topColor, smoothstep(0.25, 0.75, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

// --- 3-LAYER EXPRESSIVE CHIBI EYES ---
function createChibiEye(darkMat, whiteMat) {
  const eyeGroup = new THREE.Group();
  const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), whiteMat);
  sclera.scale.set(0.6, 1.15, 0.95);
  eyeGroup.add(sclera);

  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.064, 14, 12), darkMat);
  pupil.scale.set(0.65, 1.1, 0.9);
  pupil.position.set(0.028, 0, 0);
  eyeGroup.add(pupil);

  // Two cute catchlights
  const glint1 = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), whiteMat);
  glint1.position.set(0.064, 0.032, 0.024);
  eyeGroup.add(glint1);

  const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), whiteMat);
  glint2.position.set(0.064, -0.024, -0.018);
  eyeGroup.add(glint2);

  return eyeGroup;
}

// --- CHIBI TOY RUNNER (1:1.8 head-to-body) ---
function buildRunner3D(cfg) {
  const root = new THREE.Group();

  const furMat = new THREE.MeshPhysicalMaterial({
    color: cfg.fur,
    roughness: 0.72,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xffffff),
  });
  const bellyMat = new THREE.MeshPhysicalMaterial({ color: cfg.belly, roughness: 0.78 });
  const innerEarMat = new THREE.MeshPhysicalMaterial({ color: cfg.innerEar, roughness: 0.75 });
  const scarfMat = new THREE.MeshPhysicalMaterial({ color: cfg.scarf, roughness: 0.55 });
  const overallsMat = new THREE.MeshPhysicalMaterial({
    color: cfg.overalls,
    roughness: 0.45,
    clearcoat: 0.25,
  });
  const capMat = new THREE.MeshPhysicalMaterial({
    color: cfg.cap,
    roughness: 0.22,
    clearcoat: 0.92,
    clearcoatRoughness: 0.1,
  });
  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: 0x7c2d12,
    roughness: 0.25,
    clearcoat: 0.85,
  });
  const blushMat = new THREE.MeshPhysicalMaterial({ color: 0xfda4af, roughness: 0.75 });
  const darkMat = new THREE.MeshPhysicalMaterial({ color: 0x1e1b4b, roughness: 0.15, clearcoat: 1.0 });
  const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, clearcoat: 0.8 });
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.45 });

  // Chubby body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 18), overallsMat);
  torso.scale.set(0.98, 1.08, 0.92);
  torso.position.y = 0.54;
  torso.castShadow = true;
  root.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), bellyMat);
  belly.position.set(0.14, 0.52, 0);
  root.add(belly);

  for (const zOff of [-0.11, 0.11]) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), goldMat);
    btn.position.set(0.28, 0.64, zOff);
    root.add(btn);
  }

  // Cute Scarf Collar + Tail
  const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 12, 24), scarfMat);
  scarfCollar.rotation.x = Math.PI / 2;
  scarfCollar.position.y = 0.84;
  root.add(scarfCollar);

  const scarfTail = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 6, 10), scarfMat);
  scarfTail.position.set(-0.26, 0.76, 0.08);
  scarfTail.rotation.z = 0.85;
  root.add(scarfTail);

  // Rounded Legs + Glossy Shoes
  const leftLeg = new THREE.Group();
  leftLeg.position.set(0, 0.32, -0.14);
  const lLegMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.14, 8, 12), overallsMat);
  lLegMesh.position.y = -0.1;
  const lShoe = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), shoeMat);
  lShoe.scale.set(1.35, 0.72, 0.95);
  lShoe.position.set(0.05, -0.23, 0);
  lShoe.castShadow = true;
  leftLeg.add(lLegMesh, lShoe);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0, 0.32, 0.14);
  const rLegMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.14, 8, 12), overallsMat);
  rLegMesh.position.y = -0.1;
  const rShoe = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), shoeMat);
  rShoe.scale.set(1.35, 0.72, 0.95);
  rShoe.position.set(0.05, -0.23, 0);
  rShoe.castShadow = true;
  rightLeg.add(rLegMesh, rShoe);
  root.add(rightLeg);

  // Rounded Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(0, 0.74, -0.34);
  const lArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 8, 12), furMat);
  lArmMesh.position.y = -0.13;
  lArmMesh.castShadow = true;
  leftArm.add(lArmMesh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0, 0.74, 0.34);
  const rArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 8, 12), furMat);
  rArmMesh.position.y = -0.13;
  rArmMesh.castShadow = true;
  rightArm.add(rArmMesh);

  // Cute Toy Fire Blaster
  const gunGroup = new THREE.Group();
  gunGroup.position.set(0.18, -0.22, 0);
  const gunMat = new THREE.MeshPhysicalMaterial({ color: 0xea580c, roughness: 0.25, clearcoat: 0.9 });
  const gunBody = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.15, 0.14, 4, 0.05), gunMat);
  const gunTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf97316, emissiveIntensity: 0.9 })
  );
  gunTip.position.x = 0.2;
  gunGroup.add(gunBody, gunTip);
  gunGroup.visible = false;
  rightArm.add(gunGroup);
  root.add(rightArm);

  // Big Chibi Bun Head (r = 0.45)
  const headGroup = new THREE.Group();
  headGroup.position.set(0.04, 1.24, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 22), furMat);
  head.scale.set(1.02, 0.94, 1.08);
  head.castShadow = true;
  headGroup.add(head);

  // Character-specific Ears & Puppy Patch
  if (cfg.id === 'bunny') {
    for (const zOff of [-0.18, 0.18]) {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.36, 8, 12), furMat);
      ear.position.set(-0.04, 0.54, zOff);
      ear.rotation.z = 0.14;
      const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.25, 6, 10), innerEarMat);
      inner.position.set(0.05, 0.53, zOff);
      inner.rotation.z = 0.14;
      headGroup.add(ear, inner);
    }
  } else if (cfg.id === 'puppy') {
    for (const zOff of [-0.42, 0.42]) {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.24, 8, 12), innerEarMat);
      ear.position.set(-0.04, 0.02, zOff);
      ear.rotation.x = zOff < 0 ? -0.35 : 0.35;
      headGroup.add(ear);
    }
    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), new THREE.MeshPhysicalMaterial({ color: 0xb45309, roughness: 0.75 }));
    patch.scale.set(0.45, 1.05, 1.05);
    patch.position.set(0.37, 0.04, 0.16);
    headGroup.add(patch);
  } else {
    for (const zOff of [-0.31, 0.31]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), furMat);
      ear.position.set(-0.06, 0.36, zOff);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), innerEarMat);
      inner.position.set(0.02, 0.36, zOff);
      headGroup.add(ear, inner);
    }
  }

  // Curved Mario Cap + Star Emblem
  const capDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.465, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
    capMat
  );
  capDome.scale.set(1.02, 0.94, 1.08);
  capDome.position.y = 0.05;
  headGroup.add(capDome);

  const visor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.38, 0.06, 20, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
    capMat
  );
  visor.position.set(0.24, 0.11, 0);
  visor.rotation.y = Math.PI * 0.5;
  headGroup.add(visor);

  const badgeDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 16), whiteMat);
  badgeDisc.rotation.z = Math.PI / 2;
  badgeDisc.position.set(0.42, 0.25, 0);
  const starDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), goldMat);
  starDot.position.set(0.45, 0.25, 0);
  headGroup.add(badgeDisc, starDot);

  // Cute Muzzle, Rosy Cheeks & 3-Layer Eyes
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), bellyMat);
  muzzle.scale.set(0.75, 0.68, 1.18);
  muzzle.position.set(0.36, -0.1, 0);
  headGroup.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), darkMat);
  nose.scale.set(0.9, 0.75, 1.1);
  nose.position.set(0.5, -0.05, 0);
  headGroup.add(nose);

  for (const zOff of [-0.17, 0.17]) {
    const eye = createChibiEye(darkMat, whiteMat);
    eye.position.set(0.41, 0.05, zOff);
    eye.rotation.y = zOff < 0 ? 0.22 : -0.22;
    headGroup.add(eye);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), blushMat);
    cheek.scale.set(0.45, 0.75, 1.1);
    cheek.position.set(0.37, -0.1, zOff * 1.45);
    headGroup.add(cheek);
  }

  root.add(headGroup);

  return {
    root,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    scarfTail,
    gunGroup,
    overallsMat,
    capMat,
    defaultOveralls: cfg.overalls,
    defaultCap: cfg.cap,
  };
}

function buildPipe3D(height) {
  const group = new THREE.Group();
  const pipeMat = new THREE.MeshPhysicalMaterial({
    color: 0x22c55e,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const rimMat = new THREE.MeshPhysicalMaterial({
    color: 0x4ade80,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x052e16 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, height - 0.32, 32), pipeMat);
  body.position.y = (height - 0.32) / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.32, 32), rimMat);
  lip.position.y = height - 0.16;
  lip.castShadow = true;
  lip.receiveShadow = true;
  group.add(lip);

  // Rounded Torus lip edge
  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.09, 14, 32), rimMat);
  torus.rotation.x = Math.PI / 2;
  torus.position.y = height - 0.02;
  torus.castShadow = true;
  group.add(torus);

  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.04, 24), holeMat);
  hole.position.y = height - 0.01;
  group.add(hole);

  return group;
}

function buildKoopa3D(shellTex) {
  const group = new THREE.Group();
  const shellMat = new THREE.MeshPhysicalMaterial({
    map: shellTex,
    roughness: 0.2,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  const rimMat = new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, roughness: 0.4, clearcoat: 0.5 });
  const skinMat = new THREE.MeshPhysicalMaterial({ color: 0xfde047, roughness: 0.5, clearcoat: 0.3 });
  const footMat = new THREE.MeshPhysicalMaterial({ color: 0xfbbf24, roughness: 0.45 });
  const darkMat = new THREE.MeshPhysicalMaterial({ color: 0x1e1b4b, roughness: 0.15 });
  const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2 });

  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    shellMat
  );
  shell.scale.set(1.14, 0.98, 0.92);
  shell.position.y = 0.28;
  shell.castShadow = true;
  group.add(shell);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.07, 12, 28), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1.12, 0.9, 1);
  rim.position.y = 0.28;
  group.add(rim);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), skinMat);
  head.position.set(-0.56, 0.58, 0);
  head.castShadow = true;
  group.add(head);

  for (const zOff of [-0.11, 0.11]) {
    const eye = createChibiEye(darkMat, whiteMat);
    eye.scale.set(0.85, 0.85, 0.85);
    eye.position.set(-0.77, 0.64, zOff);
    eye.rotation.y = Math.PI + (zOff < 0 ? -0.2 : 0.2);
    group.add(eye);
  }

  const leftFoot = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), footMat);
  leftFoot.scale.set(1.35, 0.72, 0.95);
  leftFoot.position.set(-0.22, 0.11, -0.22);
  leftFoot.castShadow = true;
  group.add(leftFoot);

  const rightFoot = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), footMat);
  rightFoot.scale.set(1.35, 0.72, 0.95);
  rightFoot.position.set(0.22, 0.11, 0.22);
  rightFoot.castShadow = true;
  group.add(rightFoot);

  return { group, leftFoot, rightFoot };
}

function buildCastleAndFlag3D() {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.2 });
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, metalness: 0.5, roughness: 0.2 });
  const flagMat = new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.55, side: THREE.DoubleSide });
  const stoneMat = new THREE.MeshPhysicalMaterial({ color: 0xfffbeb, roughness: 0.75 });
  const roofMat = new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.35, clearcoat: 0.6 });
  const doorMat = new THREE.MeshPhysicalMaterial({ color: 0x78350f, roughness: 0.75 });

  // Flagpole
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 3.9, 16), poleMat);
  pole.position.y = 1.95;
  pole.castShadow = true;
  group.add(pole);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 14), goldMat);
  finial.position.y = 3.96;
  group.add(finial);

  // Waving Cloth Flag
  const flagGeo = new THREE.PlaneGeometry(1.15, 0.66, 16, 8);
  const flag = new THREE.Mesh(flagGeo, flagMat);
  flag.position.set(0.62, 3.5, 0);
  group.add(flag);

  // Fairy-Tale Castle
  const castle = new THREE.Group();
  castle.position.set(2.5, 0, -0.35);

  const base = new THREE.Mesh(new RoundedBoxGeometry(2.5, 2.0, 2.1, 4, 0.14), stoneMat);
  base.position.y = 1.0;
  base.castShadow = true;
  base.receiveShadow = true;
  castle.add(base);

  // 2 Corner Turrets
  for (const xOff of [-1.1, 1.1]) {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 2.4, 20), stoneMat);
    turret.position.set(xOff, 1.2, 0.85);
    turret.castShadow = true;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.85, 20), roofMat);
    cone.position.set(xOff, 2.75, 0.85);
    castle.add(turret, cone);
  }

  // Central Tower
  const tower = new THREE.Mesh(new RoundedBoxGeometry(1.25, 1.2, 1.25, 4, 0.12), stoneMat);
  tower.position.y = 2.55;
  tower.castShadow = true;
  const centralRoof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.05, 24), roofMat);
  centralRoof.position.y = 3.65;
  castle.add(tower, centralRoof);

  // Arched Wooden Door
  const doorShape = new THREE.Shape();
  doorShape.moveTo(-0.36, 0);
  doorShape.lineTo(-0.36, 0.65);
  doorShape.absarc(0, 0.65, 0.36, Math.PI, 0, true);
  doorShape.lineTo(0.36, 0);
  doorShape.closePath();
  const doorGeo = new THREE.ExtrudeGeometry(doorShape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
  const door = new THREE.Mesh(doorGeo, doorMat);
  door.position.set(0, 0.02, 0.98);
  castle.add(door);

  group.add(castle);
  return { group, flag, flagGeo };
}

function buildMushroom3D() {
  const group = new THREE.Group();
  const stalk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.34, 18),
    new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, roughness: 0.55 })
  );
  stalk.position.y = 0.17;
  group.add(stalk);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.2, clearcoat: 0.9 })
  );
  cap.position.y = 0.26;
  group.add(cap);

  const spotMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3 });
  for (const [sx, sy, sz] of [
    [0.19, 0.46, 0.19],
    [-0.19, 0.46, 0.19],
    [0, 0.59, 0],
  ]) {
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), spotMat);
    spot.position.set(sx, sy, sz);
    group.add(spot);
  }
  return group;
}

function buildFlowerProp() {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.25, 8),
    new THREE.MeshStandardMaterial({ color: 0x16a34a })
  );
  stem.position.y = 0.12;
  g.add(stem);

  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xfacc15 })
  );
  center.position.y = 0.26;
  g.add(center);

  const petalMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
  for (let i = 0; i < 5; i += 1) {
    const a = (Math.PI * 2 * i) / 5;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), petalMat);
    petal.position.set(Math.cos(a) * 0.09, 0.26, Math.sin(a) * 0.09);
    g.add(petal);
  }
  return g;
}

export default function MarioTypingGame({
  item,
  itemIndex,
  totalItems,
  stepsCount = 3,
  typedPreview,
  mascotMood,
  isWrongFlash,
  justLaunched,
  onStartPlaying,
  onPauseInput,
  onTimeoutResetWord,
  onRestartLevel,
}) {
  const mountRef = useRef(null);
  const [runnerIdx, setRunnerIdx] = useState(0);
  const [phase, setPhase] = useState('ready');
  const [difficultyMode, setDifficultyMode] = useState(DIFFICULTY_MODES[1]);
  const [powerState, setPowerState] = useState('small');
  const [hearts, setHearts] = useState(3);
  const [statusNotice, setStatusNotice] = useState(null);
  const [hurtFlash, setHurtFlash] = useState(false);

  const isLastWord = itemIndex >= totalItems - 1;
  const isUnlimited = difficultyMode.secPerKey === null;
  const lastWordFactor = difficultyMode.id === 'easy' ? 0.8 : 0.7;
  const minWordSec = difficultyMode.id === 'turbo' ? 1.8 : 3;
  const wordDuration = isUnlimited
    ? 999
    : Math.max(
        minWordSec,
        Math.round(Math.max(1, stepsCount) * difficultyMode.secPerKey * (isLastWord ? lastWordFactor : 1) * 10) / 10
      );
  const [timeLeft, setTimeLeft] = useState(wordDuration);

  const runnerCfg = RUNNERS[runnerIdx];
  const powerStateRef = useRef(powerState);
  powerStateRef.current = powerState;

  const simRef = useRef({
    runnerX: START_X,
    runnerY: 0,
    vy: 0,
    state: 'idle',
    targetIdx: 0,
    prevJustLaunched: false,
    powerGlow: 0,
    hurtTimer: 0,
    landingSquash: 0,
    gunRecoil: 0,
    pendingStompIdx: null,
    flagDropRatio: 0,
    blockBounces: {},
    usedBlocks: {},
    stompedKoopas: {},
    pendingEvents: [],
  });

  const handleStartWithDifficulty = (mode) => {
    setDifficultyMode(mode);
    setPhase('playing');
    setPowerState('small');
    setHearts(3);
    setStatusNotice(null);
    if (mode.secPerKey === null) {
      setTimeLeft(999);
    } else {
      const nextFactor = mode.id === 'easy' ? 0.8 : 0.7;
      const nextMin = mode.id === 'turbo' ? 1.8 : 3;
      const nextDur = Math.max(
        nextMin,
        Math.round(Math.max(1, stepsCount) * mode.secPerKey * (isLastWord ? nextFactor : 1) * 10) / 10
      );
      setTimeLeft(nextDur);
    }
    onStartPlaying?.();
  };

  const handleRestartFromGameOver = () => {
    setPhase('ready');
    setPowerState('small');
    setHearts(3);
    setStatusNotice(null);
    onRestartLevel?.();
  };

  useEffect(() => {
    simRef.current.targetIdx = itemIndex;
    setTimeLeft(wordDuration);
  }, [itemIndex, wordDuration]);

  useEffect(() => {
    if (phase !== 'playing' || justLaunched || isUnlimited) return undefined;
    const interval = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, Math.round((prev - 0.1) * 10) / 10));
    }, 100);
    return () => clearInterval(interval);
  }, [phase, justLaunched, isUnlimited, itemIndex]);

  useEffect(() => {
    if (phase !== 'playing' || justLaunched || isUnlimited || timeLeft > 0) return;

    const sim = simRef.current;
    setHurtFlash(true);
    sim.hurtTimer = 1.2;
    sim.pendingEvents.push({ type: 'hurtBurst', x: sim.runnerX, y: sim.runnerY + 0.8 });

    if (powerState === 'big' || powerState === 'fire') {
      soundManager.playLoseHeart();
      setPowerState('small');
      setStatusNotice('Hết giờ! Thu nhỏ về Nhỏ nhé!');
      onTimeoutResetWord?.();
      setTimeLeft(wordDuration);
    } else {
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      if (nextHearts > 0) {
        soundManager.playLoseHeart();
        setStatusNotice(`Mất 1 ❤️! Còn ${nextHearts} tim — Cố lên!`);
        onTimeoutResetWord?.();
        setTimeLeft(wordDuration);
      } else {
        soundManager.playGameOver();
        sim.state = 'defeat';
        sim.vy = 0.24;
        setPhase('gameover');
        onPauseInput?.();
      }
    }
  }, [timeLeft, phase, justLaunched, powerState, hearts, wordDuration, onTimeoutResetWord, onPauseInput]);

  useEffect(() => {
    if (!hurtFlash) return undefined;
    const t = setTimeout(() => setHurtFlash(false), 450);
    return () => clearTimeout(t);
  }, [hurtFlash]);

  useEffect(() => {
    if (!statusNotice) return undefined;
    const t = setTimeout(() => setStatusNotice(null), 1800);
    return () => clearTimeout(t);
  }, [statusNotice]);

  useEffect(() => {
    const sim = simRef.current;
    if (justLaunched && !sim.prevJustLaunched) {
      const idx = itemIndex;
      const obsX = START_X + 3.2 + idx * OBSTACLE_SPACING;
      const obsType = getObstacleType(idx, totalItems);
      const curPower = powerStateRef.current;

      if (obsType === 'block') {
        sim.state = 'jumping';
        sim.vy = 0.29;
        sim.usedBlocks[idx] = true;
        sim.blockBounces[idx] = 1;
        const pickupKind = curPower === 'small' ? 'mushroom' : 'gun';
        sim.pendingEvents.push({ type: 'spawnPickup', x: obsX, y: 2.8, kind: pickupKind });
        sim.pendingEvents.push({ type: 'markBlockUsed', idx });
        sim.powerGlow = 1;
        setPowerState(pickupKind === 'mushroom' ? 'big' : 'fire');
      } else if (obsType === 'pipe') {
        sim.state = 'pipeJump';
        sim.vy = 0.36;
        sim.pendingEvents.push({ type: 'takeoffDust', x: sim.runnerX });
      } else if (obsType === 'koopa') {
        if (curPower === 'fire') {
          sim.gunRecoil = 1;
          sim.pendingEvents.push({ type: 'muzzleFlash', x: sim.runnerX + 0.65, y: 0.78 });
          sim.pendingEvents.push({ type: 'spawnFireball', x: sim.runnerX + 0.72, y: 0.78, targetIdx: idx });
        } else {
          sim.state = 'stompJump';
          sim.vy = 0.33;
          sim.pendingStompIdx = idx;
          sim.pendingEvents.push({ type: 'takeoffDust', x: sim.runnerX });
        }
      } else if (obsType === 'flag') {
        sim.state = 'flagpole';
        sim.vy = 0.33;
        sim.flagDropRatio = 0;
        sim.pendingEvents.push({ type: 'fireworks', x: obsX });
      }
    }
    sim.prevJustLaunched = justLaunched;
  }, [justLaunched, itemIndex, totalItems]);

  // --- THREE.JS 3D FOREGROUND (TRANSPARENT OVER 2D PARALLAX BACKDROP) ---
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 860;
    const height = container.clientHeight || 240;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // PMREM Environment Light for Toy-Vinyl Gloss
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.7;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(2.2, 2.05, 8.0);
    camera.lookAt(2.2, 1.95, 0);

    // Key Sun + Rim Backlight
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x4ade80, 0.65);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfff7dd, 1.9);
    sunLight.position.set(7, 13, 9);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 42;
    sunLight.shadow.camera.left = -15;
    sunLight.shadow.camera.right = 15;
    sunLight.shadow.camera.top = 11;
    sunLight.shadow.camera.bottom = -4;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.85);
    rimLight.position.set(-4, 6, -8);
    scene.add(rimLight);

    // Invisible Shadow-Catcher Ground Plane (so 3D models cast shadows onto the 2D grass!)
    const trackLen = START_X + totalItems * OBSTACLE_SPACING + 28;
    const shadowGround = new THREE.Mesh(
      new THREE.PlaneGeometry(trackLen, 8),
      new THREE.ShadowMaterial({ opacity: 0.24 })
    );
    shadowGround.rotation.x = -Math.PI / 2;
    shadowGround.position.set(trackLen / 2 - 8, 0, 0);
    shadowGround.receiveShadow = true;
    scene.add(shadowGround);

    // 3D Obstacles (Blocks, Pipes, Koopas, Castle & Flag)
    const unusedTex = createQuestionTexture('?', false);
    const usedTex = createQuestionTexture('✓', true);
    const shellTex = createKoopaShellTexture();
    const blockMeshes = {};
    const koopaObjs = {};
    let flagObj = null;

    for (let i = 0; i < totalItems; i += 1) {
      const obsX = START_X + 3.2 + i * OBSTACLE_SPACING;
      const obsType = getObstacleType(i, totalItems);
      if (obsType === 'block') {
        const block = new THREE.Mesh(
          new RoundedBoxGeometry(1.08, 1.08, 1.08, 5, 0.16),
          new THREE.MeshPhysicalMaterial({
            map: unusedTex,
            roughness: 0.18,
            clearcoat: 0.9,
            clearcoatRoughness: 0.1,
          })
        );
        block.position.set(obsX, 2.75, 0);
        block.castShadow = true;
        scene.add(block);
        blockMeshes[i] = block;
      } else if (obsType === 'pipe') {
        const pipe = buildPipe3D(1.38 + (i % 2) * 0.22);
        pipe.position.set(obsX, 0, 0);
        scene.add(pipe);
      } else if (obsType === 'koopa') {
        const koopa = buildKoopa3D(shellTex);
        koopa.group.position.set(obsX, 0, 0);
        scene.add(koopa.group);
        koopaObjs[i] = { ...koopa, baseX: obsX };
      } else if (obsType === 'flag') {
        flagObj = buildCastleAndFlag3D();
        flagObj.group.position.set(obsX, 0, 0);
        scene.add(flagObj.group);
      }
    }

    // Chibi Toy Runner
    const runner = buildRunner3D(runnerCfg);
    scene.add(runner.root);

    const activePickups = [];
    const activeFireballs = [];
    const activeParticles = [];

    const spawnParticles3D = (x, y, count, colors) => {
      for (let i = 0; i < count; i += 1) {
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 8),
          new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, opacity: 1 })
        );
        mesh.position.set(x, y, (Math.random() - 0.5) * 0.6);
        scene.add(mesh);
        const ang = (Math.PI * 2 * i) / count;
        const spd = 0.05 + Math.random() * 0.08;
        activeParticles.push({
          mesh,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + 0.06,
          vz: (Math.random() - 0.5) * 0.06,
          life: 1,
        });
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 860;
      const h = container.clientHeight || 240;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const startTime = performance.now();

    const animate = (now) => {
      const time = (now - startTime) / 1000;
      const sim = simRef.current;
      const stopX = START_X + 1.55 + sim.targetIdx * OBSTACLE_SPACING;

      while (sim.pendingEvents.length > 0) {
        const ev = sim.pendingEvents.shift();
        if (ev.type === 'markBlockUsed' && blockMeshes[ev.idx]) {
          blockMeshes[ev.idx].material.map = usedTex;
          blockMeshes[ev.idx].material.needsUpdate = true;
        } else if (ev.type === 'spawnPickup') {
          const mesh =
            ev.kind === 'gun'
              ? new THREE.Mesh(
                  new RoundedBoxGeometry(0.55, 0.36, 0.36, 4, 0.08),
                  new THREE.MeshPhysicalMaterial({
                    color: 0xea580c,
                    emissive: 0xf97316,
                    emissiveIntensity: 0.45,
                    clearcoat: 0.9,
                  })
                )
              : buildMushroom3D();
          mesh.position.set(ev.x, ev.y, 0);
          scene.add(mesh);
          activePickups.push({ mesh, vy: 0.14, life: 1 });
          spawnParticles3D(ev.x, ev.y, 12, [0xfacc15, 0xef4444, 0xffffff]);
        } else if (ev.type === 'spawnFireball') {
          const fb = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 12, 10),
            new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xfacc15, emissiveIntensity: 0.9 })
          );
          fb.position.set(ev.x, ev.y, 0);
          scene.add(fb);
          activeFireballs.push({ mesh: fb, vx: 0.32, vy: -0.05, targetIdx: ev.targetIdx, life: 1 });
        } else if (ev.type === 'takeoffDust') {
          spawnParticles3D(ev.x, 0.12, 8, [0xffffff, 0xdcfce7, 0xfef3c7]);
        } else if (ev.type === 'muzzleFlash') {
          spawnParticles3D(ev.x, ev.y, 10, [0xfacc15, 0xf97316, 0xffffff]);
        } else if (ev.type === 'burst') {
          spawnParticles3D(ev.x, ev.y, 12, [0xfacc15, 0x22c55e, 0x38bdf8, 0xffffff]);
        } else if (ev.type === 'hurtBurst') {
          spawnParticles3D(ev.x, ev.y, 14, [0xef4444, 0xf97316, 0xfacc15]);
        } else if (ev.type === 'fireworks') {
          spawnParticles3D(ev.x + 1.2, 3.8, 22, [0xef4444, 0xfacc15, 0x22c55e, 0x38bdf8, 0xa855f7]);
          spawnParticles3D(ev.x + 2.8, 4.4, 22, [0xfacc15, 0xf472b6, 0x38bdf8, 0xffffff]);
        }
      }

      if (sim.state === 'defeat') {
        sim.runnerY += sim.vy;
        sim.vy -= 0.015;
      } else if (sim.state === 'flagpole') {
        if (sim.runnerY < 1.2 && sim.flagDropRatio < 0.1) {
          sim.runnerY += sim.vy;
          sim.vy -= 0.018;
          sim.runnerX += 0.08;
        } else {
          sim.flagDropRatio = Math.min(1, sim.flagDropRatio + 0.025);
          sim.runnerY = Math.max(0, sim.runnerY - 0.06);
          if (sim.flagDropRatio >= 1) {
            sim.runnerX += 0.06;
          }
        }
      } else if (sim.state === 'pipeJump') {
        sim.runnerY += sim.vy;
        sim.vy -= 0.0165;
        sim.runnerX += 0.125;
        if (sim.runnerY <= 0) {
          sim.runnerY = 0;
          sim.vy = 0;
          sim.landingSquash = 1;
          spawnParticles3D(sim.runnerX, 0.12, 8, [0xffffff, 0x86efac]);
          sim.state = sim.runnerX < stopX ? 'running' : 'idle';
        }
      } else if (sim.state === 'stompJump') {
        sim.runnerY += sim.vy;
        sim.vy -= 0.018;
        sim.runnerX += 0.1;

        // Synchronized stomp impact right when descending onto Koopa's shell!
        if (sim.pendingStompIdx !== null) {
          const koopa = koopaObjs[sim.pendingStompIdx];
          const targetX = koopa ? koopa.baseX : sim.runnerX;
          if (sim.runnerX >= targetX - 0.55 && sim.vy < 0 && sim.runnerY <= 1.25) {
            sim.stompedKoopas[sim.pendingStompIdx] = 0.01;
            sim.pendingStompIdx = null;
            sim.vy = 0.24; // Authentic Mario bounce off the Koopa shell!
            spawnParticles3D(targetX, 0.65, 14, [0xfacc15, 0x22c55e, 0xffffff]);
          }
        }

        if (sim.runnerY <= 0) {
          sim.runnerY = 0;
          sim.vy = 0;
          sim.landingSquash = 1;
          spawnParticles3D(sim.runnerX, 0.12, 7, [0xffffff, 0x86efac]);
          sim.state = sim.runnerX < stopX ? 'running' : 'idle';
        }
      } else if (sim.state === 'jumping') {
        sim.runnerY += sim.vy;
        sim.vy -= 0.018;
        sim.runnerX += 0.085;
        if (sim.runnerY <= 0) {
          sim.runnerY = 0;
          sim.vy = 0;
          sim.landingSquash = 0.85;
          sim.state = sim.runnerX < stopX ? 'running' : 'idle';
        }
      } else if (sim.runnerX < stopX - 0.05) {
        sim.state = 'running';
        sim.runnerX = Math.min(stopX, sim.runnerX + 0.145);
      } else {
        sim.state = 'idle';
      }

      const pState = powerStateRef.current;
      const baseScale = pState === 'small' ? 0.84 : 1.16;

      // Squash & stretch on jump/landing + gun recoil kickback
      sim.landingSquash = Math.max(0, sim.landingSquash - 0.09);
      sim.gunRecoil = Math.max(0, sim.gunRecoil - 0.1);

      let stretchX = 1;
      let stretchY = 1;
      if (sim.landingSquash > 0) {
        const sq = Math.sin(sim.landingSquash * Math.PI) * 0.18;
        stretchY = 1 - sq;
        stretchX = 1 + sq * 0.7;
      } else if (sim.state === 'pipeJump' || sim.state === 'stompJump' || sim.state === 'jumping') {
        const air = Math.min(0.14, Math.abs(sim.vy) * 0.42);
        stretchY = 1 + air;
        stretchX = 1 - air * 0.55;
      }
      runner.root.scale.lerp(
        new THREE.Vector3(baseScale * stretchX, baseScale * stretchY, baseScale * stretchX),
        0.3
      );
      runner.gunGroup.visible = pState === 'fire';
      runner.capMat.color.setHex(pState === 'fire' ? 0xffffff : runner.defaultCap);
      runner.overallsMat.color.setHex(pState === 'fire' ? 0xef4444 : runner.defaultOveralls);

      const recoilOffset = sim.gunRecoil > 0 ? -Math.sin(sim.gunRecoil * Math.PI) * 0.14 : 0;
      runner.root.position.set(sim.runnerX + recoilOffset, sim.runnerY, 0);
      sim.hurtTimer = Math.max(0, sim.hurtTimer - 0.03);
      runner.root.visible = !(sim.hurtTimer > 0 && Math.floor(sim.hurtTimer * 18) % 2 === 1);

      if (sim.state === 'running') {
        const swing = Math.sin(time * 16) * 0.78;
        runner.leftLeg.rotation.z = swing;
        runner.rightLeg.rotation.z = -swing;
        runner.leftArm.rotation.z = -swing * 0.85;
        runner.rightArm.rotation.z = pState === 'fire' ? 0.65 : swing * 0.85;
        runner.scarfTail.rotation.z = 0.85 + Math.sin(time * 18) * 0.25;
        runner.root.rotation.z = -0.1;
      } else if (sim.state === 'pipeJump') {
        // Tuck knees at peak, lean forward smoothly over the pipe!
        runner.leftLeg.rotation.z = 0.85;
        runner.rightLeg.rotation.z = 0.55;
        runner.leftArm.rotation.z = -0.9;
        runner.rightArm.rotation.z = 2.0;
        runner.scarfTail.rotation.z = 1.35;
        runner.root.rotation.z = -0.16;
      } else if (sim.state === 'stompJump' || sim.state === 'jumping' || sim.state === 'flagpole') {
        runner.leftLeg.rotation.z = 0.55;
        runner.rightLeg.rotation.z = -0.45;
        runner.leftArm.rotation.z = -0.75;
        runner.rightArm.rotation.z = 2.25;
        runner.scarfTail.rotation.z = 1.2;
        runner.root.rotation.z = sim.vy > 0 ? -0.08 : 0.05;
      } else {
        runner.leftLeg.rotation.z = 0;
        runner.rightLeg.rotation.z = 0;
        runner.leftArm.rotation.z = Math.sin(time * 3) * 0.06;
        runner.rightArm.rotation.z =
          pState === 'fire'
            ? 1.35 - sim.gunRecoil * 0.55
            : -Math.sin(time * 3) * 0.06;
        runner.scarfTail.rotation.z = 0.8 + Math.sin(time * 4) * 0.08;
        runner.root.rotation.z = 0;
      }

      for (const [idxStr, block] of Object.entries(blockMeshes)) {
        const idx = Number(idxStr);
        sim.blockBounces[idx] = Math.max(0, (sim.blockBounces[idx] || 0) - 0.08);
        const bounce = Math.sin(sim.blockBounces[idx] * Math.PI) * 0.45;
        block.position.y = 2.75 + bounce + (sim.usedBlocks[idx] ? 0 : Math.sin(time * 3 + idx) * 0.06);
        block.rotation.y = sim.usedBlocks[idx] ? 0 : Math.sin(time * 1.5 + idx) * 0.14;
      }

      for (const [idxStr, kObj] of Object.entries(koopaObjs)) {
        const idx = Number(idxStr);
        const flipProg = sim.stompedKoopas[idx] || 0;
        if (flipProg > 0) {
          if (flipProg < 1) {
            sim.stompedKoopas[idx] = Math.min(1, flipProg + 0.032);
            if (flipProg < 0.14) {
              // Brief squash before flipping upside down
              kObj.group.scale.set(1.25, 0.45, 1.25);
            } else {
              kObj.group.scale.set(1, 1, 1);
              kObj.group.rotation.z = Math.PI; // Flip upside down!
              kObj.group.position.x = kObj.baseX + (flipProg - 0.14) * 6.2;
              kObj.group.position.y = Math.sin(((flipProg - 0.14) / 0.86) * Math.PI) * 1.9;
              kObj.group.rotation.y += 0.42;
            }
          } else {
            kObj.group.visible = false;
          }
        } else {
          kObj.group.position.x = kObj.baseX + Math.sin(time * 3.5 + idx) * 0.45;
          kObj.leftFoot.position.y = 0.11 + Math.max(0, Math.sin(time * 8)) * 0.06;
          kObj.rightFoot.position.y = 0.11 + Math.max(0, -Math.sin(time * 8)) * 0.06;
        }
      }

      if (flagObj) {
        flagObj.flag.position.y = 3.5 - sim.flagDropRatio * 2.1;
        const pos = flagObj.flagGeo.attributes.position;
        for (let vi = 0; vi < pos.count; vi += 1) {
          const px = pos.getX(vi);
          const distFromPole = px + 0.575;
          pos.setZ(vi, Math.sin(distFromPole * 4.5 - time * 6) * 0.1 * distFromPole);
        }
        pos.needsUpdate = true;
      }

      for (let i = activePickups.length - 1; i >= 0; i -= 1) {
        const p = activePickups[i];
        p.mesh.position.y += p.vy;
        p.vy -= 0.01;
        p.mesh.position.x += (sim.runnerX - p.mesh.position.x) * 0.12;
        p.mesh.rotation.y += 0.1;
        p.life -= 0.03;
        if (p.life <= 0) {
          scene.remove(p.mesh);
          activePickups.splice(i, 1);
        }
      }

      for (let i = activeFireballs.length - 1; i >= 0; i -= 1) {
        const fb = activeFireballs[i];
        fb.mesh.position.x += fb.vx;
        fb.mesh.position.y += fb.vy;
        fb.mesh.rotation.z -= 0.35;
        fb.vy -= 0.018;
        if (fb.mesh.position.y <= 0.22) {
          fb.mesh.position.y = 0.22;
          fb.vy = 0.18;
          spawnParticles3D(fb.mesh.position.x, 0.22, 3, [0xf97316, 0xfacc15]);
        }
        // Flame trail
        if (Math.random() < 0.65) {
          spawnParticles3D(fb.mesh.position.x - 0.15, fb.mesh.position.y, 1, [0xf97316, 0xfacc15]);
        }
        const koopa = koopaObjs[fb.targetIdx];
        if (koopa && fb.mesh.position.x >= koopa.baseX - 0.5 && !sim.stompedKoopas[fb.targetIdx]) {
          sim.stompedKoopas[fb.targetIdx] = 0.01;
          spawnParticles3D(koopa.baseX, 0.6, 16, [0xef4444, 0xf97316, 0xfacc15, 0xffffff]);
          scene.remove(fb.mesh);
          activeFireballs.splice(i, 1);
          continue;
        }
        fb.life -= 0.025;
        if (fb.life <= 0) {
          scene.remove(fb.mesh);
          activeFireballs.splice(i, 1);
        }
      }

      for (let i = activeParticles.length - 1; i >= 0; i -= 1) {
        const pt = activeParticles[i];
        pt.mesh.position.x += pt.vx;
        pt.mesh.position.y += pt.vy;
        pt.mesh.position.z += pt.vz;
        pt.vy -= 0.005;
        pt.life -= 0.028;
        pt.mesh.material.opacity = Math.max(0, pt.life);
        if (pt.life <= 0) {
          scene.remove(pt.mesh);
          pt.mesh.geometry.dispose();
          pt.mesh.material.dispose();
          activeParticles.splice(i, 1);
        }
      }

      const targetCamX = sim.runnerX + 2.3;
      camera.position.x += (targetCamX - camera.position.x) * 0.1;
      camera.lookAt(camera.position.x, 1.95, 0);
      sunLight.position.set(camera.position.x + 6, 13, 9);
      sunLight.target.position.set(camera.position.x, 0, 0);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      unusedTex.dispose();
      usedTex.dispose();
      shellTex.dispose();
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [runnerCfg, totalItems]);

  const progressPercent = Math.round(((itemIndex + (justLaunched ? 1 : 0)) / Math.max(1, totalItems)) * 100);
  const obsType = getObstacleType(itemIndex, totalItems);
  const timeRatio = Math.max(0, Math.min(1, timeLeft / Math.max(0.1, wordDuration)));

  const actionHint =
    obsType === 'block'
      ? powerState === 'small'
        ? 'Gõ đập gạch ăn Nấm lớn!'
        : 'Gõ đập gạch lấy Súng lửa!'
      : obsType === 'pipe'
        ? 'Gõ nhảy qua Ống cống!'
        : obsType === 'koopa'
          ? powerState === 'fire'
            ? 'Gõ bắn hạ Rùa!'
            : 'Gõ nhảy đạp Rùa!'
          : isUnlimited
            ? '🏁 Gõ xong từ cuối để nhảy lên Cột Cờ!'
            : '🏁 Nhanh hơn tí nữa để nhảy lên Cột Cờ!';

  return (
    <motion.div
      animate={{ x: isWrongFlash || hurtFlash ? [0, -8, 8, -5, 5, 0] : 0 }}
      transition={{ duration: 0.38, ease: 'easeInOut' }}
      className="flex w-full max-w-4xl flex-col gap-2.5"
    >
      {/* Màn hình 2.5D: Nền 2D minh họa tươi sáng + Nhân vật/Vật phẩm 3D WebGL nổi phía trên */}
      <section
        className={`relative w-full overflow-hidden rounded-3xl border-2 shadow-soft ${
          hurtFlash ? 'border-[#EF4444]' : isWrongFlash ? 'border-[#F59E0B]' : 'border-[#38BDF8]'
        }`}
        style={{
          background: 'linear-gradient(180deg, #38BDF8 0%, #93C5FD 55%, #E0F2FE 82%, #22C55E 82%)',
        }}
      >
        {/* Nền 2D Parallax minh họa sắc nét */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* Mặt trời vàng ấm */}
          <div className="absolute right-10 top-5 h-14 w-14 rounded-full bg-[#FDE047] shadow-[0_0_28px_rgba(253,224,71,0.9)]" />

          {/* Mây 2D trôi nhẹ */}
          <motion.div
            animate={{ x: [0, -30, 0] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-12 top-8 flex items-end opacity-95"
          >
            <span className="h-7 w-10 rounded-full bg-white" />
            <span className="-ml-4 h-10 w-12 rounded-full bg-white" />
            <span className="-ml-4 h-7 w-10 rounded-full bg-white" />
          </motion.div>

          <motion.div
            animate={{ x: [0, 28, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-36 top-11 flex items-end opacity-85"
          >
            <span className="h-6 w-9 rounded-full bg-white" />
            <span className="-ml-3 h-8 w-10 rounded-full bg-white" />
            <span className="-ml-3 h-6 w-9 rounded-full bg-white" />
          </motion.div>

          {/* Đồi cỏ 2D mềm mại */}
          <div className="absolute bottom-10 -left-10 h-28 w-72 rounded-t-full bg-[#86EFAC]/85" />
          <div className="absolute bottom-10 left-48 h-24 w-80 rounded-t-full bg-[#4ADE80]/75" />
          <div className="absolute bottom-10 -right-8 h-32 w-80 rounded-t-full bg-[#86EFAC]/90" />

          {/* Mặt đất cỏ 2D + Gạch nâu */}
          <div className="absolute inset-x-0 bottom-0 h-11 border-t-4 border-[#16A34A] bg-[#22C55E]">
            <div
              className="mt-2.5 h-full w-full"
              style={{
                backgroundColor: '#B45309',
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(255,255,255,0.16) 0 2px, transparent 2px 38px)',
              }}
            />
          </div>
        </div>

        {/* Lớp 3D WebGL trong suốt phía trên */}
        <div ref={mountRef} className="relative z-10 h-[220px] w-full sm:h-[246px]" />

        <AnimatePresence>
          {hurtFlash && (
            <motion.div
              initial={{ opacity: 0.55 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.42 }}
              className="pointer-events-none absolute inset-0 z-25 bg-[#EF4444]/35"
            />
          )}
        </AnimatePresence>

        {/* Top HUD Overlay */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 pt-3 sm:px-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 font-display text-xs font-extrabold text-[#166534] shadow-sm sm:text-sm">
              🍄 {itemIndex + 1}/{totalItems}
            </span>
            <span
              className="inline-flex items-center gap-0.5 rounded-full bg-white/95 px-2.5 py-1 text-xs shadow-sm sm:text-sm"
              aria-label={`Còn ${hearts} mạng`}
            >
              {[1, 2, 3].map((h) => (
                <span key={h} className={h <= hearts ? 'opacity-100' : 'opacity-25 grayscale'}>
                  ❤️
                </span>
              ))}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-1 font-display text-xs font-extrabold text-[#92400E] shadow-sm">
              {powerState === 'fire' ? '🔫 Lớn + Súng' : powerState === 'big' ? '🍄 Đang Lớn' : '🐥 Nhỏ'}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 font-display text-xs font-extrabold text-[#2D2640] shadow-sm">
            {runnerCfg.emoji} {runnerCfg.name} • {difficultyMode.emoji} {difficultyMode.label}
          </span>
        </div>

        {/* Pre-game Character + Difficulty Selection Overlay */}
        <AnimatePresence>
          {phase === 'ready' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#1E293B]/65 px-4 backdrop-blur-sm"
            >
              <div className="w-full max-w-2xl rounded-3xl border-2 border-[#EFE3D0] bg-[#FFF9F0] p-4 text-center shadow-xl sm:p-5">
                <h3 className="font-display text-lg font-black text-[#2D2640] sm:text-xl">
                  Chọn nhân vật & Độ khó để bắt đầu!
                </h3>

                <div className="mt-2.5 flex items-center justify-center gap-2">
                  {RUNNERS.map((r, idx) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRunnerIdx(idx)}
                      className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-1.5 font-display text-sm font-extrabold transition ${
                        idx === runnerIdx
                          ? 'border-[#C43E1E] bg-[#FEF3C7] text-[#92400E] shadow-sm scale-105'
                          : 'border-[#EFE3D0] bg-white text-[#5C5470] hover:bg-[#FFF9F0]'
                      }`}
                    >
                      <span className="text-xl">{r.emoji}</span>
                      <span>{r.name}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {DIFFICULTY_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => handleStartWithDifficulty(mode)}
                      className="flex flex-col items-center rounded-2xl border-2 border-[#EFE3D0] bg-white px-2 py-2 transition hover:border-[#C43E1E] hover:bg-[#FEF3C7] active:scale-95"
                    >
                      <span className="text-2xl">{mode.emoji}</span>
                      <span className="mt-0.5 font-display text-base font-black text-[#2D2640]">
                        {mode.label}
                      </span>
                      <span className="font-body text-[11px] font-bold text-[#5C5470]">
                        {mode.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Game Over Overlay */}
        <AnimatePresence>
          {phase === 'gameover' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#1E293B]/75 px-4 backdrop-blur-sm"
            >
              <div className="w-full max-w-sm rounded-3xl border-2 border-[#F59E0B] bg-[#FFF9F0] p-5 text-center shadow-xl">
                <div className="text-4xl">💔</div>
                <h3 className="mt-1 font-display text-2xl font-black text-[#2D2640]">
                  Hết tim mất rồi!
                </h3>
                <p className="mt-1 font-body text-sm font-bold text-[#5C5470]">
                  {runnerCfg.name} cổ vũ bé thử lại vòng mới nhé!
                </p>
                <button
                  type="button"
                  onClick={handleRestartFromGameOver}
                  className="mt-4 inline-flex items-center justify-center rounded-2xl bg-[#C43E1E] px-6 py-2.5 font-display text-base font-extrabold text-white shadow-sm transition hover:brightness-110"
                >
                  🔄 Chơi lại từ đầu
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Progress Bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-1.5 z-20 flex justify-center px-6">
          <div className="flex w-full max-w-md items-center gap-2 rounded-full bg-[#78350F]/85 px-3 py-0.5">
            <span className="text-xs">{runnerCfg.emoji}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/25">
              <motion.div
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.3 }}
                className="h-full rounded-full bg-[#FDE047]"
              />
            </div>
            <span className="text-xs">🏰</span>
          </div>
        </div>
      </section>

      {/* Khu vực hiển thị Từ Mục Tiêu + Thanh Đếm Ngược (CĂN GIỮA) */}
      <div
        className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-5 py-2.5 text-center shadow-sm transition-colors ${
          isWrongFlash || hurtFlash ? 'border-[#F59E0B] bg-[#FEF3C7]' : 'border-[#EFE3D0] bg-white'
        }`}
      >
        <div className="flex items-center justify-center gap-3">
          <span className="text-3xl sm:text-4xl" role="img" aria-label={item?.label}>
            {item?.emoji}
          </span>
          <span className="font-display text-3xl font-black leading-none text-[#2D2640] sm:text-4xl">
            {item?.word}
          </span>
          {typedPreview && (
            <span className="font-display text-xl font-black text-[#0B7A69]">
              → {typedPreview}
            </span>
          )}
        </div>

        {isUnlimited ? (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3.5 py-1 font-display text-xs font-extrabold text-[#0B7A69]">
            <span>♾️ Không giới hạn thời gian</span>
          </div>
        ) : (
          <div className="flex w-full max-w-md items-center justify-center gap-2.5">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#EFE3D0]">
              <div
                style={{ width: `${phase === 'playing' ? timeRatio * 100 : 100}%` }}
                className={`h-full rounded-full transition-all duration-100 ${
                  timeRatio > 0.5 ? 'bg-[#22C55E]' : timeRatio > 0.25 ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'
                }`}
              />
            </div>
            <span className="font-display text-sm font-extrabold text-[#2D2640] tabular-nums">
              {timeLeft.toFixed(1)}s
            </span>
          </div>
        )}

        <span className="font-body text-xs font-bold text-[#5C5470]">
          {statusNotice || (mascotMood === 'encourage' ? 'Thử lại nhé!' : actionHint)}
        </span>
      </div>
    </motion.div>
  );
}
