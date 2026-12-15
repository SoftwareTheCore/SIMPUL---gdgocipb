import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive 3D node-network ("Simpul") background powered by Three.js.
 * Reacts smoothly to scroll progress and pointer movement while respecting
 * prefers-reduced-motion.
 */
export default function SimpulThreeCanvas() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      100
    );
    camera.position.z = 16;

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Node network (Simpul)
    const nodeCount = window.innerWidth < 768 ? 38 : 68;
    const spreadX = window.innerWidth < 768 ? 11 : 18;
    const spreadY = 12;
    const spreadZ = 9;

    const positions = new Float32Array(nodeCount * 3);
    const velocities = [];
    const colors = new Float32Array(nodeCount * 3);

    const palette = [
      new THREE.Color('#0068bd'),
      new THREE.Color('#08254d'),
      new THREE.Color('#f97352'),
    ];

    for (let i = 0; i < nodeCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * spreadX;
      positions[i * 3 + 1] = (Math.random() - 0.5) * spreadY;
      positions[i * 3 + 2] = (Math.random() - 0.5) * spreadZ;

      velocities.push({
        x: (Math.random() - 0.5) * 0.008,
        y: (Math.random() - 0.5) * 0.008,
        z: (Math.random() - 0.5) * 0.005,
      });

      const color = i % 7 === 0 ? palette[2] : palette[i % 2];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pointsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pointsMaterial = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
    });

    const pointsMesh = new THREE.Points(pointsGeometry, pointsMaterial);
    rootGroup.add(pointsMesh);

    // 2. Connecting edges between nearby nodes
    const maxSegments = nodeCount * 8;
    const linePositions = new Float32Array(maxSegments * 6);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));

    const lineMaterial = new THREE.LineBasicMaterial({
      color: '#0068bd',
      transparent: true,
      opacity: 0.14,
    });

    const linesMesh = new THREE.LineSegments(lineGeometry, lineMaterial);
    rootGroup.add(linesMesh);

    // 3. Subtle central intertwined knot ("Simpul")
    const knotGeometry = new THREE.TorusKnotGeometry(3.2, 0.75, 96, 14, 2, 3);
    const knotMaterial = new THREE.MeshBasicMaterial({
      color: '#0068bd',
      wireframe: true,
      transparent: true,
      opacity: 0.075,
    });
    const knotMesh = new THREE.Mesh(knotGeometry, knotMaterial);
    knotMesh.position.set(window.innerWidth < 768 ? 0 : 4.2, 0.3, -2.5);
    rootGroup.add(knotMesh);

    const updateConnections = () => {
      const posAttr = pointsGeometry.getAttribute('position');
      const arr = posAttr.array;
      const thresholdSq = 3.4 * 3.4;
      let lineIndex = 0;

      for (let i = 0; i < nodeCount; i += 1) {
        const ix = i * 3;
        for (let j = i + 1; j < nodeCount; j += 1) {
          if (lineIndex >= maxSegments) break;
          const jx = j * 3;
          const dx = arr[ix] - arr[jx];
          const dy = arr[ix + 1] - arr[jx + 1];
          const dz = arr[ix + 2] - arr[jx + 2];
          if (dx * dx + dy * dy + dz * dz < thresholdSq) {
            const offset = lineIndex * 6;
            linePositions[offset] = arr[ix];
            linePositions[offset + 1] = arr[ix + 1];
            linePositions[offset + 2] = arr[ix + 2];
            linePositions[offset + 3] = arr[jx];
            linePositions[offset + 4] = arr[jx + 1];
            linePositions[offset + 5] = arr[jx + 2];
            lineIndex += 1;
          }
        }
      }

      lineGeometry.setDrawRange(0, lineIndex * 2);
      lineGeometry.getAttribute('position').needsUpdate = true;
    };

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (e) => {
      pointer.targetX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.targetY = -(e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    updateConnections();

    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    }

    let rafId = 0;
    const animate = () => {
      if (prefersReducedMotion) return;

      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const scrollProgress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);

      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;

      const posAttr = pointsGeometry.getAttribute('position');
      const arr = posAttr.array;
      const halfX = spreadX / 2;
      const halfY = spreadY / 2;
      const halfZ = spreadZ / 2;

      for (let i = 0; i < nodeCount; i += 1) {
        const idx = i * 3;
        arr[idx] += velocities[i].x;
        arr[idx + 1] += velocities[i].y;
        arr[idx + 2] += velocities[i].z;

        if (arr[idx] > halfX || arr[idx] < -halfX) velocities[i].x *= -1;
        if (arr[idx + 1] > halfY || arr[idx + 1] < -halfY) velocities[i].y *= -1;
        if (arr[idx + 2] > halfZ || arr[idx + 2] < -halfZ) velocities[i].z *= -1;
      }
      posAttr.needsUpdate = true;
      updateConnections();

      rootGroup.rotation.y = pointer.x * 0.14 + scrollProgress * 0.65;
      rootGroup.rotation.x = pointer.y * 0.1 + scrollProgress * 0.25;

      knotMesh.rotation.x += 0.0018;
      knotMesh.rotation.y += 0.0024;
      knotMesh.position.y = 0.3 - scrollProgress * 2.2;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      knotGeometry.dispose();
      knotMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="lp-three-bg" aria-hidden="true" />;
}
