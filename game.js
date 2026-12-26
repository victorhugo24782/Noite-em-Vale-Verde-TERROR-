import * as THREE from 'three';
import {
  createWoodTexture,
  createWallTexture,
  createGroundTexture,
  setupAtmosphere,
  createKeyModel,
  populateHouseDetails,
  populateOutdoorDetails,
  createStalker,
  createDoor
} from './graficos.js';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 180);
camera.position.set(0, 1.7, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const { flashlight, jumpscareLight, particles } = setupAtmosphere(scene, renderer);

// --- CHÃO E ZONAS DO MAPA ---
const groundTex = createGroundTexture();
const groundMat = new THREE.MeshStandardMaterial({
  map: groundTex,
  bumpMap: groundTex,
  bumpScale: 0.05,
  roughness: 0.95
});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(92, 92), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const woodTex = createWoodTexture();
const houseFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({
    map: woodTex,
    bumpMap: woodTex,
    bumpScale: 0.03,
    roughness: 0.65
  })
);
houseFloor.rotation.x = -Math.PI / 2;
houseFloor.position.y = 0.02;
houseFloor.receiveShadow = true;
scene.add(houseFloor);

const yardPath = new THREE.Mesh(
  new THREE.RingGeometry(10.2, 16.5, 4),
  new THREE.MeshStandardMaterial({ color: 0x2b2927, roughness: 0.9 })
);
yardPath.rotation.x = -Math.PI / 2;
yardPath.rotation.z = Math.PI / 4;
yardPath.position.y = 0.015;
yardPath.receiveShadow = true;
scene.add(yardPath);

// --- PAREDES EXTERNAS E DIVISÓRIAS ---
const colliders = [];
const wallTex = createWallTexture();
const wallMat = new THREE.MeshStandardMaterial({
  map: wallTex,
  bumpMap: wallTex,
  bumpScale: 0.04,
  roughness: 0.85
});

function addBoxCollider(x, y, z, w, h, d, mat = wallMat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  colliders.push({
    active: true,
    minX: x - w / 2,
    maxX: x + w / 2,
    minZ: z - d / 2,
    maxZ: z + d / 2
  });
  return mesh;
}

const H = 3.8;
const T = 0.5;

// Paredes externas da casa
addBoxCollider(-5.5, H / 2, -10, 9, H, T);
addBoxCollider(6.5, H / 2, -10, 7, H, T);
addBoxCollider(-6.5, H / 2, 10, 7, H, T);
addBoxCollider(6.5, H / 2, 10, 7, H, T);
addBoxCollider(-10, H / 2, -5.5, T, H, 9);
addBoxCollider(-10, H / 2, 6.5, T, H, 7);
addBoxCollider(10, H / 2, -6.5, T, H, 7);
addBoxCollider(10, H / 2, 5.5, T, H, 9);

// Parede horizontal central (com 2 passagens)
addBoxCollider(-6.5, H / 2, 0, 5, H, T);
addBoxCollider(0, H / 2, 0, 3.2, H, T);
addBoxCollider(6.5, H / 2, 0, 5, H, T);

// Paredes verticais internas
addBoxCollider(-3.2, H / 2, -6.8, T, H, 4.4);
addBoxCollider(-3.2, H / 2, 6.8, T, H, 4.4);
addBoxCollider(3.2, H / 2, -6.8, T, H, 4.4);
addBoxCollider(3.2, H / 2, 6.8, T, H, 4.4);

// Portas instaladas nas passagens para fechar os buracos
const doors = [
  createDoor(scene, colliders, -1.0, -10, 3.0, true),
  createDoor(scene, colliders, -3.0, 10, 3.0, true),
  createDoor(scene, colliders, -10, -1.0, 3.0, false),
  createDoor(scene, colliders, 10, -3.0, 3.0, false),
  createDoor(scene, colliders, -4.0, 0, 2.4, true),
  createDoor(scene, colliders, 1.6, 0, 2.4, true)
];

populateHouseDetails(scene, addBoxCollider);

