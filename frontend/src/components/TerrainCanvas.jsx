import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive 3D terraced farmland contour mesh rendered via Three.js.
 * Respects prefers-reduced-motion and cleans up WebGL resources on unmount.
 */
export default function TerrainCanvas() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer;
    let frameId;

    try {
      const width = container.clientWidth || 640;
      const height = container.clientHeight || 260;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 6.2, 9.5);
      camera.lookAt(0, 0, 0);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);

      const geometry = new THREE.PlaneGeometry(18, 12, 42, 28);
      geometry.rotateX(-Math.PI / 2.2);

      const pos = geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const elevation =
          Math.sin(x * 0.45) * 0.65 +
          Math.cos(z * 0.55) * 0.55 +
          Math.sin((x + z) * 0.3) * 0.4;
        // Subtle agricultural terrace stepping
        const terraced = Math.round(elevation * 4) / 4;
        pos.setY(i, terraced * 0.85);
      }
      geometry.computeVertexNormals();

      const wireframeMaterial = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        wireframe: true,
        transparent: true,
        opacity: 0.28,
      });
      const terrain = new THREE.Mesh(geometry, wireframeMaterial);
      scene.add(terrain);

      const pointsMaterial = new THREE.PointsMaterial({
        color: 0xfbbf24,
        size: 0.08,
        transparent: true,
        opacity: 0.55,
      });
      const points = new THREE.Points(geometry, pointsMaterial);
      scene.add(points);

      let mouseX = 0;
      let mouseY = 0;

      const onPointerMove = (e) => {
        const rect = container.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.5;
        mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.3;
      };
      container.addEventListener('pointermove', onPointerMove);

      const onResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 640;
        const h = container.clientHeight || 260;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      let t = 0;
      const renderLoop = () => {
        if (!prefersReducedMotion) {
          t += 0.004;
          terrain.rotation.y = Math.sin(t) * 0.12 + mouseX * 0.35;
          points.rotation.y = terrain.rotation.y;
          terrain.rotation.x = mouseY * 0.2;
          points.rotation.x = terrain.rotation.x;
        }
        renderer.render(scene, camera);
        if (!prefersReducedMotion) {
          frameId = requestAnimationFrame(renderLoop);
        }
      };
      renderLoop();

      return () => {
        if (frameId) cancelAnimationFrame(frameId);
        container.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        geometry.dispose();
        wireframeMaterial.dispose();
        pointsMaterial.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      return undefined;
    }
  }, []);

  return <div ref={containerRef} className="absolute inset-0 pointer-events-auto" aria-hidden="true" />;
}
