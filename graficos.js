import * as THREE from 'three';

export function createWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2d1c12';
  ctx.fillRect(0, 0, 512, 512);

  const plankCount = 8;
  const plankWidth = 512 / plankCount;

  for (let i = 0; i < plankCount; i++) {
    const x = i * plankWidth;
    const shade = 28 + (i % 3) * 6;
    ctx.fillStyle = `rgb(${shade + 18}, ${shade + 4}, ${shade - 4})`;
    ctx.fillRect(x + 2, 0, plankWidth - 4, 512);

    ctx.strokeStyle = 'rgba(12, 7, 4, 0.35)';
    ctx.lineWidth = 2;
    for (let j = 0; j < 18; j++) {
      const vx = x + Math.random() * plankWidth;
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.bezierCurveTo(vx + 6, 170, vx - 6, 340, vx, 512);
      ctx.stroke();
    }

    ctx.fillStyle = '#0e0805';
    ctx.fillRect(x, 0, 3, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

export function createWallTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#292320';
  ctx.fillRect(0, 0, 512, 512);

  // Listras verticais sutis de papel de parede antigo
  for (let x = 0; x < 512; x += 32) {
    ctx.fillStyle = 'rgba(18, 14, 12, 0.22)';
    ctx.fillRect(x, 0, 10, 512);
  }

  // Manchas de umidade e desgaste
  for (let i = 0; i < 450; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 4 + Math.random() * 24;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(15, 12, 10, 0.16)' : 'rgba(65, 58, 52, 0.08)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const grad = ctx.createLinearGradient(0, 360, 0, 512);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(8,6,5,0.7)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 360, 512, 152);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

export function createGroundTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#131b13';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.35 ? 'rgba(26, 38, 22, 0.45)' : 'rgba(28, 22, 16, 0.45)';
    ctx.fillRect(x, y, 3, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  return tex;
}

export function createMaskTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#cfc9bd';
  ctx.fillRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 45, 128, 128, 140);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(25,20,16,0.65)');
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

  ctx.fillStyle = '#070709';
  ctx.beginPath();
  ctx.ellipse(92, 106, 20, 14, -0.1, 0, Math.PI * 2);
  ctx.ellipse(164, 106, 20, 14, 0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#181715';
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

export function setupAtmosphere(scene, renderer) {
  scene.background = new THREE.Color(0x05070a);
  scene.fog = new THREE.FogExp2(0x05070a, 0.038);

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const ambientLight = new THREE.AmbientLight(0x1b2434, 0.42);
  scene.add(ambientLight);

  const moonLight = new THREE.DirectionalLight(0x6b8cff, 0.45);
  moonLight.position.set(-30, 45, -25);
  scene.add(moonLight);

  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(4.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xd0deff, fog: false })
  );
  moonMesh.position.set(-55, 65, -55);
  scene.add(moonMesh);

  const flashlight = new THREE.SpotLight(0xfff1cc, 4.5, 26, Math.PI / 5, 0.45, 1.05);
  flashlight.castShadow = true;
  flashlight.shadow.mapSize.width = 1024;
  flashlight.shadow.mapSize.height = 1024;
  scene.add(flashlight);
  scene.add(flashlight.target);

  // Partículas sutis no ar (poeira / vagalumes)
  const particleCount = 350;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 84;
    positions[i * 3 + 1] = 0.4 + Math.random() * 4.5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 84;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xaaccff,
    size: 0.08,
    transparent: true,
    opacity: 0.45
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  return { flashlight, particles };
}

// --- CHAVE 3D REALISTA (ARGOLA, HASTE, COLARINHO E DENTES) ---
export function createKeyModel(x, y, z) {
  const keyGroup = new THREE.Group();

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf0c243,
    emissive: 0x4a3200,
    metalness: 0.85,
    roughness: 0.25
  });

  // Argola superior da chave
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.026, 10, 20), goldMat);
  bow.position.set(0, 0.22, 0);
  keyGroup.add(bow);

  // Detalhe interno da argola
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 8, 16), goldMat);
  innerRing.position.set(0, 0.22, 0);
  keyGroup.add(innerRing);

  // Haste principal
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 10), goldMat);
  shaft.position.set(0, -0.02, 0);
  keyGroup.add(shaft);

  // Colarinho decorativo perto da argola
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 10), goldMat);
  collar.position.set(0, 0.1, 0);
  keyGroup.add(collar);

  // Dentes da chave na ponta inferior
  const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.022), goldMat);
  tooth1.position.set(0.045, -0.15, 0);
  keyGroup.add(tooth1);

  const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.03, 0.022), goldMat);
  tooth2.position.set(0.032, -0.09, 0);
  keyGroup.add(tooth2);

  // Brilho dourado suave para localizar a chave no escuro
  const glow = new THREE.PointLight(0xffcf54, 0.9, 3.2);
  glow.position.set(0, 0, 0);
  keyGroup.add(glow);

  keyGroup.position.set(x, y, z);
  return keyGroup;
}

