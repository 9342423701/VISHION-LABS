import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface Vishion3DSceneProps {
  accentMode: 'red' | 'blue' | 'balanced';
  fxEnabled?: boolean;
}

interface UmbrellaRig {
  config: {
    id: string;
    basePos: THREE.Vector3;
    standHeight: number;
    aimTarget: THREE.Vector3;
    beamHex: number;
    accentHex: number;
    flickerSeed: number;
    castShadow: boolean;
  };
  rigGroup: THREE.Group;
  headPivot: THREE.Group;
  bulbMat: THREE.MeshStandardMaterial;
  innerReflectorMat: THREE.MeshStandardMaterial;
  rimEdgeMat: THREE.MeshStandardMaterial;
  rayMat: THREE.ShaderMaterial;
  spotLight: THREE.SpotLight;
  floorGlowMat: THREE.MeshBasicMaterial;
}

interface BrandCharItem {
  mesh: THREE.Object3D;
  isLens: boolean;
  baseX: number;
  baseY: number;
  baseZ: number;
  index: number;
}

interface MarkerItem {
  mesh: THREE.Group;
  mat: THREE.MeshStandardMaterial;
  speed: number;
}

// Pre-allocated math helpers so the frame loop causes zero GC pressure
const _targetLook = new THREE.Vector3();
const _vStart = new THREE.Vector3();
const _vEnd = new THREE.Vector3();
const _vVec = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function createHolographicHexReflectorTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 12, 256, 256, 260);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, '#e2e8f0');
    grad.addColorStop(0.82, '#cbd5e1');
    grad.addColorStop(1, '#64748b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 512; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let y = 0; y <= 512; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    for (let x = 4; x < 512; x += 16) {
      for (let y = 4; y < 512; y += 16) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.lineWidth = 1.4;
    [75, 150, 225].forEach((rad) => {
      ctx.beginPath();
      ctx.arc(256, 256, rad, 0, Math.PI * 2);
      ctx.stroke();
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  return tex;
}

function createCyberFloorTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#05070b';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 1800; i++) {
      const gx = (i * 97) % 512;
      const gy = (i * 53) % 512;
      const alpha = ((i % 7) + 1) * 0.005;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect(gx, gy, 2, 2);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i <= 512; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    for (let x = 128; x <= 384; x += 128) {
      for (let y = 128; y <= 384; y += 128) {
        ctx.strokeStyle =
          (x + y) % 256 === 0 ? 'rgba(0, 240, 255, 0.25)' : 'rgba(255, 0, 60, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - 5, y);
        ctx.lineTo(x + 5, y);
        ctx.moveTo(x, y - 5);
        ctx.lineTo(x, y + 5);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  return tex;
}

function createRadialGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 124);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.42)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFuturisticUmbrellaRig(
  scene: THREE.Scene,
  config: UmbrellaRig['config'],
  reflectorTex: THREE.CanvasTexture,
  glowTex: THREE.CanvasTexture,
  allowShadows: boolean,
): UmbrellaRig {
  const rigGroup = new THREE.Group();
  rigGroup.position.copy(config.basePos);

  const anodizedBlackMat = new THREE.MeshStandardMaterial({
    color: 0x0c0f14,
    roughness: 0.34,
    metalness: 0.82,
  });
  const stainlessChromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.96,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x050608,
    roughness: 0.85,
    metalness: 0.1,
  });
  const statusLedMat = new THREE.MeshStandardMaterial({
    color: config.accentHex,
    emissive: config.accentHex,
    emissiveIntensity: 1.1,
    roughness: 0.2,
    metalness: 0.5,
  });

  const lowerCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.085, 0.14, 18),
    anodizedBlackMat,
  );
  lowerCollar.position.y = 0.26;
  rigGroup.add(lowerCollar);

  const upperCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.09, 18),
    anodizedBlackMat,
  );
  upperCollar.position.y = 0.68;
  rigGroup.add(upperCollar);

  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + 0.52;
    const legPivot = new THREE.Group();
    legPivot.rotation.y = ang;

    const legTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.96, 10),
      anodizedBlackMat,
    );
    legTube.position.set(0.38, 0.34, 0);
    legTube.rotation.z = 0.86;
    legPivot.add(legTube);

    const spreader = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.54, 8),
      stainlessChromeMat,
    );
    spreader.position.set(0.28, 0.24, 0);
    spreader.rotation.z = -1.45;
    legPivot.add(spreader);

    const rubberFoot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.044, 0.06, 10),
      rubberMat,
    );
    rubberFoot.position.set(0.74, 0.03, 0);
    legPivot.add(rubberFoot);

    rigGroup.add(legPivot);
  }

  const sandbagGroup = new THREE.Group();
  sandbagGroup.position.set(0.24, 0.26, 0.14);
  sandbagGroup.rotation.y = 0.5;
  const pouchGeo = new THREE.BoxGeometry(0.26, 0.11, 0.18);
  const pouch1 = new THREE.Mesh(pouchGeo, rubberMat);
  pouch1.position.set(0, -0.02, 0.08);
  pouch1.rotation.x = 0.35;
  const pouch2 = new THREE.Mesh(pouchGeo, rubberMat);
  pouch2.position.set(0, -0.02, -0.08);
  pouch2.rotation.x = -0.35;
  sandbagGroup.add(pouch1, pouch2);
  rigGroup.add(sandbagGroup);

  const stage1Height = config.standHeight * 0.48;
  const lowerRiser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.048, stage1Height, 16),
    anodizedBlackMat,
  );
  lowerRiser.position.y = 0.25 + stage1Height * 0.5;
  lowerRiser.castShadow = allowShadows;
  rigGroup.add(lowerRiser);

  const upperRiser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.036, config.standHeight * 0.54, 16),
    stainlessChromeMat,
  );
  upperRiser.position.y = config.standHeight * 0.73;
  rigGroup.add(upperRiser);

  const cablePoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const angle = t * Math.PI * 2 * 7;
    const r = 0.068;
    cablePoints.push(
      new THREE.Vector3(
        Math.cos(angle) * r,
        0.35 + t * (config.standHeight - 0.45),
        Math.sin(angle) * r,
      ),
    );
  }
  const cableMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePoints), 48, 0.008, 6, false),
    rubberMat,
  );
  rigGroup.add(cableMesh);

  [0.44, 0.72, 0.94].forEach((ratio, idx) => {
    const collarGroup = new THREE.Group();
    collarGroup.position.y = config.standHeight * ratio;
    const clampBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056 - idx * 0.006, 0.056 - idx * 0.006, 0.08, 14),
      anodizedBlackMat,
    );
    const knobStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.06, 8),
      stainlessChromeMat,
    );
    knobStem.rotation.z = Math.PI / 2;
    knobStem.position.x = 0.065;
    const knobWing = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.075, 0.024), anodizedBlackMat);
    knobWing.position.x = 0.095;
    const ledRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.058 - idx * 0.006, 0.006, 8, 18),
      statusLedMat,
    );
    ledRing.rotation.x = Math.PI / 2;
    collarGroup.add(clampBody, knobStem, knobWing, ledRing);
    rigGroup.add(collarGroup);
  });

  const headPivot = new THREE.Group();
  headPivot.position.y = config.standHeight;
  rigGroup.add(headPivot);

  const mountBlock = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.16, 14),
    anodizedBlackMat,
  );
  headPivot.add(mountBlock);

  const ratchetLever = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.14, 0.035),
    anodizedBlackMat,
  );
  ratchetLever.position.set(0.075, -0.02, 0);
  ratchetLever.rotation.z = -0.35;
  headPivot.add(ratchetLever);

  const strobeBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.48, 24),
    anodizedBlackMat,
  );
  strobeBody.rotation.x = Math.PI / 2;
  strobeBody.position.set(0, 0.16, 0.06);
  strobeBody.castShadow = allowShadows;
  headPivot.add(strobeBody);

  const rearHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.085, 0.014, 10, 18, Math.PI),
    rubberMat,
  );
  rearHandle.rotation.y = Math.PI / 2;
  rearHandle.position.set(0, 0.16, -0.18);
  headPivot.add(rearHandle);

  const rearStatusRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.147, 0.009, 10, 24),
    statusLedMat,
  );
  rearStatusRing.position.set(0, 0.16, -0.08);
  headPivot.add(rearStatusRing);

  const frontEmitterRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.146, 0.014, 12, 24),
    stainlessChromeMat,
  );
  frontEmitterRing.position.set(0, 0.16, 0.29);
  headPivot.add(frontEmitterRing);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: config.beamHex,
    emissiveIntensity: 0,
    roughness: 0.08,
    metalness: 0.1,
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 16), bulbMat);
  bulb.position.set(0, 0.16, 0.32);
  headPivot.add(bulb);

  const umbGroup = new THREE.Group();
  umbGroup.position.set(0, 0.16, 0.04);
  headPivot.add(umbGroup);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 1.08, 12),
    stainlessChromeMat,
  );
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.04;
  umbGroup.add(shaft);

  const finial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.028, 0.12, 12),
    stainlessChromeMat,
  );
  finial.rotation.x = Math.PI / 2;
  finial.position.z = -0.52;
  umbGroup.add(finial);

  const numRibs = 16;
  const radius = 1.28;
  const depth = 0.52;
  const profilePoints: THREE.Vector2[] = [];
  for (let s = 0; s <= 14; s++) {
    const t = s / 14;
    const r = t * radius;
    const z = -depth * (1 - t * t);
    profilePoints.push(new THREE.Vector2(r, z));
  }

  const outerGeo = new THREE.LatheGeometry(profilePoints, numRibs);
  outerGeo.rotateX(Math.PI / 2);
  const outerMat = new THREE.MeshStandardMaterial({
    color: 0x06070a,
    roughness: 0.62,
    metalness: 0.25,
    side: THREE.BackSide,
  });
  const outerCanopy = new THREE.Mesh(outerGeo, outerMat);
  outerCanopy.position.z = -0.02;
  outerCanopy.castShadow = allowShadows;
  umbGroup.add(outerCanopy);

  const innerGeo = new THREE.LatheGeometry(profilePoints, numRibs);
  innerGeo.rotateX(Math.PI / 2);
  const innerReflectorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: reflectorTex,
    emissive: config.beamHex,
    emissiveIntensity: 0,
    roughness: 0.22,
    metalness: 0.92,
    side: THREE.FrontSide,
  });
  const innerCanopy = new THREE.Mesh(innerGeo, innerReflectorMat);
  innerCanopy.position.z = 0.005;
  umbGroup.add(innerCanopy);

  const rimPoints: THREE.Vector3[] = [];
  for (let r = 0; r < numRibs; r++) {
    const theta = (r / numRibs) * Math.PI * 2;
    rimPoints.push(new THREE.Vector3(Math.cos(theta) * radius, Math.sin(theta) * radius, 0.008));
  }
  const rimCurve = new THREE.CatmullRomCurve3(rimPoints, true, 'catmullrom', 0.02);
  const rimEdgeMat = new THREE.MeshStandardMaterial({
    color: config.accentHex,
    emissive: config.accentHex,
    emissiveIntensity: 0,
    roughness: 0.25,
  });
  const rimEdgeMesh = new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 48, 0.012, 8, true), rimEdgeMat);
  umbGroup.add(rimEdgeMesh);

  const runnerCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.08, 12),
    stainlessChromeMat,
  );
  runnerCollar.rotation.x = Math.PI / 2;
  runnerCollar.position.z = -0.2;
  umbGroup.add(runnerCollar);

  for (let r = 0; r < numRibs; r++) {
    const theta = (r / numRibs) * Math.PI * 2;
    _vEnd.set(Math.cos(theta) * radius * 0.96, Math.sin(theta) * radius * 0.96, -0.012);
    _vStart.set(0, 0, -0.2);
    _vVec.subVectors(_vEnd, _vStart);
    const ribLen = _vVec.length();

    const rib = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0042, 0.0042, ribLen, 6),
      stainlessChromeMat,
    );
    rib.position.copy(_vStart).addScaledVector(_vVec, 0.5);
    rib.quaternion.setFromUnitVectors(_upAxis, _vVec.normalize());
    umbGroup.add(rib);
  }

  // Volumetric Studio Light Beam Shader
  const rayLength = 15.0;
  const rayGeo = new THREE.CylinderGeometry(1.22, 4.65, rayLength, 32, 1, true);
  rayGeo.translate(0, -rayLength / 2, 0);
  rayGeo.rotateX(-Math.PI / 2);

  const rayMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(config.beamHex) },
      uIntensity: { value: 0.0 },
      uTime: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        vec4 mvPos = viewMatrix * worldPosition;
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vWorldPos;

      float studioHaze(vec3 p) {
        float n = sin(p.x * 1.8 + uTime * 0.7) * cos(p.y * 2.1 - uTime * 0.5) * sin(p.z * 1.6 + uTime * 0.9);
        return clamp(0.84 + 0.16 * n, 0.65, 1.1);
      }

      void main() {
        vec3 viewDir = normalize(vViewPos);
        float fresnel = pow(abs(dot(vNormalView, viewDir)), 2.25);
        float distFromSource = 1.0 - vUv.y;
        float expFalloff = exp(-distFromSource * 2.55) * smoothstep(0.0, 0.20, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
        float haze = studioHaze(vWorldPos * 0.55);
        float alpha = fresnel * expFalloff * haze * uIntensity * 0.19;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

  const rayCone = new THREE.Mesh(rayGeo, rayMat);
  rayCone.position.set(0, 0.16, 0.04);
  rayCone.renderOrder = 1;
  headPivot.add(rayCone);

  const coreRayGeo = new THREE.CylinderGeometry(0.48, 2.25, rayLength * 0.85, 24, 1, true);
  coreRayGeo.translate(0, -(rayLength * 0.85) / 2, 0);
  coreRayGeo.rotateX(-Math.PI / 2);
  const coreRayCone = new THREE.Mesh(coreRayGeo, rayMat);
  coreRayCone.position.set(0, 0.16, 0.18);
  coreRayCone.renderOrder = 1;
  headPivot.add(coreRayCone);

  const spotLight = new THREE.SpotLight(config.beamHex, 0, 34, Math.PI * 0.34, 0.65, 1.15);
  spotLight.position.set(0, 0.16, 0.25);
  spotLight.target.position.set(0, 0.16, 7.0);
  spotLight.castShadow = allowShadows && config.castShadow;
  if (spotLight.castShadow) {
    spotLight.shadow.mapSize.width = 512;
    spotLight.shadow.mapSize.height = 512;
  }
  headPivot.add(spotLight);
  headPivot.add(spotLight.target);

  const floorGlowMat = new THREE.MeshBasicMaterial({
    color: config.accentHex,
    map: glowTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), floorGlowMat);
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.set(0, 0.012, 0.4);
  rigGroup.add(floorGlow);

  scene.add(rigGroup);

  return {
    config,
    rigGroup,
    headPivot,
    bulbMat,
    innerReflectorMat,
    rimEdgeMat,
    rayMat,
    spotLight,
    floorGlowMat,
  };
}

function buildTechCharMesh(
  char: string,
  scale: number,
  depth: number,
  baseMaterials: THREE.MeshStandardMaterial[],
): THREE.Mesh {
  const shapes: THREE.Shape[] = [];
  const s = scale;

  const makePoly = (pts: [number, number][], holes: [number, number][][] = []) => {
    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0] * s, pts[0][1] * s);
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(pts[i][0] * s, pts[i][1] * s);
    }
    shape.closePath();

    holes.forEach((hPts) => {
      const hole = new THREE.Path();
      hole.moveTo(hPts[0][0] * s, hPts[0][1] * s);
      for (let j = 1; j < hPts.length; j++) {
        hole.lineTo(hPts[j][0] * s, hPts[j][1] * s);
      }
      hole.closePath();
      shape.holes.push(hole);
    });
    return shape;
  };

  switch (char) {
    case 'V':
      shapes.push(
        makePoly([
          [-0.38, 0.5],
          [-0.18, 0.5],
          [0.0, -0.18],
          [0.18, 0.5],
          [0.38, 0.5],
          [0.1, -0.5],
          [-0.1, -0.5],
        ]),
      );
      break;
    case 'I':
      shapes.push(
        makePoly([
          [-0.11, 0.5],
          [0.11, 0.5],
          [0.11, -0.5],
          [-0.11, -0.5],
        ]),
      );
      break;
    case 'S':
      shapes.push(
        makePoly([
          [0.34, 0.5],
          [-0.24, 0.5],
          [-0.36, 0.36],
          [-0.36, 0.06],
          [-0.22, -0.06],
          [0.16, -0.06],
          [0.16, -0.3],
          [-0.34, -0.3],
          [-0.34, -0.5],
          [0.24, -0.5],
          [0.36, -0.36],
          [0.36, -0.02],
          [0.22, 0.12],
          [-0.16, 0.12],
          [-0.16, 0.3],
          [0.34, 0.3],
        ]),
      );
      break;
    case 'H':
      shapes.push(
        makePoly([
          [-0.36, 0.5],
          [-0.16, 0.5],
          [-0.16, 0.1],
          [0.16, 0.1],
          [0.16, 0.5],
          [0.36, 0.5],
          [0.36, -0.5],
          [0.16, -0.5],
          [0.16, -0.1],
          [-0.16, -0.1],
          [-0.16, -0.5],
          [-0.36, -0.5],
        ]),
      );
      break;
    case 'N':
      shapes.push(
        makePoly([
          [-0.36, -0.5],
          [-0.36, 0.5],
          [-0.16, 0.5],
          [0.16, -0.14],
          [0.16, 0.5],
          [0.36, 0.5],
          [0.36, -0.5],
          [0.16, -0.5],
          [-0.16, 0.14],
          [-0.16, -0.5],
        ]),
      );
      break;
    case 'L':
      shapes.push(
        makePoly([
          [-0.32, 0.5],
          [-0.1, 0.5],
          [-0.1, -0.28],
          [0.34, -0.28],
          [0.34, -0.5],
          [-0.32, -0.5],
        ]),
      );
      break;
    case 'A':
      shapes.push(
        makePoly(
          [
            [-0.12, 0.5],
            [0.12, 0.5],
            [0.4, -0.5],
            [0.18, -0.5],
            [0.11, -0.22],
            [-0.11, -0.22],
            [-0.18, -0.5],
            [-0.4, -0.5],
          ],
          [[[0.0, 0.24], [-0.07, -0.04], [0.07, -0.04]]],
        ),
      );
      break;
    case 'B':
      shapes.push(
        makePoly(
          [
            [-0.34, 0.5],
            [0.2, 0.5],
            [0.34, 0.36],
            [0.34, 0.1],
            [0.22, 0.0],
            [0.36, -0.12],
            [0.36, -0.36],
            [0.22, -0.5],
            [-0.34, -0.5],
          ],
          [
            [[-0.14, 0.32], [0.12, 0.32], [0.12, 0.1], [-0.14, 0.1]],
            [[-0.14, -0.08], [0.14, -0.08], [0.14, -0.32], [-0.14, -0.32]],
          ],
        ),
      );
      break;
    default:
      shapes.push(
        makePoly([
          [-0.25, 0.5],
          [0.25, 0.5],
          [0.25, -0.5],
          [-0.25, -0.5],
        ]),
      );
  }

  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.024 * s,
    bevelThickness: 0.024 * s,
  });
  geo.center();

  const charMaterials = baseMaterials.map((m) => {
    const cloned = m.clone();
    cloned.transparent = true;
    cloned.opacity = 0;
    cloned.depthWrite = false;
    cloned.userData = {
      baseOpacity: 1.0,
      baseEmissive: typeof m.userData?.baseEmissive === 'number' ? m.userData.baseEmissive : 0.4,
    };
    return cloned;
  });

  return new THREE.Mesh(geo, charMaterials);
}

