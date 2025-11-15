import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const GalaxyBackground = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      return undefined;
    }

    const target = mountRef.current;

    const getSize = () => {
      if (!target) return { width: window.innerWidth, height: window.innerHeight };
      const { width, height } = target.getBoundingClientRect();
      return {
        width: width || window.innerWidth,
        height: height || window.innerHeight,
      };
    };

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const initialSize = getSize();
    renderer.setSize(initialSize.width, initialSize.height);
    renderer.setClearColor(0x000000, 0);
    target.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x02050d, 0.08);

    const camera = new THREE.PerspectiveCamera(55, initialSize.width / initialSize.height, 0.1, 100);
    camera.position.z = 7;

    const particleCount = 3500;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const color = new THREE.Color();

    for (let i = 0; i < particleCount; i += 1) {
      const i3 = i * 3;
      const radius = Math.random() * 6 + 1;
      const angle = Math.random() * Math.PI * 2;
      const height = (Math.random() - 0.5) * 3;

      positions[i3] = Math.cos(angle) * radius;
      positions[i3 + 1] = height;
      positions[i3 + 2] = Math.sin(angle) * radius;

      color.setHSL(0.57 + Math.random() * 0.1, 0.7, 0.55 + Math.random() * 0.2);
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.025,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const stars = new THREE.Points(geometry, material);
    scene.add(stars);

    const haloGeometry = new THREE.RingGeometry(2, 7, 64);
    const haloMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#0c7fb6'),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.08,
    });
    const halo = new THREE.Mesh(haloGeometry, haloMaterial);
    halo.rotation.x = Math.PI / 2;
    scene.add(halo);

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      stars.rotation.y += 0.00045;
      stars.rotation.x += 0.0001;
      halo.rotation.z += 0.0002;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      const { width, height } = getSize();
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      material.dispose();
      haloGeometry.dispose();
      haloMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="galaxy-layer pointer-events-none" aria-hidden="true" />;
};
