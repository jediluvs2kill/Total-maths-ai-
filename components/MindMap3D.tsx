import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DayModule, MathTopic } from '../types';

interface MindMap3DProps {
  data: DayModule[];
  onSelectTopic: (day: DayModule, topic: MathTopic) => void;
}

const MindMap3D: React.FC<MindMap3DProps> = ({ data, onSelectTopic }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  useEffect(() => {
    if (!mountRef.current || data.length === 0) return;

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020617, 0.01); // Dark slate fog

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 2000);
    // Position camera to see the full horizontal timeline
    camera.position.set(0, 20, 100);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.5; 
    controls.autoRotate = true; 
    controls.autoRotateSpeed = 0.8;
    
    controls.minDistance = 20;
    controls.maxDistance = 180;
    
    // Limit vertical angle to maintain a "God's eye view" (mostly from above/front)
    controls.minPolarAngle = Math.PI / 6; // ~30 degrees
    controls.maxPolarAngle = Math.PI / 1.8; // ~100 degrees (slightly below horizon)

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0x404040, 2.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x818cf8, 2, 200);
    pointLight.position.set(0, 50, 50);
    scene.add(pointLight);

    // --- Starfield ---
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 3000;
    const starPosArray = new Float32Array(starCount * 3);
    for(let i = 0; i < starCount * 3; i++) {
        // Wider spread for horizontal layout
        starPosArray[i] = (Math.random() - 0.5) * 600; 
        starPosArray[i+1] = (Math.random() - 0.5) * 300; 
        starPosArray[i+2] = (Math.random() - 0.5) * 200; 
    }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPosArray, 3));
    const starMaterial = new THREE.PointsMaterial({ size: 0.2, color: 0xffffff, transparent: true, opacity: 0.6 });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);


    // --- Helpers ---
    const createLabel = (text: string, color: string = 'white', fontSize: number = 32, scale: number = 1) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        
        const font = `Bold ${fontSize}px Cinzel`;
        ctx.font = font;
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        const textHeight = fontSize * 1.4;
        
        // Add padding
        canvas.width = textWidth + 20;
        canvas.height = textHeight + 20;
        
        ctx.font = font;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'; // Slightly darker background
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.minFilter = THREE.LinearFilter;
        
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
        const sprite = new THREE.Sprite(spriteMaterial);
        
        // Scale proportionally based on texture size
        const ratio = canvas.width / canvas.height;
        sprite.scale.set(scale * ratio * 2, scale * 2, 1);
        return sprite;
    };

    // --- Curriculum Construction (Left-to-Right Timeline) ---
    const clickableObjects: THREE.Mesh[] = [];
    const userDataMap = new Map<string, { day: DayModule, topic?: MathTopic }>();
    
    const pivotGroup = new THREE.Group();
    scene.add(pivotGroup);

    const horizontalSpacing = 30; // Distance between days
    const pathPoints: THREE.Vector3[] = [];

    data.forEach((day, index) => {
        // Calculate position: Left to Right
        // Center the group by subtracting half the length
        const x = (index - (data.length - 1) / 2) * horizontalSpacing;
        // Add a gentle sine wave to Y for "Divine Flow"
        const y = Math.sin(index * 0.8) * 8; 
        const z = 0;

        const dayPos = new THREE.Vector3(x, y, z);
        pathPoints.push(dayPos);

        // Day Node
        const dayGeo = new THREE.SphereGeometry(1.5, 32, 32);
        const dayMat = new THREE.MeshPhysicalMaterial({ 
            color: 0x4f46e5, // Indigo 600
            emissive: 0x312e81, 
            emissiveIntensity: 0.5,
            metalness: 0.5,
            roughness: 0.2,
            clearcoat: 1.0
        });
        const dayMesh = new THREE.Mesh(dayGeo, dayMat);
        dayMesh.position.copy(dayPos);
        pivotGroup.add(dayMesh);

        // Day Label - Positioned clearly above
        const label = createLabel(`Day ${day.day}: ${day.theme}`, '#e0e7ff', 48, 3.5);
        if (label) {
            label.position.set(0, 5, 0); // Higher offset
            dayMesh.add(label);
        }

        // Topics Placement
        // Since the flow is Horizontal (X), we place topics in a ring around the node 
        // but tilted slightly so labels don't overlap the main path line.
        const baseOrbitRadius = 9;
        
        day.topics.forEach((topic, tIndex) => {
            const count = day.topics.length;
            
            const angle = (tIndex / count) * Math.PI * 2;
            
            // Parametric circle equation tilted slightly
            const tx = x + Math.cos(angle) * (baseOrbitRadius * 0.4); // Less spread on X to avoid overlap with next day
            const ty = y + Math.sin(angle) * baseOrbitRadius;
            const tz = z + Math.cos(angle + Math.PI/2) * (baseOrbitRadius * 0.5); // Add depth

            // Topic Node
            const topicGeo = new THREE.SphereGeometry(0.5, 16, 16);
            const topicMat = new THREE.MeshStandardMaterial({ 
                color: 0x94a3b8, // Slate 400
                emissive: 0xffffff,
                emissiveIntensity: 0.1
            });
            const topicMesh = new THREE.Mesh(topicGeo, topicMat);
            topicMesh.position.set(tx, ty, tz);
            pivotGroup.add(topicMesh);

            // Register interactions
            clickableObjects.push(topicMesh);
            userDataMap.set(topicMesh.uuid, { day, topic });

            // Connection Line to Day
            const connGeo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(x, y, z),
                new THREE.Vector3(tx, ty, tz)
            ]);
            const connMat = new THREE.LineBasicMaterial({ color: 0x6366f1, opacity: 0.2, transparent: true });
            const connLine = new THREE.Line(connGeo, connMat);
            pivotGroup.add(connLine);

            // Topic Label
            const tLabel = createLabel(topic.title, '#cbd5e1', 28, 1.5);
            if (tLabel) {
                // Push label outward from center
                const labelDir = new THREE.Vector3(tx - x, ty - y, tz - z).normalize();
                tLabel.position.set(0, 0, 0).addScaledVector(labelDir, 1.5); 
                // Always face camera
                topicMesh.add(tLabel);
            }
        });
    });

    // Create a smooth curve connecting the days (The Timeline)
    if (pathPoints.length > 1) {
        const curve = new THREE.CatmullRomCurve3(pathPoints);
        const tubeGeo = new THREE.TubeGeometry(curve, pathPoints.length * 10, 0.2, 8, false);
        const tubeMat = new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.4 });
        const tube = new THREE.Mesh(tubeGeo, tubeMat);
        pivotGroup.add(tube);
    }

    // --- Interaction ---
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onMouseClick = (event: MouseEvent) => {
        const rect = mountRef.current?.getBoundingClientRect();
        if(!rect) return;

        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(clickableObjects);

        if (intersects.length > 0) {
            const obj = intersects[0].object;
            const data = userDataMap.get(obj.uuid);
            if (data && data.topic) {
                onSelectTopic(data.day, data.topic);
            }
        }
    };

    const onMouseMove = (event: MouseEvent) => {
        const rect = mountRef.current?.getBoundingClientRect();
        if(!rect) return;

        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(clickableObjects);
        
        if (intersects.length > 0) {
             document.body.style.cursor = 'pointer';
             const obj = intersects[0].object;
             const data = userDataMap.get(obj.uuid);
             if (data?.topic) setHoveredNode(data.topic.title);
             
             // Highlight effect
             obj.scale.setScalar(2.0);
             if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
                 obj.material.emissive.setHex(0x6366f1);
                 obj.material.emissiveIntensity = 1;
             }
             controls.autoRotate = false; // Pause rotation when interacting

        } else {
             document.body.style.cursor = 'default';
             setHoveredNode(null);
             // Reset scales and colors
             clickableObjects.forEach(obj => {
                 obj.scale.setScalar(1);
                 if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
                     obj.material.emissive.setHex(0xffffff);
                     obj.material.emissiveIntensity = 0.1;
                 }
             });
             controls.autoRotate = true; // Resume rotation
        }
    }

    mountRef.current.addEventListener('click', onMouseClick);
    mountRef.current.addEventListener('mousemove', onMouseMove);

    // --- Animation Loop ---
    let frameId = 0;
    const animate = () => {
        frameId = requestAnimationFrame(animate);
        controls.update();
        // Slow horizontal pan of stars? Or just rotation
        stars.rotation.z += 0.0001; 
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

    // --- Cleanup ---
    return () => {
        cancelAnimationFrame(frameId);
        window.removeEventListener('resize', handleResize);
        if (mountRef.current) {
            mountRef.current.removeEventListener('click', onMouseClick);
            mountRef.current.removeEventListener('mousemove', onMouseMove);
            if (mountRef.current.contains(renderer.domElement)) {
                mountRef.current.removeChild(renderer.domElement);
            }
        }
        
        // Dispose geometries and materials
        scene.traverse((object) => {
            if (object instanceof THREE.Mesh) {
                object.geometry.dispose();
                if (object.material instanceof THREE.Material) object.material.dispose();
            }
        });
        renderer.dispose();
    };
  }, [data, onSelectTopic]);

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden">
        <div ref={mountRef} className="w-full h-full" />
        
        {/* Overlay UI */}
        <div className="absolute top-6 left-6 pointer-events-none">
            <h2 className="text-white font-serif text-3xl font-bold tracking-widest drop-shadow-lg opacity-80">
                THE COSMOS OF REASON
            </h2>
            <p className="text-indigo-300 text-sm mt-2 opacity-80 max-w-md">
                Drag to explore the timeline. Click a star (topic) to begin.
            </p>
        </div>

        {hoveredNode && (
            <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 pointer-events-none">
                <div className="bg-slate-900/80 backdrop-blur border border-indigo-500/50 px-4 py-2 rounded-full text-white font-serif tracking-wider animate-fade-in shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                    {hoveredNode}
                </div>
            </div>
        )}
    </div>
  );
};

export default MindMap3D;