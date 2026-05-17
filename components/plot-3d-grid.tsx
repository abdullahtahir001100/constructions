'use client';

import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';

interface Plot3DGridProps {
  plots: Array<{
    id: string;
    number: string;
    status: string;
    price: number;
    area: number;
  }>;
  onSelectPlot: (id: string) => void;
}

const STATUS_COLORS: Record<string, number> = {
  available: 0x10b981,
  sold: 0x3b82f6,
  reserved: 0xf59e0b,
  'under-construction': 0xf97316,
};

const STATUS_HEX: Record<string, string> = {
  available: '#10b981',
  sold: '#3b82f6',
  reserved: '#f59e0b',
  'under-construction': '#f97316',
};

function createTextSprite(text: string, color: string = '#ffffff', fontSize: number = 64): THREE.Sprite {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  canvas.width = 256;
  canvas.height = 128;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.font = `bold ${fontSize}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Shadow
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 1;

  ctx.fillStyle = color;
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.4, 0.7, 1);
  return sprite;
}

export function Plot3DGrid({ plots, onSelectPlot }: Plot3DGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    raycaster: THREE.Raycaster;
    mouse: THREE.Vector2;
    boxes: THREE.Mesh[];
    boxPlotMap: Map<THREE.Mesh, string>;
    hoveredBox: THREE.Mesh | null;
    animationId: number;
  } | null>(null);

  const handleClick = useCallback((id: string) => {
    onSelectPlot(id);
  }, [onSelectPlot]);

  useEffect(() => {
    if (!containerRef.current || plots.length === 0) return;

    const container = containerRef.current;

    // Setup scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.fog = new THREE.FogExp2(0x0f172a, 0.012);

    // Camera
    const aspect = container.clientWidth / container.clientHeight;
    const camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 1000);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2.1;
    controls.minDistance = 5;
    controls.maxDistance = 100;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x4488ff, 0.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight.position.set(20, 40, 20);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 100;
    dirLight.shadow.camera.left = -30;
    dirLight.shadow.camera.right = 30;
    dirLight.shadow.camera.top = 30;
    dirLight.shadow.camera.bottom = -30;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x88aaff, 0.3);
    fillLight.position.set(-10, 10, -10);
    scene.add(fillLight);

    // Ground plane
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.85,
      metalness: 0.1,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid helper
    const gridHelper = new THREE.GridHelper(100, 50, 0x334155, 0x1e293b);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    // Raycaster for click detection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    // Compute grid layout
    const cols = Math.ceil(Math.sqrt(plots.length));
    const rows = Math.ceil(plots.length / cols);
    const spacing = 2.5;
    const boxWidth = 1.5;
    const boxDepth = 1.5;

    // Find min/max price for height mapping
    const prices = plots.map(p => p.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice || 1;

    const boxes: THREE.Mesh[] = [];
    const boxPlotMap = new Map<THREE.Mesh, string>();

    plots.forEach((plot, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = (col - (cols - 1) / 2) * spacing;
      const z = (row - (rows - 1) / 2) * spacing;

      // Height proportional to price (0.5 to 4.0 range)
      const normalizedPrice = (plot.price - minPrice) / priceRange;
      const boxHeight = 0.5 + normalizedPrice * 3.5;

      const statusColor = STATUS_COLORS[plot.status] || 0x6b7280;

      // Main box
      const geo = new THREE.BoxGeometry(boxWidth, boxHeight, boxDepth);
      const mat = new THREE.MeshStandardMaterial({
        color: statusColor,
        roughness: 0.35,
        metalness: 0.2,
        emissive: statusColor,
        emissiveIntensity: 0.15,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, boxHeight / 2, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Store original y for animation
      mesh.userData = { targetY: boxHeight / 2, boxHeight, plotId: plot.id };
      mesh.position.y = -boxHeight; // Start below ground for animation

      scene.add(mesh);
      boxes.push(mesh);
      boxPlotMap.set(mesh, plot.id);

      // Wireframe edges
      const edgesGeo = new THREE.EdgesGeometry(geo);
      const edgesMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.15 });
      const edges = new THREE.LineSegments(edgesGeo, edgesMat);
      edges.position.set(x, boxHeight / 2, z);
      scene.add(edges);
      edges.userData = { targetY: boxHeight / 2, boxHeight };
      edges.position.y = -boxHeight;

      // Label sprite above box
      const labelColor = STATUS_HEX[plot.status] || '#6b7280';
      const label = createTextSprite(plot.number, labelColor, 48);
      label.position.set(x, boxHeight + 0.7, z);
      scene.add(label);
      label.userData = { targetY: boxHeight + 0.7, boxHeight };
      label.position.y = -boxHeight;

      // Glowing base ring
      const ringGeo = new THREE.RingGeometry(boxWidth * 0.55, boxWidth * 0.65, 4);
      const ringMat = new THREE.MeshBasicMaterial({
        color: statusColor,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.rotation.z = Math.PI / 4;
      ring.position.set(x, 0.02, z);
      scene.add(ring);
    });

    // Position camera to see all plots
    const gridWidth = cols * spacing;
    const gridDepth = rows * spacing;
    const maxDim = Math.max(gridWidth, gridDepth);
    const cameraDistance = maxDim * 1.2;
    camera.position.set(cameraDistance * 0.6, cameraDistance * 0.5, cameraDistance * 0.6);
    controls.target.set(0, 1, 0);
    controls.update();

    // GSAP animation - boxes rise from ground
    const allObjects = scene.children.filter(
      (obj) => obj.userData && typeof obj.userData.targetY === 'number'
    );
    allObjects.forEach((obj, i) => {
      const targetY = obj.userData.targetY;
      gsap.to(obj.position, {
        y: targetY,
        duration: 1.0,
        delay: 0.05 * i + 0.3,
        ease: 'back.out(1.4)',
      });
    });

    // Hover state
    let hoveredBox: THREE.Mesh | null = null;
    const originalEmissiveIntensities = new Map<THREE.Mesh, number>();
    boxes.forEach(box => {
      originalEmissiveIntensities.set(box, (box.material as THREE.MeshStandardMaterial).emissiveIntensity);
    });

    // Mouse move handler for hover
    const onMouseMove = (event: MouseEvent) => {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(boxes);

      if (hoveredBox && hoveredBox !== (intersects[0]?.object as THREE.Mesh)) {
        // Reset previous hover
        const mat = hoveredBox.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = originalEmissiveIntensities.get(hoveredBox) || 0.15;
        hoveredBox.scale.set(1, 1, 1);
        hoveredBox = null;
        container.style.cursor = 'default';
      }

      if (intersects.length > 0) {
        const hitBox = intersects[0].object as THREE.Mesh;
        if (boxes.includes(hitBox)) {
          hoveredBox = hitBox;
          const mat = hitBox.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = 0.5;
          hitBox.scale.set(1.05, 1.05, 1.05);
          container.style.cursor = 'pointer';
        }
      }
    };

    // Click handler
    const onClick = (event: MouseEvent) => {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(boxes);

      if (intersects.length > 0) {
        const hitBox = intersects[0].object as THREE.Mesh;
        const plotId = boxPlotMap.get(hitBox);
        if (plotId) {
          handleClick(plotId);
        }
      }
    };

    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('click', onClick);

    // Animation loop
    const animate = () => {
      const id = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
      if (sceneRef.current) sceneRef.current.animationId = id;
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    sceneRef.current = {
      scene,
      camera,
      renderer,
      controls,
      raycaster,
      mouse,
      boxes,
      boxPlotMap,
      hoveredBox: null,
      animationId: 0,
    };

    return () => {
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('click', onClick);
      if (sceneRef.current) {
        cancelAnimationFrame(sceneRef.current.animationId);
      }
      renderer.dispose();
      if (container && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [plots, handleClick]);

  return (
    <div className="relative">
      <div ref={containerRef} className="w-full rounded-lg overflow-hidden border border-slate-700" style={{ minHeight: '500px' }} />
      {/* Legend */}
      <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-sm rounded-lg px-3 py-2 text-xs space-y-1 border border-slate-700/50">
        <p className="font-semibold text-slate-200 mb-1">Status Legend</p>
        {Object.entries(STATUS_HEX).map(([status, color]) => (
          <div key={status} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
            <span className="text-slate-300 capitalize">{status.replace('-', ' ')}</span>
          </div>
        ))}
      </div>
      {/* Info overlay */}
      <div className="absolute bottom-3 right-3 bg-slate-900/90 backdrop-blur-sm rounded-lg px-3 py-2 text-xs text-slate-400 border border-slate-700/50">
        Drag to rotate | Scroll to zoom | Click a plot to view details
      </div>
      {/* Height info */}
      <div className="absolute top-3 right-3 bg-slate-900/90 backdrop-blur-sm rounded-lg px-3 py-2 text-xs text-slate-400 border border-slate-700/50">
        <p>Height = Price</p>
        <p>Taller = More Expensive</p>
      </div>
    </div>
  );
}
