import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TopicContent } from '../types';

interface MathChartProps {
  content: TopicContent;
}

const MathChart: React.FC<MathChartProps> = ({ content }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    if (content.chartType === 'none' || !content.chartData || content.chartData.length === 0) return;

    // --- Scene Setup ---
    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a); // Slate 950
    scene.fog = new THREE.FogExp2(0x0f172a, 0.03);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(8, 8, 12);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(5, 10, 5);
    scene.add(dirLight);
    
    const purpleLight = new THREE.PointLight(0x818cf8, 2, 20);
    purpleLight.position.set(-5, 5, 5);
    scene.add(purpleLight);

    // --- Helpers ---
    const gridHelper = new THREE.GridHelper(20, 20, 0x334155, 0x1e293b);
    scene.add(gridHelper);
    
    const axesHelper = new THREE.AxesHelper(2);
    scene.add(axesHelper);

    // --- Data processing ---
    const data = content.chartData;
    const chartType = content.chartType;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    data.forEach((d, i) => {
        const valX = typeof d.x === 'number' ? d.x : i;
        const valY = typeof d.y === 'number' ? d.y : 0;
        if (valX < minX) minX = valX;
        if (valX > maxX) maxX = valX;
        if (valY < minY) minY = valY;
        if (valY > maxY) maxY = valY;
    });

    if (minX === Infinity) { minX = 0; maxX = 10; } // Fallback
    if (minX === maxX) { minX -= 1; maxX += 1; }
    if (minY === maxY) { minY -= 1; maxY += 1; }
    
    if (chartType === 'bar') minY = Math.min(0, minY);

    const rangeX = maxX - minX;
    const rangeY = maxY - minY;

    const mapX = (v: number) => ((v - minX) / rangeX) * 12 - 6;
    const mapY = (v: number) => ((v - minY) / rangeY) * 6;

    const group = new THREE.Group();
    scene.add(group);

    if (chartType === 'bar') {
        const barWidthWorld = (12 / data.length) * 0.7; 
        const geometry = new THREE.BoxGeometry(barWidthWorld, 1, barWidthWorld);
        const material = new THREE.MeshStandardMaterial({ 
            color: 0x6366f1, 
            roughness: 0.2,
            metalness: 0.6
        });

        data.forEach((d, i) => {
            const valY = typeof d.y === 'number' ? d.y : 0;
            const h = mapY(valY);
            if (h <= 0.05) return;

            const mesh = new THREE.Mesh(geometry, material);
            const posX = ((i / (data.length - 1 || 1)) * 12) - 6;
            
            mesh.scale.y = h;
            mesh.position.set(posX, h / 2, 0);
            group.add(mesh);
        });

    } else if (chartType === 'scatter') {
        const geometry = new THREE.SphereGeometry(0.25, 16, 16);
        const material = new THREE.MeshStandardMaterial({ 
            color: 0x2dd4bf, 
            emissive: 0x0f766e, 
            emissiveIntensity: 0.5 
        });

        data.forEach((d, i) => {
            const valX = typeof d.x === 'number' ? d.x : i;
            const valY = typeof d.y === 'number' ? d.y : 0;
            const px = mapX(valX);
            const py = mapY(valY);

            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(px, py, 0);
            group.add(mesh);
        });

    } else if (chartType === 'line') {
        const points: THREE.Vector3[] = [];
        data.forEach((d, i) => {
            const valX = typeof d.x === 'number' ? d.x : i;
            const valY = typeof d.y === 'number' ? d.y : 0;
            points.push(new THREE.Vector3(mapX(valX), mapY(valY), 0));
        });

        if (points.length > 1) {
            const curve = new THREE.CatmullRomCurve3(points);
            const tubeGeo = new THREE.TubeGeometry(curve, Math.max(data.length * 4, 20), 0.08, 8, false);
            const tubeMat = new THREE.MeshStandardMaterial({ 
                color: 0xf472b6, 
                emissive: 0xbe185d, 
                emissiveIntensity: 0.2,
                roughness: 0.4 
            });
            const tube = new THREE.Mesh(tubeGeo, tubeMat);
            group.add(tube);
        }

        const pointGeo = new THREE.SphereGeometry(0.15, 8, 8);
        const pointMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        points.forEach(p => {
            const dot = new THREE.Mesh(pointGeo, pointMat);
            dot.position.copy(p);
            group.add(dot);
        });
    }

    let frameId = 0;
    const animate = () => {
        frameId = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
        if (!mountRef.current) return;
        const w = mountRef.current.clientWidth;
        const h = mountRef.current.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
        cancelAnimationFrame(frameId);
        window.removeEventListener('resize', handleResize);
        
        // Cleanup Three.js resources
        scene.traverse((object) => {
            if (object instanceof THREE.Mesh) {
                object.geometry.dispose();
                if (object.material instanceof THREE.Material) {
                    object.material.dispose();
                } else if (Array.isArray(object.material)) {
                    object.material.forEach((m: THREE.Material) => m.dispose());
                }
            }
        });
        
        if(mountRef.current && renderer.domElement) {
             mountRef.current.removeChild(renderer.domElement);
        }
        renderer.dispose();
    };
  }, [content]);

  if (content.chartType === 'none' || !content.chartData || content.chartData.length === 0) {
    return (
      <div className="w-full h-72 md:h-96 mt-6 bg-slate-900/50 p-4 rounded-xl border border-slate-700 border-dashed flex items-center justify-center">
        <p className="text-slate-500 italic">This concept is best understood through logic, not graphs.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-72 md:h-96 mt-6 bg-slate-900/50 p-4 rounded-xl border border-slate-700 shadow-inner flex flex-col">
       <div className="flex justify-between items-center mb-2 px-1">
            <h4 className="text-slate-400 text-sm uppercase tracking-widest">{content.chartLabel || "Visualization"}</h4>
            <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                 <span className="text-xs text-slate-500">3D Interactive</span>
            </div>
       </div>
      <div ref={mountRef} className="flex-1 w-full h-full rounded-lg overflow-hidden relative cursor-move" />
    </div>
  );
};

export default MathChart;