function createCameraLensO(radius: number): {
  lensGroup: THREE.Group;
  irisGroup: THREE.Group;
  diagnosticRing: THREE.Group;
} {
  const lensGroup = new THREE.Group();

  const registerLensMat = <T extends THREE.Material>(
    mat: T,
    baseOpacity = 1.0,
    baseEmissive = 0.0,
  ): T => {
    mat.transparent = true;
    mat.opacity = 0;
    mat.depthWrite = false;
    mat.userData = { baseOpacity, baseEmissive };
    return mat;
  };

  const bodyMat = registerLensMat(
    new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.26, metalness: 0.9 }),
    1.0,
    0.0,
  );
  const chromeRingMat = registerLensMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.96 }),
    1.0,
    0.0,
  );
  const cyanRingMat = registerLensMat(
    new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00f0ff,
      emissiveIntensity: 1.25,
      roughness: 0.2,
      metalness: 0.8,
    }),
    1.0,
    1.25,
  );
  const redRingMat = registerLensMat(
    new THREE.MeshStandardMaterial({
      color: 0xff003c,
      emissive: 0xff003c,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.8,
    }),
    1.0,
    1.4,
  );
  const glassOpticMat = registerLensMat(
    new THREE.MeshStandardMaterial({
      color: 0x041c32,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.55,
      roughness: 0.05,
      metalness: 0.96,
    }),
    0.88,
    0.55,
  );

  const mainChassis = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 1.48, radius * 1.04, 0.42),
    bodyMat,
  );
  mainChassis.position.set(0, -radius * 0.04, -0.06);
  lensGroup.add(mainChassis);

  const bodyWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(radius * 1.5, radius * 1.06, 0.43)),
    registerLensMat(new THREE.LineBasicMaterial({ color: 0x00f0ff }), 0.9, 0),
  );
  bodyWire.position.copy(mainChassis.position);
  lensGroup.add(bodyWire);

  [-radius * 0.36, radius * 0.36].forEach((rx, idx) => {
    const reelGroup = new THREE.Group();
    reelGroup.position.set(rx, radius * 0.64, -0.08);
    const reelDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.3, radius * 0.3, 0.14, 20),
      bodyMat,
    );
    reelDisc.rotation.x = Math.PI / 2;
    const reelRim = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.3, 0.018, 10, 20),
      idx === 0 ? cyanRingMat : redRingMat,
    );
    reelRim.position.z = 0.07;
    const reelHub = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.09, radius * 0.09, 0.16, 12),
      chromeRingMat,
    );
    reelHub.rotation.x = Math.PI / 2;
    reelGroup.add(reelDisc, reelRim, reelHub);
    lensGroup.add(reelGroup);
  });

  const handlePostL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.06), chromeRingMat);
  handlePostL.position.set(-radius * 0.24, radius * 0.56, 0.08);
  const handlePostR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.06), chromeRingMat);
  handlePostR.position.set(radius * 0.24, radius * 0.56, 0.08);
  const handleBar = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.62, 0.055, 0.07), cyanRingMat);
  handleBar.position.set(0, radius * 0.66, 0.08);
  lensGroup.add(handlePostL, handlePostR, handleBar);

  const sideViewfinder = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 0.22, radius * 0.34, 0.22),
    bodyMat,
  );
  sideViewfinder.position.set(-radius * 0.86, radius * 0.12, 0.02);
  const vfScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 0.15, radius * 0.24),
    cyanRingMat,
  );
  vfScreen.position.set(-radius * 0.86, radius * 0.12, 0.135);
  lensGroup.add(sideViewfinder, vfScreen);

  const recLight = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.09, 14, 14), redRingMat);
  recLight.position.set(radius * 0.54, radius * 0.32, 0.17);
  lensGroup.add(recLight);

  const outerBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.64, radius * 0.68, 0.36, 28),
    bodyMat,
  );
  outerBarrel.rotation.x = Math.PI / 2;
  outerBarrel.position.set(0, -radius * 0.04, 0.16);
  lensGroup.add(outerBarrel);

  const matteBoxGroup = new THREE.Group();
  matteBoxGroup.position.set(0, -radius * 0.04, 0.34);
  const mbWidth = radius * 1.32;
  const mbHeight = radius * 0.96;
  const mbThick = 0.045;
  const mbDepth = 0.14;
  const topHood = new THREE.Mesh(new THREE.BoxGeometry(mbWidth, mbThick, mbDepth), bodyMat);
  topHood.position.y = mbHeight * 0.5;
  const botHood = new THREE.Mesh(new THREE.BoxGeometry(mbWidth, mbThick, mbDepth), bodyMat);
  botHood.position.y = -mbHeight * 0.5;
  const leftHood = new THREE.Mesh(
    new THREE.BoxGeometry(mbThick, mbHeight + mbThick, mbDepth),
    bodyMat,
  );
  leftHood.position.x = -mbWidth * 0.5;
  const rightHood = new THREE.Mesh(
    new THREE.BoxGeometry(mbThick, mbHeight + mbThick, mbDepth),
    bodyMat,
  );
  rightHood.position.x = mbWidth * 0.5;
  const mbOutline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(mbWidth + 0.02, mbHeight + 0.02, 0.02)),
    registerLensMat(new THREE.LineBasicMaterial({ color: 0x00f0ff }), 1.0, 0),
  );
  mbOutline.position.z = mbDepth * 0.5;
  matteBoxGroup.add(topHood, botHood, leftHood, rightHood, mbOutline);
  lensGroup.add(matteBoxGroup);

  const cyanRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.54, 0.024, 12, 36), cyanRingMat);
  cyanRing.position.set(0, -radius * 0.04, 0.35);
  const redRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.44, 0.016, 12, 36), redRingMat);
  redRing.position.set(0, -radius * 0.04, 0.36);
  lensGroup.add(cyanRing, redRing);

  const diagnosticRing = new THREE.Group();
  diagnosticRing.position.set(0, -radius * 0.04, 0.37);
  for (let i = 0; i < 4; i++) {
    const arcMesh = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.49, 0.012, 8, 16, Math.PI * 0.28),
      i % 2 === 0 ? cyanRingMat : chromeRingMat,
    );
    arcMesh.rotation.z = (i * Math.PI) / 2;
    diagnosticRing.add(arcMesh);
  }
  lensGroup.add(diagnosticRing);

  const irisGroup = new THREE.Group();
  irisGroup.position.set(0, -radius * 0.04, 0.29);
  for (let b = 0; b < 8; b++) {
    const ang = (b / 8) * Math.PI * 2;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 0.3, radius * 0.12, 0.02),
      chromeRingMat,
    );
    blade.position.set(Math.cos(ang) * radius * 0.26, Math.sin(ang) * radius * 0.26, b * 0.002);
    blade.rotation.z = ang + 0.62;
    irisGroup.add(blade);
  }
  lensGroup.add(irisGroup);

  const frontGlass = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.42, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.34),
    glassOpticMat,
  );
  frontGlass.rotation.x = Math.PI / 2;
  frontGlass.position.set(0, -radius * 0.04, 0.22);
  lensGroup.add(frontGlass);

  return { lensGroup, irisGroup, diagnosticRing };
}

