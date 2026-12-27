import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const MODEL_URL = './spider_robot.glb';
const STRIDE = 0.86;
const STEP_HEIGHT = 0.24;
const CYCLE_DURATION = 1.28;
const STANCE_FRACTION = 0.62;

const canvas = document.querySelector('#scene');
const statusEl = document.querySelector('#status');
const pauseButton = document.querySelector('#pause');
const resetButton = document.querySelector('#reset-view');
const speedInput = document.querySelector('#speed');
const speedValue = document.querySelector('#speed-value');
const rangeWrap = document.querySelector('#range-wrap');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.98;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d1b29);
scene.fog = new THREE.FogExp2(0x0d1b29, 0.017);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.05, 140);
const initialCameraPosition = new THREE.Vector3(5.4, 3.2, -7.25);
const initialTarget = new THREE.Vector3(0, 0.96, 0.12);
camera.position.copy(initialCameraPosition);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.copy(initialTarget);
controls.minDistance = 3.8;
controls.maxDistance = 16;
controls.maxPolarAngle = Math.PI * 0.47;
controls.minPolarAngle = Math.PI * 0.16;
controls.update();

scene.add(new THREE.HemisphereLight(0xbdd9ee, 0x14283a, 1.65));

const keyLight = new THREE.DirectionalLight(0xd4e3f4, 2.65);
keyLight.position.set(5.2, 7.6, -4.2);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -8;
keyLight.shadow.camera.right = 8;
keyLight.shadow.camera.top = 8;
keyLight.shadow.camera.bottom = -8;
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 32;
keyLight.shadow.bias = -0.0002;
scene.add(keyLight);
scene.add(keyLight.target);

const cyanLight = new THREE.PointLight(0x43d9f4, 6.5, 18, 2.0);
cyanLight.position.set(-4.2, 3.2, 4.5);
scene.add(cyanLight);

const mintLight = new THREE.PointLight(0x58dcb9, 4.2, 15, 2.0);
mintLight.position.set(3.8, 2.3, 3.0);
scene.add(mintLight);

const violetLight = new THREE.PointLight(0x7886df, 3.8, 16, 2.0);
violetLight.position.set(1.4, 4.5, -3.0);
scene.add(violetLight);

const frontFill = new THREE.PointLight(0xa9c8df, 2.4, 20, 2.0);
frontFill.position.set(0, 3.4, -5.2);
scene.add(frontFill);

let robot = null;
let bodyRoot = null;
let bodyBasePosition = null;
let legs = [];
let contactGlows = [];
let plasmaField = null;
let microSparks = null;
let impactParticles = null;
let impactPositions = null;
let impactLives = null;
let impactSizes = null;
let impactMixes = null;
let impactVelocities = [];
let impactCursor = 0;
let frontSign = 1;
let elapsed = 0;
let paused = false;
let speedMultiplier = Number(speedInput.value);

const clock = new THREE.Clock();
const glowTexture = createGlowTexture();

const temp = {
  jointPosition: new THREE.Vector3(),
  effectorPosition: new THREE.Vector3(),
  toEffector: new THREE.Vector3(),
  toTarget: new THREE.Vector3(),
  jointWorldQuaternion: new THREE.Quaternion(),
  parentWorldQuaternion: new THREE.Quaternion(),
  parentWorldInverse: new THREE.Quaternion(),
  worldCorrection: new THREE.Quaternion(),
  desiredWorldQuaternion: new THREE.Quaternion(),
  desiredLocalQuaternion: new THREE.Quaternion(),
  baseInverse: new THREE.Quaternion(),
  localDelta: new THREE.Quaternion(),
  clampedDelta: new THREE.Quaternion(),
  targetLocal: new THREE.Vector3(),
  targetWorld: new THREE.Vector3()
};

const legDefinitions = [
  { label: 'front right', names: ['Bone_020', 'Bone_019', 'Bone_018', 'Bone_017', 'Bone_016'], phaseOffset: 0 },
  { label: 'front left', names: ['Bone_025', 'Bone_024', 'Bone_023', 'Bone_022', 'Bone_021'], phaseOffset: 0.5 },
  { label: 'rear right', names: ['Bone_030', 'Bone_029', 'Bone_028', 'Bone_027', 'Bone_026'], phaseOffset: 0.5 },
  { label: 'rear left', names: ['Bone_035', 'Bone_034', 'Bone_033', 'Bone_032', 'Bone_031'], phaseOffset: 0 }
];

