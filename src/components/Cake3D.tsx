import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { soundEngine } from '../utils/soundEngine';

interface Cake3DProps {
  isLit: boolean;
  onAssembled: () => void;
}

export const Cake3D: React.FC<Cake3DProps> = ({ isLit, onAssembled }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const isLitRef = useRef<boolean>(isLit);
  const onAssembledRef = useRef(onAssembled);
  isLitRef.current = isLit;
  onAssembledRef.current = onAssembled;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 380;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 2.35, 7.6);
    camera.lookAt(0, 1.1, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight('#ffe8f2', 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#fff5fa', 1.9);
    keyLight.position.set(3.8, 6.2, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#ffb3d9', 1.1);
    rimLight.position.set(-4.5, 3.0, -3.5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight('#ffd6ea', 0.9, 15);
    fillLight.position.set(0, 1.5, 4.5);
    scene.add(fillLight);

    // Horizontal Reference Line near lower-middle area (y = 0)
    const refLineGeo = new THREE.BoxGeometry(4.4, 0.028, 0.08);
    const refLineMat = new THREE.MeshBasicMaterial({
      color: '#ff9ecd',
      transparent: true,
      opacity: 0.92
    });
    const refLine = new THREE.Mesh(refLineGeo, refLineMat);
    refLine.position.set(0, -0.02, 0.4);
    scene.add(refLine);

    // Soft glowing cake platter disc on reference line (fades in at assembly)
    const plateGeo = new THREE.CylinderGeometry(1.88, 1.98, 0.1, 48);
    const plateMat = new THREE.MeshStandardMaterial({
      color: '#fff5f9',
      roughness: 0.18,
      metalness: 0.25,
      transparent: true,
      opacity: 0
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.set(0, -0.06, 0);
    scene.add(plate);

    // Cake Group (rotates gently once assembled)
    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    // Helper to build a lush frosted cake tier with glossy drip rim & piped pearls
    const createTier = (
      radius: number,
      heightTier: number,
      bodyColor: string,
      icingColor: string,
      pearlCount: number,
      addFlowers: boolean
    ): THREE.Group => {
      const group = new THREE.Group();

      // Main frosted cylinder
      const bodyGeo = new THREE.CylinderGeometry(radius, radius * 1.02, heightTier, 48);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: bodyColor,
        roughness: 0.42,
        metalness: 0.04
      });
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      group.add(bodyMesh);

      // Glossy top glaze disc
      const topGeo = new THREE.CylinderGeometry(radius * 1.01, radius * 1.01, 0.065, 48);
      const icingMat = new THREE.MeshPhysicalMaterial({
        color: icingColor,
        roughness: 0.14,
        metalness: 0.05,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12
      });
      const topMesh = new THREE.Mesh(topGeo, icingMat);
      topMesh.position.y = heightTier / 2 + 0.015;
      group.add(topMesh);

      // Decorative glossy frosting drips around upper edge
      const dripCount = Math.floor(pearlCount * 0.75);
      for (let i = 0; i < dripCount; i++) {
        const angle = (Math.PI * 2 * i) / dripCount;
        const dripLen = 0.12 + ((i * 37) % 10) * 0.022;
        const dripGeo = new THREE.CapsuleGeometry(0.055, dripLen, 6, 10);
        const drip = new THREE.Mesh(dripGeo, icingMat);
        drip.position.set(
          Math.cos(angle) * (radius * 0.99),
          heightTier / 2 - dripLen * 0.48,
          Math.sin(angle) * (radius * 0.99)
        );
        group.add(drip);
      }

      // Piped buttercream pearls around bottom rim
      const pearlGeo = new THREE.SphereGeometry(0.072, 14, 14);
      const pearlMat = new THREE.MeshStandardMaterial({
        color: '#fff6fa',
        roughness: 0.35
      });
      for (let i = 0; i < pearlCount; i++) {
        const angle = (Math.PI * 2 * i) / pearlCount;
        const pearl = new THREE.Mesh(pearlGeo, pearlMat);
        pearl.position.set(
          Math.cos(angle) * (radius * 1.02),
          -heightTier / 2 + 0.06,
          Math.sin(angle) * (radius * 1.02)
        );
        group.add(pearl);
      }

      // Small decorative pink sugar flowers (revealed smoothly)
      if (addFlowers) {
        const petalMat = new THREE.MeshStandardMaterial({
          color: '#ff6ca8',
          roughness: 0.3
        });
        const centerMat = new THREE.MeshStandardMaterial({
          color: '#ffe58f',
          roughness: 0.25
        });
        const flowerCount = 6;
        for (let f = 0; f < flowerCount; f++) {
          const angle = (Math.PI * 2 * f) / flowerCount + 0.25;
          const flower = new THREE.Group();
          for (let p = 0; p < 5; p++) {
            const pa = (Math.PI * 2 * p) / 5;
            const petal = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), petalMat);
            petal.scale.set(1, 0.7, 0.5);
            petal.position.set(Math.cos(pa) * 0.055, Math.sin(pa) * 0.055, 0);
            flower.add(petal);
          }
          const core = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), centerMat);
          core.position.z = 0.02;
          flower.add(core);

          flower.position.set(
            Math.cos(angle) * (radius + 0.03),
            -0.02,
            Math.sin(angle) * (radius + 0.03)
          );
          flower.lookAt(
            Math.cos(angle) * (radius + 2),
            -0.02,
            Math.sin(angle) * (radius + 2)
          );
          group.add(flower);
        }
      }

      return group;
    };

    const h1 = 0.78;
    const h2 = 0.68;
    const h3 = 0.58;

    const tier1 = createTier(1.48, h1, '#ff9ec7', '#f75c9e', 28, true);
    const tier2 = createTier(1.10, h2, '#ffb8d8', '#ff77b0', 22, true);
    const tier3 = createTier(0.76, h3, '#ffd2e7', '#ff8ec0', 16, false);

    // Crown cream swirls on top of Tier 3
    const swirlGeo = new THREE.ConeGeometry(0.095, 0.17, 14);
    const swirlMat = new THREE.MeshStandardMaterial({ color: '#fff8fb', roughness: 0.3 });
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * 2 * i) / 10;
      const swirl = new THREE.Mesh(swirlGeo, swirlMat);
      swirl.position.set(Math.cos(a) * 0.54, h3 / 2 + 0.11, Math.sin(a) * 0.54);
      tier3.add(swirl);
    }

    // Target stacked Y positions (flush with y = 0 reference line, zero gaps!)
    const targetY1 = h1 / 2;
    const targetY2 = h1 + h2 / 2;
    const targetY3 = h1 + h2 + h3 / 2;

    tier1.position.y = 6.6;
    tier2.position.y = 8.4;
    tier3.position.y = 10.2;

    cakeGroup.add(tier1, tier2, tier3);

    // Single Birthday Candle on top center (initially hidden until assembly, UNLIT!)
    const candleGroup = new THREE.Group();
    const candleHeight = 0.66;
    const candleBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.072, candleHeight, 24),
      new THREE.MeshStandardMaterial({
        color: '#fff4f8',
        roughness: 0.25
      })
    );
    candleGroup.add(candleBody);

    // Cute spiral rose stripe rings on candle
    for (let r = 0; r < 4; r++) {
      const stripe = new THREE.Mesh(
        new THREE.TorusGeometry(0.07, 0.012, 8, 24),
        new THREE.MeshStandardMaterial({ color: '#ff5c9e', roughness: 0.3 })
      );
      stripe.rotation.x = Math.PI / 2 + 0.25;
      stripe.position.y = -0.2 + r * 0.13;
      candleGroup.add(stripe);
    }

    // Dark unlit wick
    const wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.014, 0.11, 8),
      new THREE.MeshStandardMaterial({ color: '#2b1b18', roughness: 0.9 })
    );
    wick.position.y = candleHeight / 2 + 0.05;
    candleGroup.add(wick);

    // Realistic Flame Mesh + Warm Candle Light (hidden while !isLit)
    const flameGroup = new THREE.Group();
    flameGroup.position.set(0, candleHeight / 2 + 0.19, 0);
    flameGroup.visible = false;

    const outerFlame = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 16, 16),
      new THREE.MeshBasicMaterial({
        color: '#ff7b1c',
        transparent: true,
        opacity: 0.85
      })
    );
    outerFlame.scale.set(0.85, 2.1, 0.85);

    const innerFlame = new THREE.Mesh(
      new THREE.SphereGeometry(0.046, 14, 14),
      new THREE.MeshBasicMaterial({
        color: '#ffe96b'
      })
    );
    innerFlame.scale.set(0.75, 1.75, 0.75);
    innerFlame.position.y = -0.02;

    const coreFlame = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 12, 12),
      new THREE.MeshBasicMaterial({
        color: '#ffffff'
      })
    );
    coreFlame.position.y = -0.05;

    flameGroup.add(outerFlame, innerFlame, coreFlame);
    candleGroup.add(flameGroup);

    const candleLight = new THREE.PointLight('#ffaa38', 0, 7.5, 1.5);
    candleLight.position.set(0, candleHeight / 2 + 0.32, 0);
    candleGroup.add(candleLight);

    candleGroup.position.set(0, h1 + h2 + h3 + candleHeight / 2 - 0.01, 0);
    candleGroup.scale.set(0, 0, 0);
    cakeGroup.add(candleGroup);

    // 3D Sparkle Particle System (landing cream sparks, circular assembly burst, golden flame sparks)
    interface Spark3D {
      mesh: THREE.Mesh;
      vx: number;
      vy: number;
      vz: number;
      life: number;
      maxLife: number;
    }

    const sparks: Spark3D[] = [];
    const sparkGeo = new THREE.SphereGeometry(0.036, 8, 8);
    const sparkBaseColors = ['#fff5fa', '#ff94c4', '#ffd166', '#ffffff', '#ff85b8', '#ffd6ea', '#fff3b0', '#ff9f43'];
    const sparkMaterials = new Map<string, THREE.MeshBasicMaterial>();
    sparkBaseColors.forEach((col) => {
      sparkMaterials.set(
        col,
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 })
      );
    });

    const emitSparks = (
      x: number,
      y: number,
      z: number,
      count: number,
      colors: string[],
      speedScale = 1
    ) => {
      if (sparks.length > 140) return;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.8 + Math.random() * 2.2) * speedScale;
        const col = colors[Math.floor(Math.random() * colors.length)];
        const mat = (sparkMaterials.get(col) ?? new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 })).clone();
        const mesh = new THREE.Mesh(sparkGeo, mat);
        mesh.position.set(x, y, z);
        scene.add(mesh);
        sparks.push({
          mesh,
          vx: Math.cos(ang) * spd,
          vy: (0.4 + Math.random() * 1.8) * speedScale,
          vz: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.55
        });
      }
    };

    // Circular burst light ring upon full assembly
    const burstRing = new THREE.Mesh(
      new THREE.RingGeometry(0.3, 0.55, 48),
      new THREE.MeshBasicMaterial({
        color: '#ffe4f2',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0
      })
    );
    burstRing.rotation.x = Math.PI / 2;
    burstRing.position.y = h1 + h2 / 2;
    scene.add(burstRing);

    // Falling state machine for the 3 tiers
    const tierStates = [
      { mesh: tier1, targetY: targetY1, vy: 0, landed: false, active: true, radius: 1.48 },
      { mesh: tier2, targetY: targetY2, vy: 0, landed: false, active: false, radius: 1.1 },
      { mesh: tier3, targetY: targetY3, vy: 0, landed: false, active: false, radius: 0.76 }
    ];

    let allLanded = false;
    let assemblyFlashProgress = 0;
    let assembledNotified = false;
    let candleScale = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;
      const t = now / 1000;

      // Step falling layers one after another
      for (let i = 0; i < tierStates.length; i++) {
        const ts = tierStates[i];
        if (!ts.active) continue;

        if (!ts.landed) {
          ts.vy -= 18.5 * dt; // smooth realistic gravity
          ts.mesh.position.y += ts.vy * dt;

          if (ts.mesh.position.y <= ts.targetY) {
            ts.mesh.position.y = ts.targetY;
            if (Math.abs(ts.vy) > 2.2) {
              // Satisfying landing bounce + cream/pink sparkle splash
              ts.vy = -ts.vy * 0.28;
              soundEngine.playBubblePop();
              for (let s = 0; s < 18; s++) {
                const a = (Math.PI * 2 * s) / 18;
                emitSparks(
                  Math.cos(a) * ts.radius * 0.9,
                  ts.targetY - 0.15,
                  Math.sin(a) * ts.radius * 0.9,
                  1,
                  ['#fff5fa', '#ff94c4', '#ffd166'],
                  0.65
                );
              }
            } else {
              ts.vy = 0;
              ts.landed = true;
              if (i < tierStates.length - 1) {
                tierStates[i + 1].active = true;
              } else {
                allLanded = true;
                soundEngine.playChimeSuccess();
                emitSparks(
                  0,
                  targetY2,
                  0,
                  55,
                  ['#ffffff', '#ffd166', '#ff85b8', '#ffd6ea'],
                  1.55
                );
              }
            }
          }
        }
      }

      // Final Cake Formation Glow Burst & Candle Reveal
      if (allLanded) {
        assemblyFlashProgress = Math.min(1, assemblyFlashProgress + dt * 1.4);
        plateMat.opacity = Math.min(0.95, assemblyFlashProgress * 1.2);
        refLineMat.opacity = Math.max(0.28, 0.92 - assemblyFlashProgress * 0.55);

        if (assemblyFlashProgress < 1) {
          const ringScale = 1 + assemblyFlashProgress * 5.2;
          burstRing.scale.set(ringScale, ringScale, 1);
          (burstRing.material as THREE.MeshBasicMaterial).opacity =
            (1 - assemblyFlashProgress) * 0.75;
        } else {
          (burstRing.material as THREE.MeshBasicMaterial).opacity = 0;
        }

        candleScale = Math.min(1, candleScale + dt * 2.5);
        candleGroup.scale.setScalar(candleScale);

        if (candleScale >= 1 && !assembledNotified) {
          assembledNotified = true;
          onAssembledRef.current();
        }

        // Gentle luxurious 3D showcase rotation
        cakeGroup.rotation.y += dt * 0.25;
      }

      // Candle Flame & Warm Glow (ONLY when isLit === true)
      if (isLitRef.current && candleScale > 0.8) {
        flameGroup.visible = true;
        const flick1 = Math.sin(t * 24) * 0.08 + Math.cos(t * 17) * 0.06;
        const flick2 = Math.cos(t * 29) * 0.07;
        flameGroup.scale.set(1 + flick2 * 0.8, 1 + flick1 * 1.3, 1 + flick2 * 0.8);
        flameGroup.rotation.z = Math.sin(t * 15) * 0.08;
        candleLight.intensity = 3.2 + Math.sin(t * 21) * 0.45;

        // Golden sparkles surrounding the flame
        if (Math.random() < 0.35) {
          emitSparks(
            (Math.random() - 0.5) * 0.2,
            candleGroup.position.y + candleHeight / 2 + 0.22,
            (Math.random() - 0.5) * 0.2,
            1,
            ['#ffd166', '#fff3b0', '#ff9f43'],
            0.35
          );
        }
      } else {
        flameGroup.visible = false;
        candleLight.intensity = 0;
      }

      // Update 3D Sparkles
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          scene.remove(sp.mesh);
          (sp.mesh.material as THREE.Material).dispose();
          sparks.splice(i, 1);
          continue;
        }
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.vy -= 1.8 * dt;
        const p = sp.life / sp.maxLife;
        const mat = sp.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 1 - p;
        sp.mesh.scale.setScalar(1 - p * 0.6);
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      sparkMaterials.forEach((m) => m.dispose());
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="h-[340px] w-full sm:h-[420px]" />;
};
