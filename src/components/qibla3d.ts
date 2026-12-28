import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface Qibla3DHandle {
  setAngles: (headingDeg: number, qiblaBearingDeg: number) => void;
  setDark: (isDark: boolean) => void;
  dispose: () => void;
}

/** Detect software WebGL (SwiftShader / llvmpipe / WARP) strictly for rendering cost guards. */
function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Deep emerald lacquered radial background
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 490);
  grad.addColorStop(0, '#135744');
  grad.addColorStop(0.65, '#0C3B2F');
  grad.addColorStop(1, '#07241D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle brass concentric rings
  ctx.strokeStyle = 'rgba(217, 177, 102, 0.45)';
  ctx.lineWidth = 4;
  [456, 400, 290, 150].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 8-point sacred geometric rosette
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(217, 177, 102, 0.28)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 2; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.strokeRect(-185, -185, 370, 370);
    ctx.restore();
  }
  ctx.restore();

  // Degree tick marks
  for (let deg = 0; deg < 360; deg += 2) {
    const rad = ((deg - 90) * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMid = deg % 10 === 0;
    const rOut = 452;
    const rIn = isMajor ? 412 : isMid ? 426 : 438;
    ctx.strokeStyle = isMajor ? '#F1D48F' : isMid ? 'rgba(217,177,102,0.85)' : 'rgba(217,177,102,0.45)';
    ctx.lineWidth = isMajor ? 5 : isMid ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rIn, cy + Math.sin(rad) * rIn);
    ctx.lineTo(cx + Math.cos(rad) * rOut, cy + Math.sin(rad) * rOut);
    ctx.stroke();
  }

  // Degree numerals
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(244, 231, 197, 0.85)';
  for (let deg = 0; deg < 360; deg += 30) {
    if (deg % 90 === 0) continue;
    const rad = ((deg - 90) * Math.PI) / 180;
    ctx.fillText(String(deg), cx + Math.cos(rad) * 365, cy + Math.sin(rad) * 365);
  }

  // Cardinal labels
  const cardinals: Array<{ text: string; deg: number; color: string }> = [
    { text: 'N', deg: 0, color: '#F59E0B' },
    { text: 'E', deg: 90, color: '#FAF8F4' },
    { text: 'S', deg: 180, color: '#FAF8F4' },
    { text: 'W', deg: 270, color: '#FAF8F4' },
  ];
  ctx.font = '700 58px "Plus Jakarta Sans", sans-serif';
  cardinals.forEach((c) => {
    const rad = ((c.deg - 90) * Math.PI) / 180;
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, cx + Math.cos(rad) * 355, cy + Math.sin(rad) * 355);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(6, 20, 16, 0.42)');
  g.addColorStop(0.65, 'rgba(6, 20, 16, 0.16)');
  g.addColorStop(1, 'rgba(6, 20, 16, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Mounts a composite 3D Brass & Emerald Qibla Compass inside `container`.
 * Follows Three.js PBR craftsmanship, software-WebGL protection, and on-demand rendering.
 */
export function mountQibla3D(
  container: HTMLElement,
  initialHeadingDeg: number,
  initialQiblaDeg: number,
  isDark: boolean
): Qibla3DHandle | null {
  let renderer: THREE.WebGLRenderer;
  const isSoftwareGl = detectSoftwareGl();

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const width = Math.max(240, container.clientWidth || 360);
  const height = Math.max(260, container.clientHeight || 340);
  renderer.setSize(width, height, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.setAttribute('data-testid', 'qibla-3d-canvas');
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const bgColor = isDark ? 0x0e1d1a : 0xf3efe7;
  scene.background = new THREE.Color(bgColor);
  scene.fog = new THREE.Fog(bgColor, 8.5, 19);

  // Studio environment reflections (PMREM + RoomEnvironment) on every device
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
  camera.position.set(0, 5.45, 3.85);
  camera.lookAt(0, 0.08, -0.2);

  // Warm/cool 3-point lighting rig
  const hemi = new THREE.HemisphereLight(0xdcebf2, 0x3b3022, 0.85);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.2);
  keyLight.position.set(4.5, 6.5, 4.2);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -3;
    keyLight.shadow.camera.right = 3;
    keyLight.shadow.camera.top = 3;
    keyLight.shadow.camera.bottom = -3;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x88d4c1, 0.9);
  rimLight.position.set(-4, 3, -3.5);
  scene.add(rimLight);

  // Tracked disposables
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  // Ground plane for seamless theme integration & shadow grounding
  const floorGeo = new THREE.CircleGeometry(9, 48);
  const floorMat = new THREE.MeshBasicMaterial({ color: bgColor });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  scene.add(floor);
  geometries.push(floorGeo);
  materials.push(floorMat);

  // Soft radial contact shadow directly beneath compass
  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.CircleGeometry(2.15, 48);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 });
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.015;
  scene.add(contactShadow);
  textures.push(shadowTex);
  geometries.push(shadowGeo);
  materials.push(shadowMat);

  // Shared PBR Materials
  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4a957,
    metalness: 0.92,
    roughness: 0.24,
    clearcoat: 0.25,
    anisotropy: 0.6,
  });
  const darkBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x3b3123,
    metalness: 0.78,
    roughness: 0.42,
  });
  const emeraldBaseMat = new THREE.MeshStandardMaterial({
    color: 0x0c4a3a,
    metalness: 0.18,
    roughness: 0.68,
  });
  const kaabaBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c1d,
    metalness: 0.22,
    roughness: 0.45,
  });
  const goldAccentMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6bf6e,
    metalness: 0.95,
    roughness: 0.16,
  });
  materials.push(brassMat, darkBronzeMat, emeraldBaseMat, kaabaBlackMat, goldAccentMat);

  // Root compass group pivoted at y = 0 flush with ground
  const compass = new THREE.Group();
  scene.add(compass);

  // Part 1: Stepped Brass Base Housing (LatheGeometry)
  const lathePts = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(1.62, 0.02),
    new THREE.Vector2(1.72, 0.08),
    new THREE.Vector2(1.76, 0.26),
    new THREE.Vector2(1.68, 0.42),
    new THREE.Vector2(1.52, 0.44),
    new THREE.Vector2(1.48, 0.3),
    new THREE.Vector2(1.46, 0.12),
    new THREE.Vector2(0.0, 0.12),
  ];
  const housingGeo = new THREE.LatheGeometry(lathePts, 64);
  const housing = new THREE.Mesh(housingGeo, brassMat);
  housing.castShadow = true;
  housing.receiveShadow = true;
  compass.add(housing);
  geometries.push(housingGeo);

  // Part 2: Four dark bronze cushion feet (flush y=0)
  const footGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.04, 16);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const foot = new THREE.Mesh(footGeo, darkBronzeMat);
    foot.position.set(Math.cos(a) * 1.48, 0.02, Math.sin(a) * 1.48);
    compass.add(foot);
  }
  geometries.push(footGeo);

  // Part 3: Inner Emerald Bezel Collar
  const collarGeo = new THREE.TorusGeometry(1.5, 0.045, 16, 64);
  const collar = new THREE.Mesh(collarGeo, emeraldBaseMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.42;
  compass.add(collar);
  geometries.push(collarGeo);

  // Part 4: 36 Knurled Bezel Studs (InstancedMesh)
  const studGeo = new THREE.BoxGeometry(0.035, 0.08, 0.06);
  const studs = new THREE.InstancedMesh(studGeo, goldAccentMat, 36);
  const _m = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _p = new THREE.Vector3();
  const _s = new THREE.Vector3(1, 1, 1);
  const _y = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2;
    _p.set(Math.cos(angle) * 1.73, 0.3, Math.sin(angle) * 1.73);
    _q.setFromAxisAngle(_y, -angle + Math.PI / 2);
    _m.compose(_p, _q, _s);
    studs.setMatrixAt(i, _m);
  }
  studs.instanceMatrix.needsUpdate = true;
  studs.computeBoundingSphere();
  compass.add(studs);
  geometries.push(studGeo);

  // Part 5: Hanging Crown Ring (top North side of housing)
  const crownNeckGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.18, 20);
  const crownNeck = new THREE.Mesh(crownNeckGeo, brassMat);
  crownNeck.rotation.x = Math.PI / 2;
  crownNeck.position.set(0, 0.28, -1.82);
  compass.add(crownNeck);

  const ringGeo = new THREE.TorusGeometry(0.28, 0.045, 16, 36);
  const crownRing = new THREE.Mesh(ringGeo, goldAccentMat);
  crownRing.rotation.x = Math.PI / 2;
  crownRing.position.set(0, 0.28, -2.08);
  compass.add(crownRing);
  geometries.push(crownNeckGeo, ringGeo);

  // Part 6: Rotating Dial Card (rotates by device heading)
  const dialGroup = new THREE.Group();
  dialGroup.position.y = 0.23;
  compass.add(dialGroup);

  const dialTex = createDialTexture(renderer.capabilities.getMaxAnisotropy());
  const dialGeo = new THREE.CylinderGeometry(1.44, 1.44, 0.04, 64);
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    color: 0xffffff,
    roughness: 0.58,
    metalness: 0.08,
  });
  const dialMesh = new THREE.Mesh(dialGeo, dialMat);
  // Align CylinderGeometry top-cap UV (+X start) so painted North points to -Z (12 o'clock)
  dialMesh.rotation.y = Math.PI / 2;
  dialMesh.receiveShadow = true;
  dialGroup.add(dialMesh);
  textures.push(dialTex);
  geometries.push(dialGeo);
  materials.push(dialMat);

  // Part 7: Qibla Direction Needle & Miniature Kaaba Finial (rotates with dial + qiblaBearing)
  const qiblaNeedleGroup = new THREE.Group();
  qiblaNeedleGroup.position.y = 0.06;
  dialGroup.add(qiblaNeedleGroup);

  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(0, -1.16); // points toward -Z (North on dial) after rotateX
  arrowShape.lineTo(0.11, -0.15);
  arrowShape.lineTo(0, 0.85);
  arrowShape.lineTo(-0.11, -0.15);
  arrowShape.closePath();
  const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  arrowGeo.rotateX(Math.PI / 2);
  const arrowMesh = new THREE.Mesh(arrowGeo, goldAccentMat);
  arrowMesh.position.y = 0.03;
  qiblaNeedleGroup.add(arrowMesh);
  geometries.push(arrowGeo);

  // Kaaba cube marker riding at tip of Qibla needle
  const kaabaGeo = new THREE.BoxGeometry(0.19, 0.21, 0.19);
  const kaabaMesh = new THREE.Mesh(kaabaGeo, kaabaBlackMat);
  kaabaMesh.position.set(0, 0.12, -1.18);
  qiblaNeedleGroup.add(kaabaMesh);

  const kiswahGeo = new THREE.BoxGeometry(0.196, 0.03, 0.196);
  const kiswahBand = new THREE.Mesh(kiswahGeo, goldAccentMat);
  kiswahBand.position.set(0, 0.17, -1.18);
  qiblaNeedleGroup.add(kiswahBand);
  geometries.push(kaabaGeo, kiswahGeo);

  // Part 8: Center Brass Pivot Cap
  const capGeo = new THREE.CylinderGeometry(0.11, 0.15, 0.12, 24);
  const capMesh = new THREE.Mesh(capGeo, brassMat);
  capMesh.position.y = 0.34;
  compass.add(capMesh);
  geometries.push(capGeo);

  // Part 9: Subtle Sapphire Glass Dome Cover (no expensive transmission pass on software GL)
  const glassGeo = new THREE.CylinderGeometry(1.47, 1.47, 0.02, 48);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.14,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    depthWrite: false,
  });
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.position.y = 0.43;
  glassMesh.renderOrder = 2;
  compass.add(glassMesh);
  geometries.push(glassGeo);
  materials.push(glassMat);

  // State & damped on-demand rendering
  let targetHeading = initialHeadingDeg;
  let targetQibla = initialQiblaDeg;
  let curHeading = initialHeadingDeg;
  let curQibla = initialQiblaDeg;
  let disposed = false;
  let renderBusy = false;
  let renderDirty = false;
  let frameId = 0;
  let lastTime = performance.now();

  const applyRotations = () => {
    // Rotating dial CCW by heading so user's heading points toward camera top (-Z)
    dialGroup.rotation.y = (curHeading * Math.PI) / 180;
    // Qibla needle rotated CW on dial plane (Three.js -Y) by Qibla bearing
    qiblaNeedleGroup.rotation.y = (-curQibla * Math.PI) / 180;
  };
  applyRotations();

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    } else {
      frameId = window.setTimeout(cb, 80);
    }
  }

  function dampAngle(cur: number, target: number, lambda: number, dt: number): number {
    let diff = ((target - cur + 540) % 360) - 180;
    if (Math.abs(diff) < 0.08) return target;
    return cur + diff * (1 - Math.exp(-lambda * dt));
  }

  function requestRender() {
    if (disposed) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = requestAnimationFrame(() => {
      if (disposed) return;
      renderDirty = false;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (isSoftwareGl) {
        curHeading = targetHeading;
        curQibla = targetQibla;
      } else {
        curHeading = dampAngle(curHeading, targetHeading, 9, dt);
        curQibla = dampAngle(curQibla, targetQibla, 9, dt);
      }

      applyRotations();
      renderer.render(scene, camera);

      const settled =
        Math.abs(((targetHeading - curHeading + 540) % 360) - 180) < 0.15 &&
        Math.abs(((targetQibla - curQibla + 540) % 360) - 180) < 0.15;

      const done = () => {
        renderBusy = false;
        if (!settled || renderDirty) requestRender();
      };
      if (isSoftwareGl) afterDraw(done);
      else done();
    });
  }

  const ro = new ResizeObserver(() => {
    if (disposed) return;
    const w = Math.max(240, container.clientWidth || 360);
    const h = Math.max(260, container.clientHeight || 340);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    requestRender();
  });
  ro.observe(container);

  requestRender();

  return {
    setAngles(headingDeg: number, qiblaBearingDeg: number) {
      targetHeading = headingDeg;
      targetQibla = qiblaBearingDeg;
      requestRender();
    },
    setDark(dark: boolean) {
      const nextBg = dark ? 0x0e1d1a : 0xf3efe7;
      scene.background = new THREE.Color(nextBg);
      scene.fog = new THREE.Fog(nextBg, 8, 18);
      floorMat.color.setHex(nextBg);
      requestRender();
    },
    dispose() {
      disposed = true;
      ro.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