function smoothstep(value) {
  const x = THREE.MathUtils.clamp(value, 0, 1);
  return x * x * (3 - 2 * x);
}

function createGlowTexture() {
  const size = 256;
  const textureCanvas = document.createElement('canvas');
  textureCanvas.width = size;
  textureCanvas.height = size;
  const context = textureCanvas.getContext('2d');
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(142,238,248,0.92)');
  gradient.addColorStop(0.10, 'rgba(80,238,255,1)');
  gradient.addColorStop(0.30, 'rgba(77,255,208,0.56)');
  gradient.addColorStop(0.58, 'rgba(123,130,255,0.20)');
  gradient.addColorStop(1, 'rgba(123,130,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createEnvironment() {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshPhysicalMaterial({
      color: 0x132433,
      roughness: 0.72,
      metalness: 0.26,
      clearcoat: 0.34,
      clearcoatRoughness: 0.52,
      reflectivity: 0.38
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const horizon = new THREE.Mesh(
    new THREE.SphereGeometry(70, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uTop: { value: new THREE.Color(0x183a55) },
        uBottom: { value: new THREE.Color(0x0a1723) },
        uCyan: { value: new THREE.Color(0x3fe5ff) },
        uViolet: { value: new THREE.Color(0x777fff) }
      },
      vertexShader: `
        varying vec3 vPosition;
        void main() {
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vPosition;
        uniform float uTime;
        uniform vec3 uTop;
        uniform vec3 uBottom;
        uniform vec3 uCyan;
        uniform vec3 uViolet;

        void main() {
          vec3 n = normalize(vPosition);
          float h = smoothstep(-0.45, 0.8, n.y);
          vec3 color = mix(uBottom, uTop, h);

          float waveA = sin(n.x * 10.0 + n.z * 7.0 + uTime * 0.12 + sin(n.z * 5.0 - uTime * 0.08));
          float waveB = sin(n.x * 6.0 - n.z * 11.0 - uTime * 0.09);
          float aurora = pow(max(0.0, waveA * 0.55 + waveB * 0.35), 5.0);
          aurora *= smoothstep(-0.15, 0.68, n.y) * smoothstep(0.92, 0.10, abs(n.y - 0.34));

          vec3 auroraColor = mix(uViolet, uCyan, 0.5 + 0.5 * sin(n.x * 5.0 + uTime * 0.18));
          color += auroraColor * aurora * 0.085;

          float zenith = pow(max(n.y, 0.0), 5.0);
          color += uCyan * zenith * 0.018;
          gl_FragColor = vec4(color, 1.0);
        }
      `
    })
  );
  horizon.name = 'auroraEnvironment';
  scene.add(horizon);

  createPlasmaField();
  createMicroSparks();
  createImpactParticles();
}

