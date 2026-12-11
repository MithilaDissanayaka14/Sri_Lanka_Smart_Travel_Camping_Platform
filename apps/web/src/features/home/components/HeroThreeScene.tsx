import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface HeroThreeSceneProps {
  activeChapterIndex: number;
  lightweight: boolean;
  onChapterProgress?: (chapterIndex: number) => void;
  onReady?: () => void;
  onError?: () => void;
}

function terrainHeight(x: number, z: number): number {
  // Distance from Sri Lanka-inspired central axis for island silhouette
  const islandMask = Math.exp(-((x * x) / 320 + ((z - 2) * (z - 2)) / 520));
  const highlandPeak = Math.exp(-(((x - 1.5) * (x - 1.5)) / 42 + ((z - 1) * (z - 1)) / 55)) * 5.2;
  const knucklesRidge =
    Math.exp(-(((x + 3.2) * (x + 3.2)) / 22 + ((z + 4.5) * (z + 4.5)) / 24)) * 3.6;
  const rollingHills =
    (Math.sin(x * 0.42) * Math.cos(z * 0.38) + Math.sin(x * 0.85 + z * 0.6) * 0.45) * 1.1;

  const base = islandMask * 2.1 + highlandPeak + knucklesRidge + rollingHills * islandMask;
  return Math.max(-0.4, base - 0.35);
}