// --- PONTOS DE REFERÊNCIA VISUAIS ---
const fenceMat = new THREE.MeshStandardMaterial({ color: 0x1d1c1b, roughness: 0.9 });
const postMat = new THREE.MeshStandardMaterial({ color: 0x3a3532, roughness: 0.7 });
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x241811, roughness: 0.95 });
const foliageMat = new THREE.MeshStandardMaterial({ color: 0x0f1d14, roughness: 0.9 });

function createLandmarkPost(x, z, lightColor = 0xffb36b, intensity = 1.8) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.2, 8), postMat);
  pole.position.set(x, 2.1, z);
  pole.castShadow = true;
  scene.add(pole);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    new THREE.MeshBasicMaterial({ color: lightColor })
  );
  bulb.position.set(x, 4.25, z);
  scene.add(bulb);

  const weakLight = new THREE.PointLight(lightColor, intensity, 15, 1.6);
  weakLight.position.set(x, 4.0, z);
  scene.add(weakLight);
}

createLandmarkPost(0, 13.5, 0xffaa55, 2.2);
createLandmarkPost(-16, 0, 0x88aaff, 1.5);
createLandmarkPost(16, 0, 0xffaa55, 1.5);
createLandmarkPost(0, -18, 0x88aaff, 1.5);

const B = 42;
addBoxCollider(0, 1.2, -B, B * 2, 2.4, 0.6, fenceMat);
addBoxCollider(0, 1.2, B, B * 2, 2.4, 0.6, fenceMat);
addBoxCollider(-B, 1.2, 0, 0.6, 2.4, B * 2, fenceMat);
addBoxCollider(B, 1.2, 0, 0.6, 2.4, B * 2, fenceMat);

addBoxCollider(-18, 1.1, 14, 7, 2.2, 0.6, fenceMat);
addBoxCollider(18, 1.1, -14, 7, 2.2, 0.6, fenceMat);

function createTree(x, z, scale = 1) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25 * scale, 0.38 * scale, 3.6 * scale, 7),
    trunkMat
  );
  trunk.position.set(x, 1.8 * scale, z);
  trunk.castShadow = true;
  scene.add(trunk);

  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(2.0 * scale, 5.2 * scale, 7),
    foliageMat
  );
  crown.position.set(x, 5.2 * scale, z);
  crown.castShadow = true;
  scene.add(crown);

  colliders.push({
    active: true,
    minX: x - 0.5 * scale,
    maxX: x + 0.5 * scale,
    minZ: z - 0.5 * scale,
    maxZ: z + 0.5 * scale
  });
}

const treeCoords = [
  [-28, -28, 1.1], [-20, -33, 0.95], [-10, -35, 1.2], [12, -34, 1.0], [25, -29, 1.15],
  [-34, -15, 1.05], [-35, 12, 1.2], [-31, 28, 1.0], [-14, 34, 1.1], [15, 33, 0.95],
  [29, 27, 1.2], [35, 10, 1.05], [34, -14, 1.1], [22, 18, 0.9], [-22, -18, 0.95]
];
treeCoords.forEach(([x, z, s]) => createTree(x, z, s));

const exitGate = populateOutdoorDetails(scene, colliders);

// --- CHAVES 3D ---
const keys = [];
const keySpots = [
  [-6.5, 1.15, -6.5],
  [5.2, 1.15, 5.2],
  [-24, 1.05, 22]
];

keySpots.forEach(([x, y, z]) => {
  const keyObj = createKeyModel(x, y, z);
  scene.add(keyObj);
  keys.push(keyObj);
});

const stalker = createStalker();
scene.add(stalker.group);

// --- ESTADO E CONTROLES ---
let isPlaying = false;
let isJumpscareActive = false;
let jumpscareTimer = 0;
let collectedKeys = 0;
let battery = 100;
let flashlightOn = true;
let noise = 0;
let yaw = 0;
let pitch = 0;
let lastKnownTarget = new THREE.Vector3(0, 0, 0);
let stalkerCooldown = 0;
const moveKeys = {};