function createPlasmaField() {
  const count = 620;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const radii = new Float32Array(count);
  const angles = new Float32Array(count);
  const heights = new Float32Array(count);
  const speeds = new Float32Array(count);
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  const mixes = new Float32Array(count);

  for (let index = 0; index < count; index += 1) {
    positions[index * 3 + 0] = 0;
    positions[index * 3 + 1] = 0;
    positions[index * 3 + 2] = 0;
    radii[index] = 2.5 + Math.random() * 3.1;
    angles[index] = Math.random() * Math.PI * 2;
    heights[index] = 0.35 + Math.random() * 2.8;
    speeds[index] = 0.055 + Math.random() * 0.16;
    seeds[index] = Math.random() * 100;
    sizes[index] = 1.6 + Math.random() * 3.8;
    mixes[index] = Math.random();
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));
  geometry.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));
  geometry.setAttribute('aHeight', new THREE.BufferAttribute(heights, 1));
  geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aMix', new THREE.BufferAttribute(mixes, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uCyan: { value: new THREE.Color(0x3fe7ff) },
      uMint: { value: new THREE.Color(0x4dffd0) },
      uViolet: { value: new THREE.Color(0x7b82ff) }
    },
    vertexShader: `
      attribute float aRadius;
      attribute float aAngle;
      attribute float aHeight;
      attribute float aSpeed;
      attribute float aSeed;
      attribute float aSize;
      attribute float aMix;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vMix;
      varying float vPulse;

      void main() {
        float angle = aAngle + uTime * aSpeed + sin(uTime * 0.42 + aSeed) * 0.20;
        float radius = aRadius + sin(uTime * 0.86 + aSeed * 1.7) * 0.14;
        float y = aHeight + sin(angle * 2.2 + aSeed + uTime * 0.7) * 0.18;
        vec3 p = vec3(cos(angle) * radius, y, sin(angle) * radius);
        p.x += sin(y * 2.3 + uTime * 0.9 + aSeed) * 0.10;
        p.z += cos(y * 2.0 - uTime * 0.72 + aSeed) * 0.10;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = aSize * uPixelRatio * (260.0 / max(1.0, -mvPosition.z));
        vMix = aMix;
        vPulse = 0.72 + 0.28 * sin(uTime * 2.3 + aSeed);
      }
    `,
    fragmentShader: `
      uniform vec3 uCyan;
      uniform vec3 uMint;
      uniform vec3 uViolet;
      varying float vMix;
      varying float vPulse;

      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p);
        float soft = smoothstep(0.5, 0.02, d);
        float core = smoothstep(0.18, 0.0, d);
        vec3 colorA = mix(uCyan, uMint, smoothstep(0.0, 0.58, vMix));
        vec3 color = mix(colorA, uViolet, smoothstep(0.56, 1.0, vMix));
        color *= 0.32 + core * 0.58;
        float alpha = soft * (0.025 + core * 0.085) * vPulse;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(color, alpha);
      }
    `
  });

  plasmaField = new THREE.Points(geometry, material);
  plasmaField.frustumCulled = false;
  scene.add(plasmaField);
}

function createMicroSparks() {
  const count = 210;
  const positions = new Float32Array(count * 3);
  const base = [];

  for (let index = 0; index < count; index += 1) {
    const radius = 0.4 + Math.random() * 3.0;
    const angle = Math.random() * Math.PI * 2;
    const height = 0.1 + Math.random() * 3.4;
    positions[index * 3 + 0] = Math.cos(angle) * radius;
    positions[index * 3 + 1] = height;
    positions[index * 3 + 2] = Math.sin(angle) * radius;
    base.push({ radius, angle, height, seed: Math.random() * 100 });
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.userData.base = base;

  const material = new THREE.PointsMaterial({
    color: 0x62efff,
    size: 0.022,
    transparent: true,
    opacity: 0.20,
    map: glowTexture,
    alphaTest: 0.01,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });

  microSparks = new THREE.Points(geometry, material);
  scene.add(microSparks);
}

function createImpactParticles() {
  const count = 240;
  impactPositions = new Float32Array(count * 3);
  impactLives = new Float32Array(count);
  impactSizes = new Float32Array(count);
  impactMixes = new Float32Array(count);
  impactVelocities = Array.from({ length: count }, () => new THREE.Vector3());

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(impactPositions, 3));
  geometry.setAttribute('aLife', new THREE.BufferAttribute(impactLives, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(impactSizes, 1));
  geometry.setAttribute('aMix', new THREE.BufferAttribute(impactMixes, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uPixelRatio: { value: renderer.getPixelRatio() },
      uCyan: { value: new THREE.Color(0x3fe7ff) },
      uMint: { value: new THREE.Color(0x4dffd0) },
      uViolet: { value: new THREE.Color(0x7b82ff) }
    },
    vertexShader: `
      attribute float aLife;
      attribute float aSize;
      attribute float aMix;
      uniform float uPixelRatio;
      varying float vLife;
      varying float vMix;

      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = aSize * uPixelRatio * aLife * (240.0 / max(1.0, -mvPosition.z));
        vLife = aLife;
        vMix = aMix;
      }
    `,
    fragmentShader: `
      uniform vec3 uCyan;
      uniform vec3 uMint;
      uniform vec3 uViolet;
      varying float vLife;
      varying float vMix;

      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p);
        float soft = smoothstep(0.5, 0.04, d);
        float core = smoothstep(0.14, 0.0, d);
        vec3 colorA = mix(uCyan, uMint, smoothstep(0.0, 0.55, vMix));
        vec3 color = mix(colorA, uViolet, smoothstep(0.58, 1.0, vMix));
        float alpha = soft * vLife * (0.16 + core * 0.34);
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(color * (0.55 + core * 0.75), alpha);
      }
    `
  });

  impactParticles = new THREE.Points(geometry, material);
  impactParticles.frustumCulled = false;
  scene.add(impactParticles);
}

