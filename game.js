import * as THREE from 'three';

// Cena, Câmera e Renderizador
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050709);
scene.fog = new THREE.FogExp2(0x050709, 0.045);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 160);
camera.position.set(0, 1.7, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// Iluminação ambiente fria + Lanterna do jogador
const ambientLight = new THREE.AmbientLight(0x18202c, 0.35);
scene.add(ambientLight);

const flashlight = new THREE.SpotLight(0xfff1cc, 4.0, 22, Math.PI / 5, 0.45, 1.1);
scene.add(flashlight);
scene.add(flashlight.target);

// --- ZONAS DO MAPA CONECTADO ---
// Mapa total: 90x90 (-45 a +45)
// 1. Casa (Salas e Corredores): X [-10, 10], Z [-10, 10]
// 2. Varanda e Quintal: X [-26, 26], Z [-26, 26]
// 3. Bosque e Cerca: borda externa até [-45, 45]

const groundGeo = new THREE.PlaneGeometry(92, 92);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x161d16, roughness: 0.95 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// Piso de madeira da casa (gera mais ruído ao correr)
const houseFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({ color: 0x332116, roughness: 0.8 })
);
houseFloor.rotation.x = -Math.PI / 2;
houseFloor.position.y = 0.02;
scene.add(houseFloor);

// Faixa de varanda / caminho ao redor da casa
const yardPath = new THREE.Mesh(
  new THREE.RingGeometry(10.2, 16.5, 4),
  new THREE.MeshStandardMaterial({ color: 0x2b2927, roughness: 0.9 })
);
yardPath.rotation.x = -Math.PI / 2;
yardPath.rotation.z = Math.PI / 4;
yardPath.position.y = 0.015;
scene.add(yardPath);

// --- PAREDES E ABERTURAS (CASA + SAÍDAS PARA VARANDA/QUINTAL) ---
const colliders = [];
const wallMat = new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.85 });

function addBoxCollider(x, y, z, w, h, d, mat = wallMat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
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

// Parede Norte da casa (abertura para os fundos)
addBoxCollider(-5.5, H / 2, -10, 9, H, T);
addBoxCollider(6.5, H / 2, -10, 7, H, T);

// Parede Sul da casa (abertura para a varanda frontal)
addBoxCollider(-6.5, H / 2, 10, 7, H, T);
addBoxCollider(6.5, H / 2, 10, 7, H, T);

// Parede Oeste da casa (abertura para o quintal esquerdo)
addBoxCollider(-10, H / 2, -5.5, T, H, 9);
addBoxCollider(-10, H / 2, 6.5, T, H, 7);

// Parede Leste da casa (abertura para o quintal direito)
addBoxCollider(10, H / 2, -6.5, T, H, 7);
addBoxCollider(10, H / 2, 5.5, T, H, 9);

// Divisórias internas (Salas e Corredores)
addBoxCollider(-3, H / 2, -2, T, H, 8);
addBoxCollider(3, H / 2, 2, T, H, 8);
addBoxCollider(0, H / 2, -4, 6, H, T);

// --- PONTOS DE REFERÊNCIA VISUAIS (MUROS, POSTES, LUZES FRACAS E ÁRVORES) ---
const fenceMat = new THREE.MeshStandardMaterial({ color: 0x1d1c1b, roughness: 0.9 });
const postMat = new THREE.MeshStandardMaterial({ color: 0x3a3532, roughness: 0.7 });
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x241811, roughness: 0.95 });
const foliageMat = new THREE.MeshStandardMaterial({ color: 0x0f1d14, roughness: 0.9 });

function createLandmarkPost(x, z, lightColor = 0xffb36b, intensity = 1.6) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.2, 8), postMat);
  pole.position.set(x, 2.1, z);
  scene.add(pole);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    new THREE.MeshBasicMaterial({ color: lightColor })
  );
  bulb.position.set(x, 4.25, z);
  scene.add(bulb);

  const weakLight = new THREE.PointLight(lightColor, intensity, 14, 1.6);
  weakLight.position.set(x, 4.0, z);
  scene.add(weakLight);
}

// Luzes fracas de referência na varanda e no quintal
createLandmarkPost(0, 13.5, 0xffaa55, 2.0);
createLandmarkPost(-16, 0, 0x88aaff, 1.4);
createLandmarkPost(16, 0, 0xffaa55, 1.4);
createLandmarkPost(0, -18, 0x88aaff, 1.4);

// Cerca externa do mapa
const B = 42;
addBoxCollider(0, 1.2, -B, B * 2, 2.4, 0.6, fenceMat);
addBoxCollider(0, 1.2, B, B * 2, 2.4, 0.6, fenceMat);
addBoxCollider(-B, 1.2, 0, 0.6, 2.4, B * 2, fenceMat);
addBoxCollider(B, 1.2, 0, 0.6, 2.4, B * 2, fenceMat);

// Muros de cobertura no quintal
addBoxCollider(-18, 1.1, 14, 7, 2.2, 0.6, fenceMat);
addBoxCollider(18, 1.1, -14, 7, 2.2, 0.6, fenceMat);