const overlay = document.getElementById('overlay');
const hud = document.getElementById('hud');
const startBtn = document.getElementById('start-btn');
const keysCountEl = document.getElementById('keys-count');
const noiseLevelEl = document.getElementById('noise-level');
const batteryLevelEl = document.getElementById('battery-level');
const messageBox = document.getElementById('message-box');

function showMessage(text) {
  messageBox.textContent = text;
}

function isInsideHouse(pos) {
  return Math.abs(pos.x) < 10 && Math.abs(pos.z) < 10;
}

function getZoneName(pos) {
  if (isInsideHouse(pos)) {
    if (pos.x < -3.2 && pos.z < 0) return 'Sala de Estar';
    if (pos.x > 3.2 && pos.z < 0) return 'Escritório';
    if (pos.x > 3.2 && pos.z >= 0) return 'Sala de Jantar';
    if (pos.x < -3.2 && pos.z >= 0) return 'Cozinha';
    return 'Corredor Central';
  }
  if (Math.abs(pos.x) < 26 && Math.abs(pos.z) < 26) return 'Varanda e Quintal';
  return 'Bosque e Cerca';
}

function resolveCollision(pos, radius = 0.55) {
  for (const box of colliders) {
    if (box.active === false) continue;
    const closestX = Math.max(box.minX, Math.min(pos.x, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
    const dx = pos.x - closestX;
    const dz = pos.z - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq) || 0.001;
      const overlap = radius - dist;
      pos.x += (dx / dist) * overlap;
      pos.z += (dz / dist) * overlap;
    }
  }
  pos.x = Math.max(-B + 1, Math.min(B - 1, pos.x));
  pos.z = Math.max(-B + 1, Math.min(B - 1, pos.z));
}

function triggerJumpscare() {
  if (isJumpscareActive) return;
  isPlaying = false;
  isJumpscareActive = true;
  jumpscareTimer = 0.95;

  const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
  stalker.group.position.set(
    camera.position.x + forward.x * 1.15,
    0,
    camera.position.z + forward.z * 1.15
  );
  stalker.group.rotation.y = Math.atan2(-forward.x, -forward.z);
  stalker.headGroup.rotation.x = -0.15;

  jumpscareLight.position.set(
    camera.position.x + forward.x * 0.75,
    camera.position.y + 0.15,
    camera.position.z + forward.z * 0.75
  );
  jumpscareLight.intensity = 9.0;
  flashlight.visible = true;
  flashlight.intensity = 7.0;
  showMessage('ELE ESTÁ BEM NA SUA FRENTE!');
}

startBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  isPlaying = true;
  document.body.requestPointerLock();
  showMessage('WASD andar · Shift correr · F lanterna · E abrir/fechar portas.');
});

document.addEventListener('mousemove', (e) => {
  if (!isPlaying || document.pointerLockElement !== document.body) return;
  yaw -= e.movementX * 0.0022;
  pitch = Math.max(-1.2, Math.min(1.2, pitch - e.movementY * 0.0022));
});

document.addEventListener('keydown', (e) => {
  moveKeys[e.code] = true;
  if (e.code === 'KeyF' && battery > 0) {
    flashlightOn = !flashlightOn;
    flashlight.visible = flashlightOn;
  }
  if (e.code === 'KeyE' && isPlaying) {
    const nearDoor = doors.find((d) => camera.position.distanceTo(d.center) < 2.6);
    if (nearDoor) {
      nearDoor.toggle();
      showMessage(nearDoor.isOpen ? 'Porta aberta.' : 'Porta fechada.');
    }
  }
});

document.addEventListener('keyup', (e) => {
  moveKeys[e.code] = false;
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);

  particles.rotation.y += 0.02 * delta;

  if (isJumpscareActive) {
    jumpscareTimer -= delta;
    const shakeX = (Math.random() - 0.5) * 0.18;
    const shakeY = (Math.random() - 0.5) * 0.18;
    camera.position.x += shakeX;
    camera.position.y = 1.7 + shakeY;
    camera.lookAt(stalker.group.position.x, 1.85, stalker.group.position.z);