function spawnImpactBurst(position, legIndex) {
  const count = 18;

  for (let index = 0; index < count; index += 1) {
    const particleIndex = impactCursor;
    impactCursor = (impactCursor + 1) % impactLives.length;
    const offset = particleIndex * 3;
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.55 + Math.random() * 1.8;
    const upward = 0.35 + Math.random() * 1.35;

    impactPositions[offset + 0] = position.x + (Math.random() - 0.5) * 0.06;
    impactPositions[offset + 1] = 0.035 + Math.random() * 0.04;
    impactPositions[offset + 2] = position.z + (Math.random() - 0.5) * 0.06;
    impactVelocities[particleIndex].set(Math.cos(angle) * speed, upward, Math.sin(angle) * speed);
    impactLives[particleIndex] = 0.72 + Math.random() * 0.28;
    impactSizes[particleIndex] = 2.2 + Math.random() * 4.2;
    impactMixes[particleIndex] = (legIndex * 0.21 + Math.random() * 0.32) % 1;
  }

  impactParticles.geometry.attributes.position.needsUpdate = true;
  impactParticles.geometry.attributes.aLife.needsUpdate = true;
  impactParticles.geometry.attributes.aSize.needsUpdate = true;
  impactParticles.geometry.attributes.aMix.needsUpdate = true;
}

function updateImpactParticles(delta) {
  for (let index = 0; index < impactLives.length; index += 1) {
    if (impactLives[index] <= 0) continue;
    const offset = index * 3;
    const velocity = impactVelocities[index];
    impactPositions[offset + 0] += velocity.x * delta;
    impactPositions[offset + 1] += velocity.y * delta;
    impactPositions[offset + 2] += velocity.z * delta;
    velocity.y -= 3.8 * delta;
    velocity.multiplyScalar(Math.pow(0.26, delta));
    impactLives[index] = Math.max(0, impactLives[index] - delta * 1.45);
  }

  impactParticles.geometry.attributes.position.needsUpdate = true;
  impactParticles.geometry.attributes.aLife.needsUpdate = true;
}

function createContactGlows() {
  const colors = [0x4dffd0, 0x3fe7ff, 0x7b82ff, 0x4dffd0];

  contactGlows = legs.map((leg, index) => {
    const material = new THREE.MeshBasicMaterial({
      map: glowTexture,
      color: colors[index],
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.48), material);
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.018;
    scene.add(glow);

    const light = new THREE.PointLight(colors[index], 0, 1.8, 2.0);
    scene.add(light);
    return { glow, light };
  });
}

function findBones(root) {
  const result = new Map();
  root.traverse((object) => {
    if (object.isBone) result.set(object.name, object);
  });
  return result;
}

function configureLegs(bones) {
  return legDefinitions.map((definition) => {
    const chain = definition.names.map((name) => bones.get(name));
    const missing = definition.names.filter((name, index) => !chain[index]);
    if (missing.length) throw new Error(`Missing ${definition.label} bones: ${missing.join(', ')}`);

    const baseQuaternions = chain.map((bone) => bone.quaternion.clone());
    const effector = chain[chain.length - 1];
    const footWorld = effector.getWorldPosition(new THREE.Vector3());
    const footLocal = robot.worldToLocal(footWorld.clone());

    return {
      ...definition,
      chain,
      baseQuaternions,
      footLocal,
      side: Math.sign(footLocal.x) || 1,
      maxAngles: [0.7, 0.95, 1.0, 0.8],
      phase: definition.phaseOffset,
      contact: 0,
      touchdown: 0,
      justTouched: false
    };
  });
}