// Árvores do bosque na borda externa
function createTree(x, z, scale = 1) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25 * scale, 0.38 * scale, 3.6 * scale, 7),
    trunkMat
  );
  trunk.position.set(x, 1.8 * scale, z);
  scene.add(trunk);

  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(2.0 * scale, 5.2 * scale, 7),
    foliageMat
  );
  crown.position.set(x, 5.2 * scale, z);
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

// --- CHAVES E PORTÃO DE FUGA NA BORDA ---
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

// --- TEXTURA PROCEDURAL DA MÁSCARA ---
function createMaskTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c8c2b6';
  ctx.fillRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 50, 128, 128, 140);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(35,28,22,0.55)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#7a1919';
  ctx.beginPath();
  ctx.moveTo(128, 36);
  ctx.lineTo(108, 68);
  ctx.lineTo(148, 68);
  ctx.closePath();
  ctx.fill();

  ctx.fillRect(58, 132, 32, 12);
  ctx.fillRect(166, 132, 32, 12);

  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.ellipse(92, 106, 20, 14, -0.1, 0, Math.PI * 2);
  ctx.ellipse(164, 106, 20, 14, 0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1b1a18';
  const holes = [
    [116, 82], [140, 82],
    [104, 158], [128, 158], [152, 158],
    [98, 178], [120, 178], [136, 178], [158, 178],
    [112, 198], [144, 198]
  ];
  holes.forEach(([hx, hy]) => {
    ctx.beginPath();
    ctx.arc(hx, hy, 4.2, 0, Math.PI * 2);
    ctx.fill();
  });

  return new THREE.CanvasTexture(canvas);
}

// --- PERSEGUIDOR PESADO (VISUAL DETALHADO) ---
const stalkerGroup = new THREE.Group();

const coatMat = new THREE.MeshStandardMaterial({ color: 0x161a18, roughness: 0.9 });
const shirtMat = new THREE.MeshStandardMaterial({ color: 0x242624, roughness: 0.85 });
const pantsMat = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.9 });
const skinMat = new THREE.MeshStandardMaterial({ color: 0x4a453f, roughness: 0.8 });
const maskMat = new THREE.MeshStandardMaterial({
  map: createMaskTexture(),
  roughness: 0.45,
  metalness: 0.05
});

const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.34), pantsMat);
leftLeg.position.set(-0.22, 0.52, 0);
stalkerGroup.add(leftLeg);

const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.34), pantsMat);
rightLeg.position.set(0.22, 0.52, 0);
stalkerGroup.add(rightLeg);

const torso = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.1, 0.48), coatMat);
torso.position.set(0, 1.55, 0);
stalkerGroup.add(torso);

const innerShirt = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.02, 0.5), shirtMat);
innerShirt.position.set(0, 1.54, 0.01);
stalkerGroup.add(innerShirt);

const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.98, 0.3), coatMat);
leftArm.position.set(-0.62, 1.52, 0);
stalkerGroup.add(leftArm);

const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.98, 0.3), coatMat);
rightArm.position.set(0.62, 1.52, 0);
stalkerGroup.add(rightArm);

const headGroup = new THREE.Group();
headGroup.position.set(0, 2.34, 0);

const skull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.46), skinMat);
headGroup.add(skull);

const maskPlate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.54, 0.08), maskMat);
maskPlate.position.set(0, -0.01, 0.23);
headGroup.add(maskPlate);

headGroup.rotation.z = 0.08;
stalkerGroup.add(headGroup);

stalkerGroup.position.set(22, 0, -22);
scene.add(stalkerGroup);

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
      camera.position.x - stalkerGroup.position.x,
      camera.position.z - stalkerGroup.position.z
    );

    if (noise > 45 || distToPlayer < 16) {
      lastKnownTarget.set(camera.position.x, 0, camera.position.z);
    }

    const toTargetX = lastKnownTarget.x - stalkerGroup.position.x;
    const toTargetZ = lastKnownTarget.z - stalkerGroup.position.z;
    const targetDist = Math.hypot(toTargetX, toTargetZ);

    if (targetDist > 0.4) {
      const stalkerSpeed = noise > 60 ? 3.5 : 2.35;
      const stepX = (toTargetX / targetDist) * stalkerSpeed * delta;
      const stepZ = (toTargetZ / targetDist) * stalkerSpeed * delta;

      stalkerGroup.position.x += stepX;
      stalkerGroup.position.z += stepZ;
      resolveCollision(stalkerGroup.position, 0.65);

      const walkCycle = clock.elapsedTime * (stalkerSpeed * 2.4);
      const swing = Math.sin(walkCycle) * 0.42;

      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.6;
      rightArm.rotation.x = swing * 0.6;

      stalkerGroup.position.y = Math.abs(Math.sin(walkCycle)) * 0.07;
      stalkerGroup.rotation.z = Math.cos(walkCycle) * 0.035;
      stalkerGroup.rotation.y = Math.atan2(toTargetX, toTargetZ);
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