// --- MÓVEIS E DECORAÇÃO DA CASA ---
export function populateHouseDetails(scene, addBoxCollider) {
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x22140c, roughness: 0.75 });
  const rugMat = new THREE.MeshStandardMaterial({ color: 0x4a1616, roughness: 0.95 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3b2a18, roughness: 0.6 });
  const canvasArtMat = new THREE.MeshStandardMaterial({ color: 0x16181d, roughness: 0.9 });

  // Teto da casa e vigas estruturais
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ color: 0x1a120d, roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 3.8;
  scene.add(ceiling);

  for (let z = -8; z <= 8; z += 4) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(20, 0.22, 0.28), darkWood);
    beam.position.set(0, 3.68, z);
    scene.add(beam);
  }

  // Tapete central no corredor/sala
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 6.5), rugMat);
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.025, 2.5);
  scene.add(rug);

  // Mesas antigas (com colisão para o jogador desviar)
  function createTable(x, z) {
    const top = addBoxCollider(x, 0.85, z, 1.8, 0.12, 1.1, darkWood);
    void top;
    const legOffsets = [
      [-0.75, -0.42], [0.75, -0.42],
      [-0.75, 0.42], [0.75, 0.42]
    ];
    legOffsets.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.12), darkWood);
      leg.position.set(x + lx, 0.425, z + lz);
      leg.castShadow = true;
      scene.add(leg);
    });
  }

  createTable(-6.5, -6.5);
  createTable(6.5, 6.5);

  // Quadros nas paredes internas
  function createPainting(x, y, z, rotY) {
    const group = new THREE.Group();
    const border = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.6, 0.08), frameMat);
    const art = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.38, 0.09), canvasArtMat);
    group.add(border, art);
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    scene.add(group);
  }

  createPainting(-9.7, 2.1, -2.5, Math.PI / 2);
  createPainting(9.7, 2.1, 2.5, -Math.PI / 2);
  createPainting(0, 2.1, -3.7, 0);
}

// --- DETALHES EXTERNOS (PEDRAS E PORTÃO DE FERRO COM GRADES) ---
export function populateOutdoorDetails(scene, colliders) {
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x323538, roughness: 0.92 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1b1d21, metalness: 0.7, roughness: 0.45 });

  // Pedras espalhadas no quintal e bosque
  const rockSpots = [
    [-14, 11, 0.7], [15, 13, 0.9], [-21, -9, 0.8],
    [24, -19, 1.1], [-29, 17, 1.0], [18, 25, 0.85]
  ];
  rockSpots.forEach(([rx, rz, scale]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65 * scale, 0), rockMat);
    rock.position.set(rx, 0.35 * scale, rz);
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);

    colliders.push({
      minX: rx - 0.55 * scale,
      maxX: rx + 0.55 * scale,
      minZ: rz - 0.55 * scale,
      maxZ: rz + 0.55 * scale
    });
  });

  // Portão de ferro detalhado ao norte
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -41.4);

  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.4, 0.6), rockMat);
  leftPillar.position.set(-1.9, 1.7, 0);
  gateGroup.add(leftPillar);

  const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.4, 0.6), rockMat);
  rightPillar.position.set(1.9, 1.7, 0);
  gateGroup.add(rightPillar);

  const topBar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.14), ironMat);
  topBar.position.set(0, 2.8, 0);
  gateGroup.add(topBar);

  const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.14), ironMat);
  bottomBar.position.set(0, 0.35, 0);
  gateGroup.add(bottomBar);

  for (let bx = -1.5; bx <= 1.5; bx += 0.3) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.9, 8), ironMat);
    bar.position.set(bx, 1.55, 0);
    gateGroup.add(bar);
  }

  const gateLight = new THREE.PointLight(0xff5544, 1.8, 10);
  gateLight.position.set(0, 3.1, 0.6);
  gateGroup.add(gateLight);

  scene.add(gateGroup);
  return gateGroup;
}

export function createStalker() {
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
  leftLeg.castShadow = true;
  stalkerGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.34), pantsMat);
  rightLeg.position.set(0.22, 0.52, 0);
  rightLeg.castShadow = true;
  stalkerGroup.add(rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.1, 0.48), coatMat);
  torso.position.set(0, 1.55, 0);
  torso.castShadow = true;
  stalkerGroup.add(torso);

  const innerShirt = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.02, 0.5), shirtMat);
  innerShirt.position.set(0, 1.54, 0.01);
  stalkerGroup.add(innerShirt);

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.98, 0.3), coatMat);
  leftArm.position.set(-0.62, 1.52, 0);
  leftArm.castShadow = true;
  stalkerGroup.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.98, 0.3), coatMat);
  rightArm.position.set(0.62, 1.52, 0);
  rightArm.castShadow = true;
  stalkerGroup.add(rightArm);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.34, 0);

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.46), skinMat);
  skull.castShadow = true;
  headGroup.add(skull);

  const maskPlate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.54, 0.08), maskMat);
  maskPlate.position.set(0, -0.01, 0.23);
  headGroup.add(maskPlate);

  headGroup.rotation.z = 0.08;
  stalkerGroup.add(headGroup);

  stalkerGroup.position.set(22, 0, -22);
  return { group: stalkerGroup, leftLeg, rightLeg, leftArm, rightArm };
}