function restoreLegPose(leg) {
  for (let index = 0; index < leg.chain.length; index += 1) {
    leg.chain[index].quaternion.copy(leg.baseQuaternions[index]);
  }
}

function clampJointToRest(joint, baseQuaternion, desiredLocalQuaternion, maxAngle) {
  temp.baseInverse.copy(baseQuaternion).invert();
  temp.localDelta.copy(temp.baseInverse).multiply(desiredLocalQuaternion).normalize();

  if (temp.localDelta.w < 0) {
    temp.localDelta.set(-temp.localDelta.x, -temp.localDelta.y, -temp.localDelta.z, -temp.localDelta.w);
  }

  const angle = 2 * Math.acos(THREE.MathUtils.clamp(temp.localDelta.w, -1, 1));
  if (angle > maxAngle && angle > 0.00001) {
    temp.clampedDelta.identity().slerp(temp.localDelta, maxAngle / angle);
    joint.quaternion.copy(baseQuaternion).multiply(temp.clampedDelta).normalize();
  } else {
    joint.quaternion.copy(desiredLocalQuaternion).normalize();
  }
}

function solveLegIK(leg, targetWorld, iterations = 8) {
  const effector = leg.chain[leg.chain.length - 1];

  for (let iteration = 0; iteration < iterations; iteration += 1) {
    for (let jointIndex = leg.chain.length - 2; jointIndex >= 0; jointIndex -= 1) {
      const joint = leg.chain[jointIndex];
      joint.getWorldPosition(temp.jointPosition);
      effector.getWorldPosition(temp.effectorPosition);
      temp.toEffector.subVectors(temp.effectorPosition, temp.jointPosition);
      temp.toTarget.subVectors(targetWorld, temp.jointPosition);

      if (temp.toEffector.lengthSq() < 1e-8 || temp.toTarget.lengthSq() < 1e-8) continue;
      temp.toEffector.normalize();
      temp.toTarget.normalize();
      temp.worldCorrection.setFromUnitVectors(temp.toEffector, temp.toTarget);

      joint.getWorldQuaternion(temp.jointWorldQuaternion);
      temp.desiredWorldQuaternion.copy(temp.worldCorrection).multiply(temp.jointWorldQuaternion).normalize();

      if (joint.parent) {
        joint.parent.getWorldQuaternion(temp.parentWorldQuaternion);
        temp.parentWorldInverse.copy(temp.parentWorldQuaternion).invert();
        temp.desiredLocalQuaternion.copy(temp.parentWorldInverse).multiply(temp.desiredWorldQuaternion).normalize();
      } else {
        temp.desiredLocalQuaternion.copy(temp.desiredWorldQuaternion);
      }

      clampJointToRest(joint, leg.baseQuaternions[jointIndex], temp.desiredLocalQuaternion, leg.maxAngles[jointIndex]);
      joint.updateMatrixWorld(true);
    }

    effector.getWorldPosition(temp.effectorPosition);
    if (temp.effectorPosition.distanceToSquared(targetWorld) < 0.00006) break;
  }
}

