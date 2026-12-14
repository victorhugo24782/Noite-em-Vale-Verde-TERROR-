import * as THREE from 'three';
import {
  createWoodTexture,
  createWallTexture,
  createGroundTexture,
  setupAtmosphere,
  createStalker
} from './graficos.js';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 180);
camera.position.set(0, 1.7, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const { flashlight } = setupAtmosphere(scene, renderer, camera);

// --- ZONAS DO MAPA CONECTADO ---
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

// --- PAREDES E ABERTURAS ---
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
    minX: x - w / 2,
    maxX: x + w / 2,
    minZ: z - d / 2,
    maxZ: z + d / 2
  });
  return mesh;
}

const H = 3.8;
const T = 0.5;

addBoxCollider(-5.5, H / 2, -10, 9, H, T);
addBoxCollider(6.5, H / 2, -10, 7, H, T);
addBoxCollider(-6.5, H / 2, 10, 7, H, T);
addBoxCollider(6.5, H / 2, 10, 7, H, T);
addBoxCollider(-10, H / 2, -5.5, T, H, 9);
addBoxCollider(-10, H / 2, 6.5, T, H, 7);
addBoxCollider(10, H / 2, -6.5, T, H, 7);
addBoxCollider(10, H / 2, 5.5, T, H, 9);

addBoxCollider(-3, H / 2, -2, T, H, 8);
addBoxCollider(3, H / 2, 2, T, H, 8);
addBoxCollider(0, H / 2, -4, 6, H, T);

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

// --- CHAVES E PORTÃO DE FUGA ---
const keys = [];
const keySpots = [
  [-6.5, 1.1, -6.5],
  [6.5, 1.1, 6.5],
  [-24, 1.1, 22]
];

keySpots.forEach(([x, y, z]) => {
  const key = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.3),
    new THREE.MeshStandardMaterial({ color: 0xe0b84c, emissive: 0x3a2800 })
  );
  key.position.set(x, y, z);
  scene.add(key);
  keys.push(key);
});

const exitGate = new THREE.Mesh(
  new THREE.BoxGeometry(3.2, 3.0, 0.5),
  new THREE.MeshStandardMaterial({ color: 0x6b1d16, emissive: 0x220505 })
);
exitGate.position.set(0, 1.5, -41.4);
scene.add(exitGate);

const stalker = createStalker();
scene.add(stalker.group);

// --- ESTADO E CONTROLES ---
let isPlaying = false;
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
  if (isInsideHouse(pos)) return 'Casa: Salas e Corredores';
  if (Math.abs(pos.x) < 26 && Math.abs(pos.z) < 26) return 'Varanda e Quintal';
  return 'Bosque e Cerca';
}

function resolveCollision(pos, radius = 0.55) {
  for (const box of colliders) {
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

startBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  isPlaying = true;
  document.body.requestPointerLock();
  showMessage('Explore a casa, a varanda, o quintal e o bosque. Ache as 3 chaves e vá ao portão norte.');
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
});

document.addEventListener('keyup', (e) => {
  moveKeys[e.code] = false;
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);

  if (isPlaying) {
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    const inHouse = isInsideHouse(camera.position);
    const isRunning = moveKeys['ShiftLeft'] || moveKeys['ShiftRight'];
    const speed = isRunning ? 6.4 : 3.2;

    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

    let moving = false;
    if (moveKeys['KeyW']) { camera.position.addScaledVector(forward, speed * delta); moving = true; }
    if (moveKeys['KeyS']) { camera.position.addScaledVector(forward, -speed * delta); moving = true; }
    if (moveKeys['KeyA']) { camera.position.addScaledVector(right, -speed * delta); moving = true; }
    if (moveKeys['KeyD']) { camera.position.addScaledVector(right, speed * delta); moving = true; }

    resolveCollision(camera.position, 0.55);

    if (moving && isRunning) {
      const gain = inHouse ? 55 : 28;
      noise = Math.min(100, noise + gain * delta);
      showMessage(inHouse ? 'Passos altos na madeira ecoaram pela casa!' : 'Você correu pela área externa e chamou atenção.');
    } else {
      noise = Math.max(0, noise - 22 * delta);
    }

    noiseLevelEl.textContent = `${noise > 60 ? 'ALTO!' : noise > 25 ? 'Médio' : 'Baixo'} · ${getZoneName(camera.position)}`;

    if (flashlightOn) {
      battery = Math.max(0, battery - 1.1 * delta);
      if (battery === 0) {
        flashlightOn = false;
        flashlight.visible = false;
        showMessage('A bateria acabou no escuro!');
      }
    } else {
      noise = Math.min(100, noise + 16 * delta);
    }
    batteryLevelEl.textContent = `${Math.ceil(battery)}%`;

    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    flashlight.position.copy(camera.position);
    flashlight.target.position.copy(camera.position).add(dir);

    keys.forEach((key) => {
      if (!key.visible) return;
      key.rotation.y += 2.2 * delta;
      if (camera.position.distanceTo(key.position) < 1.6) {
        key.visible = false;
        collectedKeys++;
        keysCountEl.textContent = `${collectedKeys}/3`;
        showMessage(`Chave ${collectedKeys}/3 recuperada!`);
      }
    });

    const distToPlayer = Math.hypot(
      camera.position.x - stalker.group.position.x,
      camera.position.z - stalker.group.position.z
    );

    if (noise > 45 || distToPlayer < 16) {
      lastKnownTarget.set(camera.position.x, 0, camera.position.z);
    }

    const toTargetX = lastKnownTarget.x - stalker.group.position.x;
    const toTargetZ = lastKnownTarget.z - stalker.group.position.z;
    const targetDist = Math.hypot(toTargetX, toTargetZ);

    if (targetDist > 0.4) {
      const stalkerSpeed = noise > 60 ? 3.5 : 2.35;
      const stepX = (toTargetX / targetDist) * stalkerSpeed * delta;
      const stepZ = (toTargetZ / targetDist) * stalkerSpeed * delta;

      stalker.group.position.x += stepX;
      stalker.group.position.z += stepZ;
      resolveCollision(stalker.group.position, 0.65);

      const walkCycle = clock.elapsedTime * (stalkerSpeed * 2.4);
      const swing = Math.sin(walkCycle) * 0.42;

      stalker.leftLeg.rotation.x = swing;
      stalker.rightLeg.rotation.x = -swing;
      stalker.leftArm.rotation.x = -swing * 0.6;
      stalker.rightArm.rotation.x = swing * 0.6;

      stalker.group.position.y = Math.abs(Math.sin(walkCycle)) * 0.07;
      stalker.group.rotation.z = Math.cos(walkCycle) * 0.035;
      stalker.group.rotation.y = Math.atan2(toTargetX, toTargetZ);
    }

    if (distToPlayer < 10 && stalkerCooldown <= 0) {
      showMessage('Passos pesados se aproximam...');
      stalkerCooldown = 3.0;
    }
    if (stalkerCooldown > 0) stalkerCooldown -= delta;

    if (distToPlayer < 1.25) {
      isPlaying = false;
      document.exitPointerLock();
      alert('Ele alcançou você. Fim de jogo!');
      location.reload();
    }

    if (collectedKeys === 3 && camera.position.distanceTo(exitGate.position) < 2.6) {
      isPlaying = false;
      document.exitPointerLock();
      alert('Você atravessou o portão e escapou da propriedade!');
      location.reload();
    }
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();