export default function HeroThreeScene({
  activeChapterIndex,
  lightweight,
  onChapterProgress,
  onReady,
  onError,
}: HeroThreeSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const manualChapterRef = useRef<number | null>(null);
  const lastChapterChangeRef = useRef<number>(0);

  useEffect(() => {
    manualChapterRef.current = activeChapterIndex;
    lastChapterChangeRef.current = performance.now();
  }, [activeChapterIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !lightweight,
        alpha: false,
        powerPreference: lightweight ? 'low-power' : 'high-performance',
      });
    } catch {
      onError?.();
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 680;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lightweight ? 1.25 : 1.75));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    if (!lightweight) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#132a1e');
    scene.fog = new THREE.FogExp2('#2b4a38', lightweight ? 0.022 : 0.019);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 220);

    // Golden-hour sky dome shader
    const skyGeo = new THREE.SphereGeometry(140, 24, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#173d2b') },
        midColor: { value: new THREE.Color('#4d8060') },
        horizonColor: { value: new THREE.Color('#e9b96e') },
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
        uniform vec3 horizonColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.28, max(h, 0.0)));
          col = mix(col, topColor, smoothstep(0.22, 0.78, max(h, 0.0)));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Golden hour lighting
    const hemiLight = new THREE.HemisphereLight('#f6e7c8', '#173d2b', 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#ffd79a', 2.2);
    sunLight.position.set(28, 19, -22);
    if (!lightweight) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 5;
      sunLight.shadow.camera.far = 90;
      sunLight.shadow.camera.left = -28;
      sunLight.shadow.camera.right = 28;
      sunLight.shadow.camera.top = 28;
      sunLight.shadow.camera.bottom = -28;
    }
    scene.add(sunLight);

    // Warm sun glow disc
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#ffdf9e' }),
    );
    sunDisc.position.set(42, 22, -45);
    scene.add(sunDisc);

    // Ocean plane around Sri Lanka terrain
    const oceanGeo = new THREE.PlaneGeometry(180, 180);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: '#194943',
      roughness: 0.25,
      metalness: 0.35,
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.y = -0.15;
    scene.add(ocean);

    // Continuous procedural terrain with vertex colors (sand, emerald jungle, highland moss, rock)
    const segs = lightweight ? 70 : 120;
    const terrainGeo = new THREE.PlaneGeometry(54, 68, segs, segs);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    const colors: number[] = [];
    const cCoast = new THREE.Color('#c8b88a');
    const cForest = new THREE.Color('#1d4b33');
    const cHighland = new THREE.Color('#3d704f');
    const cRock = new THREE.Color('#5c554c');

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const y = terrainHeight(x, z);
      posAttr.setY(i, y);

      let vertexColor = cForest.clone();
      if (y < 0.25) {
        vertexColor = cCoast.clone();
      } else if (y > 4.2) {
        vertexColor = cRock.clone().lerp(cHighland, 0.4);
      } else if (y > 2.1) {
        vertexColor = cForest.clone().lerp(cHighland, (y - 2.1) / 2.5);
      }
      colors.push(vertexColor.r, vertexColor.g, vertexColor.b);
    }
    terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.04,
      flatShading: false,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = !lightweight;
    terrainMesh.castShadow = !lightweight;
    scene.add(terrainMesh);

    // Landmark 2: Sigiriya monolith citadel (north-central rock plateau)
    const sigiriyaGroup = new THREE.Group();
    const sigX = -3.6;
    const sigZ = -10.5;
    const sigBaseY = terrainHeight(sigX, sigZ);
    const rockBody = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.55, 3.8, 12),
      new THREE.MeshStandardMaterial({ color: '#6b5848', roughness: 0.92 }),
    );
    rockBody.position.set(sigX, sigBaseY + 1.8, sigZ);
    rockBody.castShadow = !lightweight;
    rockBody.receiveShadow = !lightweight;
    sigiriyaGroup.add(rockBody);

    const summitCap = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.15, 0.35, 12),
      new THREE.MeshStandardMaterial({ color: '#866e56', roughness: 0.85 }),
    );
    summitCap.position.set(sigX, sigBaseY + 3.75, sigZ);
    sigiriyaGroup.add(summitCap);
    scene.add(sigiriyaGroup);

    // Landmark 3: Nine Arch Bridge viaduct in Ella highland valley
    const bridgeGroup = new THREE.Group();
    const bridgeCenter = new THREE.Vector3(4.5, terrainHeight(4.5, 3.8) + 0.55, 3.8);
    bridgeGroup.position.copy(bridgeCenter);
    bridgeGroup.rotation.y = 0.42;

    const stoneMat = new THREE.MeshStandardMaterial({ color: '#7e786d', roughness: 0.86 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.25, 0.68), stoneMat);
    deck.position.y = 1.15;
    deck.castShadow = !lightweight;
    bridgeGroup.add(deck);

    for (let p = -2.4; p <= 2.4; p += 0.6) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.4, 0.54), stoneMat);
      pillar.position.set(p, 0.4, 0);
      pillar.castShadow = !lightweight;
      bridgeGroup.add(pillar);
    }
    scene.add(bridgeGroup);

    // Landmark 5: Highland Waterfall + Eco Camp Tent
    const campGroup = new THREE.Group();
    const campX = -1.8;
    const campZ = 10.5;
    const campY = terrainHeight(campX, campZ);

    // Cascading waterfall ribbon
    const waterfallMat = new THREE.MeshStandardMaterial({
      color: '#a7dfd9',
      emissive: '#3b6b64',
      emissiveIntensity: 0.3,
      roughness: 0.2,
      transparent: true,
      opacity: 0.85,
    });
    const waterfall = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 3.1), waterfallMat);
    waterfall.position.set(campX - 2.3, campY + 1.4, campZ - 1.6);
    waterfall.rotation.y = 0.4;
    waterfall.rotation.x = -0.18;
    campGroup.add(waterfall);

    // Warm lantern-lit dome tent (eco-friendly, no open flames)
    const tentMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.72, 0.82, 6),
      new THREE.MeshStandardMaterial({
        color: '#d9b26f',
        emissive: '#e99d3b',
        emissiveIntensity: 0.45,
        roughness: 0.75,
      }),
    );
    tentMesh.position.set(campX + 0.5, campY + 0.35, campZ + 0.6);
    tentMesh.castShadow = !lightweight;
    campGroup.add(tentMesh);

    const lanternLight = new THREE.PointLight('#ffbf69', 2.2, 6.5);
    lanternLight.position.set(campX + 0.5, campY + 0.65, campZ + 0.6);
    campGroup.add(lanternLight);

    // Stylized highland trees around camp & valleys
    const treeCount = lightweight ? 28 : 65;
    const canopyGeo = new THREE.ConeGeometry(0.38, 1.15, 6);
    const canopyMat = new THREE.MeshStandardMaterial({ color: '#1b472f', roughness: 0.9 });
    const treeInst = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
    const dummy = new THREE.Object3D();
    for (let t = 0; t < treeCount; t++) {
      const angle = (t / treeCount) * Math.PI * 6;
      const radius = 2.2 + (t % 9) * 1.45;
      const tx = Math.cos(angle) * radius * 0.9;
      const tz = Math.sin(angle) * radius * 1.1 + 1.5;
      const ty = terrainHeight(tx, tz);
      if (ty > 0.2) {
        dummy.position.set(tx, ty + 0.45, tz);
        const s = 0.75 + (t % 4) * 0.18;
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        treeInst.setMatrixAt(t, dummy.matrix);
      }
    }
    treeInst.instanceMatrix.needsUpdate = true;
    scene.add(treeInst);
    scene.add(campGroup);

    // Soft atmospheric mist particles
    const mistCount = lightweight ? 45 : 110;
    const mistGeo = new THREE.BufferGeometry();
    const mistPositions = new Float32Array(mistCount * 3);
    for (let i = 0; i < mistCount; i++) {
      mistPositions[i * 3] = Math.sin(i * 12.9898) * 0.5 * 32;
      mistPositions[i * 3 + 1] = 0.8 + ((i * 7) % 10) * 0.45;
      mistPositions[i * 3 + 2] = Math.cos(i * 78.233) * 0.5 * 38;
    }
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPositions, 3));
    const mistMat = new THREE.PointsMaterial({
      color: '#e9dfd1',
      size: lightweight ? 0.55 : 0.45,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const mistPoints = new THREE.Points(mistGeo, mistMat);
    scene.add(mistPoints);

    // 5 continuous journey camera waypoints along one world
    const cameraSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 14.5, 25), // 1. Sri Lanka aerial overview
      new THREE.Vector3(-8.5, 7.6, -16.5), // 2. Sigiriya rock citadel
      new THREE.Vector3(9.5, 6.2, 7.8), // 3. Ella & Nine Arch Bridge
      new THREE.Vector3(1.5, 8.8, 3.2), // 4. Horton Plains highland plateau
      new THREE.Vector3(-4.2, 3.6, 15.2), // 5. Forest, waterfall & camping haven
    ]);

    const lookAtSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.5, 0),
      new THREE.Vector3(sigX, sigBaseY + 2.5, sigZ),
      new THREE.Vector3(bridgeCenter.x, bridgeCenter.y + 0.8, bridgeCenter.z),
      new THREE.Vector3(2.2, 4.5, -1.5),
      new THREE.Vector3(campX, campY + 0.7, campZ),
    ]);

    const currentCamPos = cameraSpline.getPoint(0).clone();
    const currentLookAt = lookAtSpline.getPoint(0).clone();
    let targetProgress = 0;
    let currentProgress = 0;
    let rafId = 0;
    let lastReportedChapter = -1;

    const handleScroll = () => {
      const scrollRange = Math.max(420, window.innerHeight * 0.85);
      const scrollRatio = Math.min(1, Math.max(0, window.scrollY / scrollRange));
      // When user manually clicked a chapter recently, blend smoothly back on scroll
      if (
        manualChapterRef.current !== null &&
        performance.now() - lastChapterChangeRef.current < 3500 &&
        window.scrollY < 40
      ) {
        targetProgress = manualChapterRef.current / 4;
      } else {
        manualChapterRef.current = null;
        targetProgress = scrollRatio;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) {
        return;
      }
      const nextW = Math.max(1, entry.contentRect.width);
      const nextH = Math.max(1, entry.contentRect.height);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    });
    resizeObserver.observe(container);

    const startTime = performance.now();
    onReady?.();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = (performance.now() - startTime) * 0.001;

      if (manualChapterRef.current !== null && window.scrollY < 40) {
        targetProgress = manualChapterRef.current / 4;
      }

      currentProgress += (targetProgress - currentProgress) * 0.055;
      const clampedT = Math.min(1, Math.max(0, currentProgress));

      const desiredPos = cameraSpline.getPointAt(clampedT);
      const desiredLook = lookAtSpline.getPointAt(clampedT);

      // Gentle alive breathing camera sway
      desiredPos.x += Math.sin(elapsed * 0.35) * 0.35;
      desiredPos.y += Math.cos(elapsed * 0.28) * 0.16;

      currentCamPos.lerp(desiredPos, 0.08);
      currentLookAt.lerp(desiredLook, 0.08);

      camera.position.copy(currentCamPos);
      camera.lookAt(currentLookAt);

      // Gentle mist drift
      mistPoints.rotation.y = elapsed * 0.025;
      waterfallMat.emissiveIntensity = 0.24 + Math.sin(elapsed * 3.2) * 0.08;

      const chapterIdx = Math.min(4, Math.round(clampedT * 4));
      if (chapterIdx !== lastReportedChapter) {
        lastReportedChapter = chapterIdx;
        onChapterProgress?.(chapterIdx);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();

      terrainGeo.dispose();
      terrainMat.dispose();
      oceanGeo.dispose();
      oceanMat.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      canopyGeo.dispose();
      canopyMat.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      waterfallMat.dispose();
      stoneMat.dispose();
      renderer.dispose();
    };
  }, [lightweight, onChapterProgress, onError, onReady]);

  return <div ref={containerRef} className="h-full w-full" aria-hidden="true" />;
}