function getFootTarget(leg, walkTime, startupBlend) {
  const phase = (walkTime / CYCLE_DURATION + leg.phaseOffset) % 1;
  leg.justTouched = leg.phase > phase;
  leg.phase = phase;
  if (leg.justTouched) leg.touchdown = 1;
  leg.touchdown = Math.max(0, leg.touchdown - 0.065 * speedMultiplier);

  let longitudinalOffset;
  let lift = 0;
  let lateralOffset = 0;

  if (phase < STANCE_FRACTION) {
    const stanceProgress = phase / STANCE_FRACTION;
    longitudinalOffset = STRIDE * (0.5 - stanceProgress);
    leg.contact = 0.55 + 0.45 * (1 - Math.abs(stanceProgress - 0.5) * 2);
  } else {
    const swingProgress = (phase - STANCE_FRACTION) / (1 - STANCE_FRACTION);
    const easedSwing = smoothstep(swingProgress);
    longitudinalOffset = STRIDE * (-0.5 + easedSwing);
    lift = STEP_HEIGHT * Math.sin(Math.PI * swingProgress);
    lateralOffset = leg.side * 0.05 * Math.sin(Math.PI * swingProgress);
    leg.contact = Math.max(0, 0.14 - swingProgress * 0.14);
  }

  temp.targetLocal.copy(leg.footLocal);
  temp.targetLocal.z += longitudinalOffset * startupBlend;
  temp.targetLocal.x += lateralOffset * startupBlend;
  temp.targetLocal.y += lift * startupBlend;
  robot.localToWorld(temp.targetWorld.copy(temp.targetLocal));
  return temp.targetWorld;
}

function updateContactEffects(time) {
  if (!contactGlows.length) return;

  legs.forEach((leg, index) => {
    const effector = leg.chain[leg.chain.length - 1];
    const world = effector.getWorldPosition(new THREE.Vector3());
    const effect = contactGlows[index];
    const intensity = THREE.MathUtils.clamp(leg.contact * 0.42 + leg.touchdown * 1.2, 0, 1.5);
    const flicker = 0.86 + 0.14 * Math.sin(time * 22 + index * 1.9);

    effect.glow.position.set(world.x, 0.02, world.z);
    effect.light.position.set(world.x, 0.12, world.z);
    effect.glow.scale.setScalar(0.34 + intensity * 0.42);
    effect.glow.material.opacity = intensity * 0.18 * flicker;
    effect.light.intensity = intensity * 1.35 * flicker;

    if (leg.justTouched) spawnImpactBurst(world, index);
  });
}

function updateEnvironment(time, delta) {
  const aurora = scene.getObjectByName('auroraEnvironment');
  if (aurora) aurora.material.uniforms.uTime.value = time;
  if (plasmaField) plasmaField.material.uniforms.uTime.value = time;

  if (microSparks) {
    const positions = microSparks.geometry.attributes.position.array;
    const base = microSparks.geometry.userData.base;
    for (let index = 0; index < base.length; index += 1) {
      const item = base[index];
      const angle = item.angle + time * (0.20 + 0.10 * Math.sin(item.seed));
      const radius = item.radius + Math.sin(time * 1.4 + item.seed) * 0.08;
      const offset = index * 3;
      positions[offset + 0] = Math.cos(angle) * radius;
      positions[offset + 1] = ((item.height + time * 0.34 + item.seed * 0.01) % 3.7) + 0.08;
      positions[offset + 2] = Math.sin(angle) * radius;
    }
    microSparks.geometry.attributes.position.needsUpdate = true;
    microSparks.material.opacity = 0.17 + Math.sin(time * 2.2) * 0.03;
  }

  updateImpactParticles(delta);
  cyanLight.intensity = 5.8 + Math.sin(time * 0.9) * 0.55;
  mintLight.intensity = 3.8 + Math.sin(time * 1.2 + 0.6) * 0.40;
  violetLight.intensity = 3.4 + Math.sin(time * 1.05 + 1.2) * 0.35;
}

function frameModel() {
  const box = new THREE.Box3().setFromObject(robot);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const radius = Math.max(size.x, size.y, size.z);
  controls.target.set(center.x, Math.max(0.82, center.y * 0.76), center.z + frontSign * 0.10);
  camera.position.set(center.x + radius * 1.50, center.y + radius * 0.95, center.z - radius * 1.75);
  controls.update();
}

function resetView() {
  if (!robot) {
    camera.position.copy(initialCameraPosition);
    controls.target.copy(initialTarget);
  } else {
    frameModel();
  }
  controls.update();
}

function enhanceRobotMaterial(material) {
  if ('roughness' in material) material.roughness = Math.max(0.26, material.roughness ?? 0.35);
  if ('metalness' in material) material.metalness = Math.min(0.82, Math.max(0.58, material.metalness ?? 0.7));
  if ('envMapIntensity' in material) material.envMapIntensity = 0.72;
  if ('emissive' in material) material.emissive = new THREE.Color(0x020607);
  if ('emissiveIntensity' in material) material.emissiveIntensity = 0.06;
  material.needsUpdate = true;
}