function applyCharacterFade(rootObj: THREE.Object3D, alpha: number, glowBoost = 0) {
  rootObj.traverse((node) => {
    if (!(node instanceof THREE.Mesh || node instanceof THREE.LineSegments) || !node.material) return;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    for (let i = 0; i < mats.length; i++) {
      const mat = mats[i] as THREE.MeshStandardMaterial | THREE.LineBasicMaterial;
      const baseOp = typeof mat.userData?.baseOpacity === 'number' ? mat.userData.baseOpacity : 1.0;
      mat.transparent = true;
      mat.opacity = clamp(baseOp * alpha, 0, 1);
      mat.depthWrite = alpha > 0.92 && baseOp > 0.92;
      if ('emissiveIntensity' in mat && typeof mat.userData?.baseEmissive === 'number') {
        mat.emissiveIntensity = (mat.userData.baseEmissive + glowBoost) * alpha;
      }
    }
  });
}

function disposeObjectTree(root: THREE.Object3D) {
  const disposedGeos = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
      disposedGeos.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if (!disposedMats.has(m)) {
          disposedMats.add(m);
          m.dispose();
        }
      });
    }
  });
}

export function Vishion3DScene({ accentMode, fxEnabled = true }: Vishion3DSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const accentModeRef = useRef(accentMode);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    accentModeRef.current = accentMode;
  }, [accentMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: false,
        antialias: !isSoftwareGl,
        preserveDrawingBuffer: isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    const initW = container.clientWidth || window.innerWidth;
    const initH = container.clientHeight || window.innerHeight;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initW, initH);
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030508);
    scene.fog = new THREE.FogExp2(0x030508, 0.016);

    const initIsNarrow = initW / Math.max(1, initH) < 1.0;
    const camera = new THREE.PerspectiveCamera(initIsNarrow ? 54 : 44, initW / initH, 0.1, 120);
    camera.position.set(0, 3.55, initIsNarrow ? 20.5 : 15.6);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const cyberFloorTex = createCyberFloorTexture(maxAnisotropy);
    const reflectorTex = createHolographicHexReflectorTexture(maxAnisotropy);
    const glowTex = createRadialGlowTexture();

    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x070a10,
      map: cyberFloorTex,
      roughness: 0.22,
      metalness: 0.78,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = !isSoftwareGl;
    scene.add(floor);

    const stageTelemetryRing = new THREE.Group();
    const outerRingGeo = new THREE.RingGeometry(3.45, 3.5, 64);
    outerRingGeo.rotateX(-Math.PI / 2);
    stageTelemetryRing.add(
      new THREE.Mesh(
        outerRingGeo,
        new THREE.MeshBasicMaterial({
          color: 0x00f0ff,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
        }),
      ),
    );
    const innerRingGeo = new THREE.RingGeometry(2.15, 2.19, 64);
    innerRingGeo.rotateX(-Math.PI / 2);
    stageTelemetryRing.add(
      new THREE.Mesh(
        innerRingGeo,
        new THREE.MeshBasicMaterial({
          color: 0xff003c,
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
        }),
      ),
    );
    stageTelemetryRing.position.set(0.0, 0.008, 3.2);
    scene.add(stageTelemetryRing);

    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 36),
      new THREE.MeshStandardMaterial({ color: 0x04060a, roughness: 0.76, metalness: 0.18 }),
    );
    backWall.position.set(0, 18, -14);
    backWall.receiveShadow = !isSoftwareGl;
    scene.add(backWall);

    const backWallRimMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0,
    });
    const backWallRimBar = new THREE.Mesh(new THREE.BoxGeometry(28, 0.04, 0.06), backWallRimMat);
    backWallRimBar.position.set(0, 5.4, -13.92);
    scene.add(backWallRimBar);

    const ambientLight = new THREE.AmbientLight(0x0c1222, 0.26);
    const rimLightBlue = new THREE.DirectionalLight(0x00f0ff, 0);
    rimLightBlue.position.set(-11, 8, -7);
    const rimLightRed = new THREE.DirectionalLight(0xff003c, 0);
    rimLightRed.position.set(11, 8, -7);
    const rightStageKeyLight = new THREE.PointLight(0xffffff, 0, 26, 1.25);
    rightStageKeyLight.position.set(0.0, 4.2, 10.2);
    scene.add(ambientLight, rimLightBlue, rimLightRed, rightStageKeyLight);

    const dustCount = isSoftwareGl ? 160 : 300;
    const dustGeo = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(dustCount * 3);
    const dustColors = new Float32Array(dustCount * 3);
    const cCyan = new THREE.Color(0x00f0ff);
    const cRed = new THREE.Color(0xff003c);
    const cWhite = new THREE.Color(0xffffff);
    for (let i = 0; i < dustCount; i++) {
      const x = (((i * 37) % 100) / 100 - 0.5) * 24;
      dustPositions[i * 3] = x;
      dustPositions[i * 3 + 1] = (((i * 53) % 100) / 100) * 8.5 + 0.35;
      dustPositions[i * 3 + 2] = (((i * 71) % 100) / 100 - 0.5) * 16;
      const pick = x < -2.0 ? cCyan : x > 2.0 ? cRed : cWhite;
      dustColors[i * 3] = pick.r;
      dustColors[i * 3 + 1] = pick.g;
      dustColors[i * 3 + 2] = pick.b;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustParticles = new THREE.Points(dustGeo, dustMat);
    scene.add(dustParticles);

    const lightConfigs: UmbrellaRig['config'][] = [
      {
        id: 'left-edge-front',
        basePos: new THREE.Vector3(-8.35, 0, 1.35),
        standHeight: 3.35,
        aimTarget: new THREE.Vector3(0.4, 2.35, -2.4),
        beamHex: 0x00f0ff,
        accentHex: 0x00f0ff,
        flickerSeed: 1.7,
        castShadow: true,
      },
      {
        id: 'left-edge-back',
        basePos: new THREE.Vector3(-7.75, 0, -2.75),
        standHeight: 4.55,
        aimTarget: new THREE.Vector3(0.8, 2.55, -3.2),
        beamHex: 0xdff9ff,
        accentHex: 0x00f0ff,
        flickerSeed: 4.3,
        castShadow: false,
      },
      {
        id: 'right-edge-front',
        basePos: new THREE.Vector3(8.35, 0, 1.35),
        standHeight: 3.35,
        aimTarget: new THREE.Vector3(-0.4, 2.35, -2.4),
        beamHex: 0xff003c,
        accentHex: 0xff003c,
        flickerSeed: 7.1,
        castShadow: true,
      },
      {
        id: 'right-edge-back',
        basePos: new THREE.Vector3(7.75, 0, -2.75),
        standHeight: 4.55,
        aimTarget: new THREE.Vector3(-0.2, 2.55, -3.2),
        beamHex: 0xffe8ec,
        accentHex: 0xff003c,
        flickerSeed: 9.8,
        castShadow: false,
      },
    ];
    const studioLights = lightConfigs.map((cfg) =>
      createFuturisticUmbrellaRig(scene, cfg, reflectorTex, glowTex, !isSoftwareGl),
    );

    // Original VISHION LABS 3D Typography Assembly (normal I + Camera O)
    const brandGroup = new THREE.Group();
    const brandCharacters: BrandCharItem[] = [];
    const techMarkers: MarkerItem[] = [];

    const frontWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.16,
      roughness: 0.2,
      metalness: 0.32,
    });
    frontWhiteMat.userData = { baseEmissive: 0.16 };

    const sideTechMat = new THREE.MeshStandardMaterial({
      color: 0x071224,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.78,
      roughness: 0.24,
      metalness: 0.82,
    });
    sideTechMat.userData = { baseEmissive: 0.78 };

    const labsRedMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xff003c,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.35,
    });
    labsRedMat.userData = { baseEmissive: 0.45 };

    const row1Group = new THREE.Group();
    const vishionLayout = [
      { char: 'V', x: -3.28 },
      { char: 'I', x: -2.44 },
      { char: 'S', x: -1.62 },
      { char: 'H', x: -0.64 },
      { char: 'I', x: 0.22 },
      { char: 'O_LENS', x: 1.24 },
      { char: 'N', x: 2.38 },
    ];

    let cameraLensIrisGroup: THREE.Group | null = null;
    let cameraLensDiagnosticRing: THREE.Group | null = null;

    vishionLayout.forEach((item, idx) => {
      const isLens = item.char === 'O_LENS';
      let targetObj: THREE.Object3D;
      if (isLens) {
        const cam = createCameraLensO(0.64);
        targetObj = cam.lensGroup;
        cameraLensIrisGroup = cam.irisGroup;
        cameraLensDiagnosticRing = cam.diagnosticRing;
        targetObj.position.set(item.x, 0, 0.04);
      } else {
        targetObj = buildTechCharMesh(item.char, 1.0, 0.32, [frontWhiteMat, sideTechMat]);
        targetObj.position.set(item.x, 0, 0);
      }
      row1Group.add(targetObj);
      brandCharacters.push({
        mesh: targetObj,
        isLens,
        baseX: item.x,
        baseY: 0,
        baseZ: isLens ? 0.04 : 0,
        index: idx,
      });
    });
    row1Group.position.set(0.44, 0.64, 0);
    brandGroup.add(row1Group);

    const row2Group = new THREE.Group();
    const labsLayout = [
      { char: 'L', x: -1.26 },
      { char: 'A', x: -0.42 },
      { char: 'B', x: 0.44 },
      { char: 'S', x: 1.3 },
    ];
    labsLayout.forEach((item, idx) => {
      const mesh = buildTechCharMesh(item.char, 0.58, 0.22, [labsRedMat, sideTechMat]);
      mesh.position.set(item.x, 0, 0);
      row2Group.add(mesh);
      brandCharacters.push({
        mesh,
        isLens: false,
        baseX: item.x,
        baseY: 0,
        baseZ: 0,
        index: idx + 7,
      });
    });

    const leftCyanBarMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00f0ff,
      emissiveIntensity: 1.2,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const leftCyanBar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.065, 0.14), leftCyanBarMat);
    leftCyanBar.position.set(-2.42, 0, 0);
    const rightRedBarMat = new THREE.MeshStandardMaterial({
      color: 0xff003c,
      emissive: 0xff003c,
      emissiveIntensity: 1.2,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const rightRedBar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.065, 0.14), rightRedBarMat);
    rightRedBar.position.set(2.44, 0, 0);
    row2Group.add(leftCyanBar, rightRedBar);
    row2Group.position.set(0, -0.55, 0.05);
    brandGroup.add(row2Group);

    const laserScanMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const laserScanBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.85, 0.65), laserScanMat);
    laserScanBar.position.set(-3.6, 0.15, 0.18);
    brandGroup.add(laserScanBar);

    const lensPulseMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const lensPulseRing = new THREE.Group();
    const camShape = new THREE.Shape();
    camShape.moveTo(-0.52, -0.38);
    camShape.lineTo(0.52, -0.38);
    camShape.lineTo(0.52, 0.38);
    camShape.lineTo(-0.52, 0.38);
    camShape.closePath();
    const camHole = new THREE.Path();
    camHole.moveTo(-0.46, -0.32);
    camHole.lineTo(0.46, -0.32);
    camHole.lineTo(0.46, 0.32);
    camHole.lineTo(-0.46, 0.32);
    camHole.closePath();
    camShape.holes.push(camHole);
    lensPulseRing.add(new THREE.Mesh(new THREE.ShapeGeometry(camShape), lensPulseMat));
    lensPulseRing.add(new THREE.Mesh(new THREE.RingGeometry(0.26, 0.31, 32), lensPulseMat));
    [-0.22, 0.22].forEach((rx) => {
      const reelOutline = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.18, 20), lensPulseMat);
      reelOutline.position.set(rx, 0.52, 0);
      lensPulseRing.add(reelOutline);
    });
    lensPulseRing.position.set(1.68, 0.62, 0.42);
    brandGroup.add(lensPulseRing);

    const createCornerBracket3D = (w: number, h: number, thickness: number, mat: THREE.Material) => {
      const g = new THREE.Group();
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(w, thickness, thickness), mat);
      hBar.position.x = w * 0.5;
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(thickness, h, thickness), mat);
      vBar.position.y = -h * 0.5;
      g.add(hBar, vBar);
      return g;
    };
    const holoCyanMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const holoRedMat = new THREE.MeshBasicMaterial({
      color: 0xff003c,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const tlBracket = createCornerBracket3D(0.75, 0.55, 0.04, holoCyanMat);
    tlBracket.position.set(-3.45, 1.48, -0.1);
    const brBracket = createCornerBracket3D(0.75, 0.55, 0.04, holoRedMat);
    brBracket.rotation.z = Math.PI;
    brBracket.position.set(3.48, -1.08, -0.1);
    brandGroup.add(tlBracket, brBracket);

    const makeMarkerMat = (hex: number) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 1.15,
        roughness: 0.2,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
    const cyanMarkerMat = makeMarkerMat(0x00f0ff);
    const redMarkerMat = makeMarkerMat(0xff003c);
    const whiteMarkerMat = makeMarkerMat(0xffffff);

    const createPlus = (size: number, mat: THREE.Material) => {
      const g = new THREE.Group();
      g.add(
        new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.22, size * 0.22), mat),
        new THREE.Mesh(new THREE.BoxGeometry(size * 0.22, size, size * 0.22), mat),
      );
      return g;
    };
    const createAsterisk = (size: number, mat: THREE.Material) => {
      const g = new THREE.Group();
      for (let k = 0; k < 3; k++) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.18, size * 0.18), mat);
        arm.rotation.z = (k * Math.PI) / 3;
        g.add(arm);
      }
      return g;
    };

    const markerConfigs = [
      { mesh: createPlus(0.44, cyanMarkerMat), mat: cyanMarkerMat, pos: [-3.78, 1.1, 0.2] as const, speed: 1.2 },
      { mesh: createAsterisk(0.4, whiteMarkerMat), mat: whiteMarkerMat, pos: [-3.58, -0.62, 0.15] as const, speed: -1.45 },
      { mesh: createAsterisk(0.44, redMarkerMat), mat: redMarkerMat, pos: [3.82, 1.08, 0.2] as const, speed: 1.35 },
      { mesh: createPlus(0.38, cyanMarkerMat), mat: cyanMarkerMat, pos: [3.58, -0.64, 0.15] as const, speed: -1.1 },
    ];
    markerConfigs.forEach((m) => {
      m.mesh.position.set(m.pos[0], m.pos[1], m.pos[2]);
      brandGroup.add(m.mesh);
      techMarkers.push({ mesh: m.mesh, mat: m.mat, speed: m.speed });
    });

    brandGroup.traverse((node) => {
      if ((node as THREE.Mesh).isMesh) {
        node.renderOrder = 10;
      }
    });
    brandGroup.visible = false;
    scene.add(brandGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Exact 3.0-second wall-clock timeline (works identically across 60fps GPU and software WebGL):
    // 0.0 -> 0.30 (0.00s - 0.90s): Flickering strobe ignition
    // 0.30 -> 0.55 (0.90s - 1.65s): Volumetric studio illumination
    // 0.55 -> 1.00 (1.65s - 3.00s): VISHION LABS 3D kinetic flip-and-lock + laser scan + camera outline pulse
    const pointer = { x: 0, y: 0 };
    const orbit = { theta: 0, phi: 0.02 };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let progress = reducedMotion ? 1.0 : 0.0;
    let elapsedTime = reducedMotion ? 3.5 : 0.0;
    let heroVisible = true;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    let lastTimeMs = performance.now();
    const getWallDeltaSeconds = () => {
      const now = performance.now();
      const dt = (now - lastTimeMs) / 1000;
      lastTimeMs = now;
      return dt > 0 ? dt : 0.016;
    };

    const updateTimeline = (dt: number) => {
      if (!reducedMotion) {
        elapsedTime += dt;
        progress = clamp(elapsedTime / 3.0, 0, 1);
      }

      const curW = container.clientWidth || window.innerWidth;
      const curH = container.clientHeight || window.innerHeight;
      const isNarrow = curW / Math.max(1, curH) < 1.0;

      const p = progress;
      container.dataset.progress = p.toFixed(3);
      const bias = accentModeRef.current;
      let globalLightPower = 0;

      for (let i = 0; i < studioLights.length; i++) {
        const rig = studioLights[i];
        rig.rigGroup.position.x = isNarrow ? rig.config.basePos.x * 0.56 : rig.config.basePos.x;
        rig.headPivot.lookAt(rig.config.aimTarget);

        const seed = rig.config.flickerSeed;
        let power = 0;
        if (p < 0.3) {
          const phase = p / 0.3;
          const wave1 = Math.sin(elapsedTime * 44.0 + seed * 7.0);
          const wave2 = Math.cos(elapsedTime * 68.0 + seed * 13.0);
          const spike = wave1 * wave2 > 0.1 ? 1.0 : 0.04;
          const envelope = 0.25 + phase * 0.75;
          power = spike * envelope;
        } else if (p < 0.55) {
          const ramp = easeInOutCubic((p - 0.3) / 0.25);
          power = lerp(0.55, 1.0, ramp);
        } else {
          power = 0.98 + Math.sin(elapsedTime * 8.0 + seed) * 0.02;
        }

        const isRedSide = rig.config.beamHex === 0xff003c || rig.config.accentHex === 0xff003c;
        const accentMul =
          bias === 'red' ? (isRedSide ? 1.2 : 0.85) : bias === 'blue' ? (isRedSide ? 0.85 : 1.2) : 1.0;
        const eff = power * accentMul;
        globalLightPower += eff * 0.25;

        rig.bulbMat.emissiveIntensity = eff * 4.2;
        rig.innerReflectorMat.emissiveIntensity = eff * 1.65;
        rig.rimEdgeMat.emissiveIntensity = eff * 1.5;
        rig.rayMat.uniforms.uIntensity.value = eff * 1.18;
        rig.rayMat.uniforms.uTime.value = elapsedTime;
        rig.spotLight.intensity = eff * 5.6;
        rig.floorGlowMat.opacity = eff * 0.36;
      }

      ambientLight.intensity = lerp(0.22, 1.02, clamp(globalLightPower, 0, 1));
      rimLightBlue.intensity = lerp(0.0, 1.55, clamp(globalLightPower, 0, 1));
      rimLightRed.intensity = lerp(0.0, 1.55, clamp(globalLightPower, 0, 1));
      rightStageKeyLight.intensity = lerp(0.0, 2.85, clamp(globalLightPower, 0, 1));
      backWallRimMat.opacity = lerp(0.0, 0.55, clamp(globalLightPower, 0, 1));
      dustMat.opacity = lerp(0.0, 0.54, clamp(globalLightPower, 0, 1));
      dustParticles.rotation.y = elapsedTime * 0.025;
      stageTelemetryRing.rotation.y = elapsedTime * 0.08;

      // Phase 3 (55% -> 100%): VISHION LABS 3D Reveal upper-right on desktop, upper-center on mobile
      const revealNorm = clamp((p - 0.55) / 0.45, 0, 1);
      if (revealNorm > 0.001) {
        brandGroup.visible = true;
        if (isNarrow) {
          brandGroup.position.set(0.0, 3.74, 4.4);
          brandGroup.rotation.set(0, -0.04, 0);
          brandGroup.scale.setScalar(0.35);
        } else {
          brandGroup.position.set(1.38, 3.44, 5.65);
          brandGroup.rotation.set(0, -0.14, 0);
          brandGroup.scale.setScalar(0.61);
        }

        stageTelemetryRing.position.x = isNarrow ? 0.0 : 1.25;
        rightStageKeyLight.position.x = isNarrow ? 0.0 : 1.45;

        if (revealNorm < 0.92) {
          const scanT = clamp(revealNorm / 0.88, 0, 1);
          laserScanBar.position.x = lerp(-3.65, 3.85, easeInOutCubic(scanT));
          laserScanMat.opacity = Math.sin(scanT * Math.PI) * 0.85;
        } else {
          laserScanMat.opacity = 0;
        }

        for (let i = 0; i < brandCharacters.length; i++) {
          const item = brandCharacters[i];
          const staggerDelay = item.index * 0.048;
          const charProgress = clamp(
            (revealNorm - staggerDelay) / (1 - Math.min(staggerDelay, 0.56)),
            0,
            1,
          );
          const fadeEase = easeOutCubic(charProgress);
          const snapEase = easeOutBack(charProgress);

          const topDownOffset = (1 - fadeEase) * 1.05;
          const zGlide = item.isLens ? lerp(1.35, 0, fadeEase) : lerp(-1.15, 0, snapEase);
          const rotYFlip = (1 - fadeEase) * (item.index % 2 === 0 ? 1.45 : -1.45);
          const rotXFlip = (1 - fadeEase) * -0.55;

          const wavePhase = elapsedTime * 3.4 - item.index * 0.55;
          const isLocked = charProgress >= 0.92;
          const settledHoverY = isLocked && !reducedMotion ? Math.sin(wavePhase) * 0.075 : 0;
          const settledSurgeZ = isLocked && !reducedMotion ? Math.cos(wavePhase) * 0.065 : 0;
          const settledTiltY = isLocked && !reducedMotion ? Math.sin(wavePhase) * 0.08 : 0;

          const shimmerAlpha = isLocked ? 0.92 + 0.08 * Math.sin(wavePhase) : 1.0;
          const charAlpha = clamp(fadeEase * shimmerAlpha, 0, 1);
          const glowPulse = isLocked
            ? Math.pow(Math.max(0, Math.sin(wavePhase)), 2.0) * 0.65
            : (1 - fadeEase) * 0.85;

          applyCharacterFade(item.mesh, charAlpha, glowPulse);
          item.mesh.position.y = item.baseY + topDownOffset + settledHoverY;
          item.mesh.position.z = item.baseZ + zGlide + settledSurgeZ;
          item.mesh.rotation.y = rotYFlip + settledTiltY;
          item.mesh.rotation.x = rotXFlip;

          if (item.isLens) {
            const lensScale = isLocked
              ? 1.0 + (reducedMotion ? 0 : Math.sin(elapsedTime * 2.8) * 0.035)
              : lerp(0.45, 1.0, snapEase);
            item.mesh.scale.setScalar(lensScale);
          }
        }

        const oneSecondCycle = elapsedTime % 1.0;
        const pulseScale = 1.0 + easeOutCubic(oneSecondCycle) * 1.45;
        lensPulseRing.scale.set(pulseScale, pulseScale, 1);
        lensPulseRing.position.z = 0.42 + oneSecondCycle * 0.35;
        lensPulseMat.opacity = revealNorm > 0.25 ? (1.0 - oneSecondCycle) * 0.92 * revealNorm : 0;

        const barAlpha = easeOutCubic(clamp((revealNorm - 0.2) / 0.6, 0, 1));
        leftCyanBarMat.opacity = barAlpha;
        rightRedBarMat.opacity = barAlpha;

        const bracketAlpha = easeOutCubic(clamp((revealNorm - 0.12) / 0.65, 0, 1));
        holoCyanMat.opacity = bracketAlpha * (0.72 + 0.22 * Math.sin(elapsedTime * 3.5));
        holoRedMat.opacity = bracketAlpha * (0.72 + 0.22 * Math.sin(elapsedTime * 3.5 + 1));

        if (cameraLensIrisGroup && !reducedMotion) {
          cameraLensIrisGroup.rotation.z = Math.sin(elapsedTime * 2.2) * 0.48;
        }
        if (cameraLensDiagnosticRing && !reducedMotion) {
          cameraLensDiagnosticRing.rotation.z = -elapsedTime * 1.35;
        }

        for (let i = 0; i < techMarkers.length; i++) {
          const m = techMarkers[i];
          const markerAlpha = easeOutCubic(clamp((revealNorm - i * 0.06) / 0.55, 0, 1));
          m.mesh.rotation.z = elapsedTime * m.speed;
          m.mesh.scale.setScalar(lerp(0.3, 1.0, markerAlpha));
          m.mat.opacity = markerAlpha * (0.88 + 0.12 * Math.sin(elapsedTime * 3.2 + i));
        }
      } else {
        brandGroup.visible = false;
      }

      orbit.theta = lerp(orbit.theta, pointer.x * 0.05, 0.1);
      orbit.phi = lerp(orbit.phi, 0.02 + pointer.y * 0.03, 0.1);

      const baseCamZ = isNarrow ? lerp(20.5, 19.6, easeInOutCubic(p)) : lerp(15.7, 15.2, easeInOutCubic(p));
      const baseCamY = lerp(3.55, 3.35, easeInOutCubic(p));

      const camX = Math.sin(orbit.theta) * baseCamZ;
      const camZ = Math.cos(orbit.theta) * baseCamZ;
      const camY = clamp(baseCamY + orbit.phi * 3.2, 1.5, 8.2);

      camera.position.set(camX, camY, camZ);
      _targetLook.set(0.0, 2.75, -0.8);
      camera.lookAt(_targetLook);

      return progress < 1;
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed || !heroVisible) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed || !heroVisible) {
          renderBusy = false;
          return;
        }
        renderDirty = false;
        const dt = getWallDeltaSeconds();
        updateTimeline(dt);
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (!disposed && heroVisible && (renderDirty || !reducedMotion)) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    function tickGpu() {
      if (disposed || !heroVisible) return;
      const dt = getWallDeltaSeconds();
      updateTimeline(dt);
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tickGpu);
    }

    const startLoop = () => {
      if (disposed || !heroVisible) return;
      lastTimeMs = performance.now();
      if (isSoftwareGl || reducedMotion) {
        requestRender();
      } else {
        cancelAnimationFrame(frameId);
        frameId = requestAnimationFrame(tickGpu);
      }
    };

    // Pause WebGL render loop cleanly whenever user scrolls past Hero section
    const observer = new IntersectionObserver(
      (entries) => {
        const isInView = entries[0]?.isIntersecting ?? true;
        heroVisible = isInView;
        if (isInView) {
          startLoop();
        } else {
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
        }
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    // Initial draw + start intro sequence
    updateTimeline(0.016);
    renderer.render(scene, camera);
    startLoop();

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.fov = w / Math.max(1, h) < 1.0 ? 54 : 44;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      if (isSoftwareGl || reducedMotion) {
        requestRender();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };

    const onContextRestored = () => {
      startLoop();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      disposeObjectTree(scene);
      cyberFloorTex.dispose();
      reflectorTex.dispose();
      glowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFallback) {
    return (
      <div
        className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center bg-[#030508]"
        aria-hidden="true"
      >
        <div className="h-72 w-72 rounded-full border border-white/20 bg-gradient-to-br from-[#EF233C]/20 via-transparent to-[#2563EB]/25" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="vishion-3d-canvas"
      data-fx-enabled={fxEnabled ? 'true' : 'false'}
      className={`absolute inset-0 z-0 pointer-events-none transition-opacity duration-500 ${
        fxEnabled ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    />
  );
}
