'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';

interface Plot3DEditorProps {
  width: number;
  depth: number;
  plotNumber: string;
  facing: string;
  price: number;
}

export function Plot3DEditor({ width, depth, plotNumber, facing, price }: Plot3DEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    plotMesh: THREE.Group;
    widthLabel: THREE.Sprite;
    depthLabel: THREE.Sprite;
    animationId: number;
  } | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Setup scene, camera, renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f4f8);
    scene.fog = new THREE.Fog(0xf0f4f8, 50, 150);

    const camera = new THREE.PerspectiveCamera(45, containerRef.current.clientWidth / containerRef.current.clientHeight, 0.1, 1000);
    camera.position.set(15, 12, 15);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    containerRef.current.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2.2;
    controls.minDistance = 5;
    controls.maxDistance = 50;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    scene.add(dirLight);

    // Ground plane
    const groundGeo = new THREE.PlaneGeometry(100, 100);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0xe8efe5, roughness: 0.9 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid
    const gridHelper = new THREE.GridHelper(100, 50, 0xcccccc, 0xe0e0e0);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    // Plot group
    const plotGroup = new THREE.Group();
    scene.add(plotGroup);

    // Animation loop
    const animate = () => {
      const id = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
      // Store animation id for cleanup
      if (sceneRef.current) sceneRef.current.animationId = id;
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (!containerRef.current) return;
      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    sceneRef.current = { scene, camera, renderer, controls, plotMesh: plotGroup, widthLabel: null as any, depthLabel: null as any, animationId: 0 };

    return () => {
      window.removeEventListener('resize', handleResize);
      if (sceneRef.current) {
        cancelAnimationFrame(sceneRef.current.animationId);
      }
      renderer.dispose();
      if (containerRef.current && containerRef.current.contains(renderer.domElement)) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update plot when dimensions change
  useEffect(() => {
    if (!sceneRef.current || width <= 0 || depth <= 0) return;
    const { scene, plotMesh, camera, controls } = sceneRef.current;

    // Clear previous plot objects
    while (plotMesh.children.length > 0) {
      const child = plotMesh.children[0];
      plotMesh.remove(child);
    }

    const plotHeight = 0.5;
    const scaleW = width / 10;
    const scaleD = depth / 10;

    // Main plot box
    const boxGeo = new THREE.BoxGeometry(scaleW, plotHeight, scaleD);
    const boxMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.7,
      roughness: 0.3,
      metalness: 0.1,
    });
    const box = new THREE.Mesh(boxGeo, boxMat);
    box.position.y = plotHeight / 2;
    box.castShadow = true;
    plotMesh.add(box);

    // Wireframe edges
    const edgesGeo = new THREE.EdgesGeometry(boxGeo);
    const edgesMat = new THREE.LineBasicMaterial({ color: 0x1d4ed8, linewidth: 2 });
    const edges = new THREE.LineSegments(edgesGeo, edgesMat);
    edges.position.y = plotHeight / 2;
    plotMesh.add(edges);

    // Boundary posts at corners
    const postGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.5, 8);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x1e40af });
    const corners = [
      [scaleW / 2, 0.75, scaleD / 2],
      [-scaleW / 2, 0.75, scaleD / 2],
      [scaleW / 2, 0.75, -scaleD / 2],
      [-scaleW / 2, 0.75, -scaleD / 2],
    ];
    corners.forEach(([x, y, z]) => {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(x, y, z);
      post.castShadow = true;
      plotMesh.add(post);
    });

    // Boundary lines between posts (like a fence)
    const fenceMat = new THREE.LineBasicMaterial({ color: 0x3b82f6 });
    const fencePoints = [
      new THREE.Vector3(-scaleW/2, 1.2, -scaleD/2),
      new THREE.Vector3(scaleW/2, 1.2, -scaleD/2),
      new THREE.Vector3(scaleW/2, 1.2, scaleD/2),
      new THREE.Vector3(-scaleW/2, 1.2, scaleD/2),
      new THREE.Vector3(-scaleW/2, 1.2, -scaleD/2),
    ];
    const fenceGeo = new THREE.BufferGeometry().setFromPoints(fencePoints);
    const fence = new THREE.Line(fenceGeo, fenceMat);
    plotMesh.add(fence);

    // Lower fence line
    const fencePointsLow = fencePoints.map(p => new THREE.Vector3(p.x, 0.3, p.z));
    const fenceGeoLow = new THREE.BufferGeometry().setFromPoints(fencePointsLow);
    const fenceLow = new THREE.Line(fenceGeoLow, fenceMat);
    plotMesh.add(fenceLow);

    // Compass for facing direction
    const compassGroup = new THREE.Group();
    // North arrow
    const arrowGeo = new THREE.ConeGeometry(0.15, 0.6, 8);
    const arrowMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
    const arrow = new THREE.Mesh(arrowGeo, arrowMat);
    arrow.position.set(0, 0.3, 0);
    compassGroup.add(arrow);
    // N label position
    compassGroup.position.set(0, 0.01, scaleD / 2 + 2);
    compassGroup.rotation.y = getFacingRotation(facing);
    plotMesh.add(compassGroup);

    // Shadow plane under the plot
    const shadowGeo = new THREE.PlaneGeometry(scaleW + 0.5, scaleD + 0.5);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.08,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.02;
    plotMesh.add(shadowPlane);

    // GSAP animation - scale up from 0
    plotMesh.scale.set(0.01, 0.01, 0.01);
    gsap.to(plotMesh.scale, {
      x: 1, y: 1, z: 1,
      duration: 0.8,
      ease: 'elastic.out(1, 0.5)',
    });

    // Smooth camera reposition when plot size changes significantly
    const maxDim = Math.max(scaleW, scaleD);
    const idealDistance = maxDim * 2.5;
    const idealPos = new THREE.Vector3(idealDistance * 0.7, idealDistance * 0.6, idealDistance * 0.7);
    gsap.to(camera.position, {
      x: idealPos.x,
      y: idealPos.y,
      z: idealPos.z,
      duration: 1.2,
      ease: 'power2.inOut',
      onUpdate: () => {
        controls.update();
      },
    });

  }, [width, depth, facing]);

  function getFacingRotation(facing: string): number {
    switch (facing?.toLowerCase()) {
      case 'east': return -Math.PI / 2;
      case 'west': return Math.PI / 2;
      case 'south': return Math.PI;
      case 'north': return 0;
      default: return 0;
    }
  }

  return (
    <div className="relative">
      <div ref={containerRef} className="w-full rounded-lg overflow-hidden border" style={{ minHeight: '400px' }} />
      {/* Overlay info */}
      <div className="absolute top-3 left-3 bg-background/90 backdrop-blur-sm rounded-lg px-3 py-2 text-xs space-y-1">
        <p className="font-semibold">{plotNumber || 'New Plot'}</p>
        <p>Width: {width} ft | Depth: {depth} ft</p>
        <p>Area: {(width * depth).toLocaleString()} sq ft</p>
        {price > 0 && <p className="font-medium text-primary">{'\u20B9'}{price.toLocaleString()}</p>}
      </div>
      <div className="absolute bottom-3 right-3 bg-background/90 backdrop-blur-sm rounded-lg px-3 py-2 text-xs text-muted-foreground">
        Drag to rotate | Scroll to zoom | Right-click to pan
      </div>
    </div>
  );
}