function updateWalk(delta) {
  elapsed += delta;
  const startupBlend = smoothstep(Math.min(elapsed / 1.2, 1));
  const gaitAngle = (elapsed / CYCLE_DURATION) * Math.PI * 2;

  if (bodyRoot && bodyBasePosition) {
    bodyRoot.position.copy(bodyBasePosition);
    bodyRoot.position.y += (0.040 + Math.sin(gaitAngle * 2) * 0.018) * startupBlend;
    bodyRoot.position.x += Math.sin(gaitAngle) * 0.022 * startupBlend;
    bodyRoot.position.z += Math.cos(gaitAngle) * 0.010 * startupBlend;
  }

  for (const leg of legs) restoreLegPose(leg);
  robot.updateMatrixWorld(true);

  for (const leg of legs) {
    const target = getFootTarget(leg, elapsed, startupBlend).clone();
    solveLegIK(leg, target);
  }

  robot.updateMatrixWorld(true);
  keyLight.target.position.set(0, 0.25, frontSign * 0.7);
  keyLight.target.updateMatrixWorld();
}

function setupRobot(gltf) {
  robot = gltf.scene;
  scene.add(robot);

  robot.traverse((object) => {
    if (!object.isMesh && !object.isSkinnedMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach(enhanceRobotMaterial);
  });

  robot.updateMatrixWorld(true);
  const initialBox = new THREE.Box3().setFromObject(robot);
  const initialCenter = initialBox.getCenter(new THREE.Vector3());
  robot.position.y -= initialBox.min.y;
  robot.position.x -= initialCenter.x;
  robot.position.z -= initialCenter.z;
  robot.rotation.y = Math.PI;
  robot.updateMatrixWorld(true);

  const bones = findBones(robot);
  bodyRoot = bones.get('Bone_000') ?? null;
  bodyBasePosition = bodyRoot ? bodyRoot.position.clone() : null;
  legs = configureLegs(bones);
  createContactGlows();

  const frontAverage = (legs[0].footLocal.z + legs[1].footLocal.z) * 0.5;
  const rearAverage = (legs[2].footLocal.z + legs[3].footLocal.z) * 0.5;
  frontSign = Math.sign(frontAverage - rearAverage) || 1;

  frameModel();
  statusEl.textContent = 'Ready';
}

function updateSlider() {
  speedMultiplier = Number(speedInput.value);
  speedValue.textContent = `${speedMultiplier.toFixed(1)}×`;
  const min = Number(speedInput.min);
  const max = Number(speedInput.max);
  const percentage = ((speedMultiplier - min) / (max - min)) * 100;
  rangeWrap.style.setProperty('--fill', `${percentage}%`);
}

createEnvironment();
updateSlider();

new GLTFLoader().load(
  MODEL_URL,
  setupRobot,
  (event) => {
    if (event.total > 0) statusEl.textContent = `Loading ${Math.round((event.loaded / event.total) * 100)}%`;
  },
  (error) => {
    console.error(error);
    statusEl.textContent = 'Model failed to load';
  }
);

pauseButton.addEventListener('click', () => {
  paused = !paused;
  pauseButton.setAttribute('aria-pressed', String(paused));
  pauseButton.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
  pauseButton.title = paused ? 'Resume' : 'Pause';
  pauseButton.innerHTML = paused
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7Z"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>';
});

resetButton.addEventListener('click', resetView);
speedInput.addEventListener('input', updateSlider);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  if (plasmaField) plasmaField.material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
  if (impactParticles) impactParticles.material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
});

renderer.setAnimationLoop(() => {
  const frameDelta = Math.min(clock.getDelta(), 1 / 30);
  const scaledDelta = frameDelta * speedMultiplier;
  if (robot && !paused) updateWalk(scaledDelta);
  updateEnvironment(clock.elapsedTime, frameDelta);
  updateContactEffects(clock.elapsedTime);
  controls.update();
  renderer.render(scene, camera);
});
