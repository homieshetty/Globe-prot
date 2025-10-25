import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const mockProjects = [
  { id: 1, title: 'Project 1', image: '/Images/1.jpg' },
  { id: 2, title: 'Project 2', image: '/Images/2.jpg' },
  { id: 3, title: 'Project 3', image: '/Images/3.jpg' },
  { id: 4, title: 'Project 4', image: '/Images/4.jpg' },
  { id: 5, title: 'Project 5', image: '/Images/5.jpg' },
  { id: 6, title: 'Project 6', image: '/Images/6.jpg' },
  { id: 7, title: 'Project 7', image: '/Images/7.jpg' },
  { id: 8, title: 'Project 8', image: '/Images/8.jpg' },
  { id: 9, title: 'Project 9', image: '/Images/9.jpg' },
  { id: 10, title: 'Project 10', image: '/Images/10.jpg' },
];

const WorkingGlobe = () => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const meshesRef = useRef([]);
  const rotationRef = useRef({ x: 0, y: 0 });
  const targetRotationRef = useRef({ x: 0, y: 0 });
  const autoRotationRef = useRef(0);
  const isManualDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const manualRotationOffsetRef = useRef({ x: 0, y: 0 });
  
  const [isInside, setIsInside] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [centeredCard, setCenteredCard] = useState(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = isInside ? 0 : 15;
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Create sphere of images
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    const angleIncrement = Math.PI * 2 * goldenRatio;
    const radius = isInside ? 8 : 5;
    const meshes = [];

    const textureLoader = new THREE.TextureLoader();

    mockProjects.forEach((project, i) => {
      const t = i / mockProjects.length;
      const inclination = Math.acos(1 - 2 * t);
      const azimuth = angleIncrement * i;

      const x = radius * Math.sin(inclination) * Math.cos(azimuth);
      const y = radius * Math.sin(inclination) * Math.sin(azimuth);
      const z = radius * Math.cos(inclination);

      const geometry = new THREE.PlaneGeometry(isInside ? 1.2 : 0.8, isInside ? 1.5 : 1);
      
      textureLoader.load(
        project.image,
        (texture) => {
          const material = new THREE.MeshBasicMaterial({ 
            map: texture,
            side: THREE.DoubleSide
          });
          const mesh = new THREE.Mesh(geometry, material);
          mesh.position.set(x, y, z);
          mesh.lookAt(0, 0, 0);
          mesh.userData = { project, index: i };
          scene.add(mesh);
          meshes.push(mesh);
        },
        undefined,
        () => {
          const material = new THREE.MeshBasicMaterial({ 
            color: 0xcccccc,
            side: THREE.DoubleSide
          });
          const mesh = new THREE.Mesh(geometry, material);
          mesh.position.set(x, y, z);
          mesh.lookAt(0, 0, 0);
          mesh.userData = { project, index: i };
          scene.add(mesh);
          meshes.push(mesh);
        }
      );
    });

    meshesRef.current = meshes;

    // Mouse event handlers
    const onDoubleClick = (e) => {
      if (isInside) {
        isManualDraggingRef.current = true;
        dragStartRef.current = { x: e.clientX, y: e.clientY };
        console.log('Manual dragging started');
      }
    };

    const onMouseMove = (e) => {
      if (isInside && isManualDraggingRef.current) {
        const deltaX = e.clientX - dragStartRef.current.x;
        const deltaY = e.clientY - dragStartRef.current.y;
        
        manualRotationOffsetRef.current.y += deltaX * 0.005;
        manualRotationOffsetRef.current.x += deltaY * 0.005;
        
        targetRotationRef.current.y = autoRotationRef.current + manualRotationOffsetRef.current.y;
        targetRotationRef.current.x = manualRotationOffsetRef.current.x;
        
        dragStartRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseUp = () => {
      isManualDraggingRef.current = false;
    };

    // Click handler with improved raycasting
    const onClick = (e) => {
      console.log('Click detected!');
      console.log('isInside state:', isInside);
      
      if (!isInside) {
        console.log('Entering inside view');
        setIsInside(true);
      } else {
        // Only process clicks when not manually dragging
        if (!isManualDraggingRef.current) {
          console.log('Inside view - checking for card clicks');
          console.log('Number of meshes available:', meshesRef.current.length);
          
          // Get mouse position relative to the renderer
          const rect = renderer.domElement.getBoundingClientRect();
          const mouse = new THREE.Vector2();
          mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          
          console.log('Mouse coordinates:', mouse);
          
          // Raycasting
          const raycaster = new THREE.Raycaster();
          raycaster.setFromCamera(mouse, camera);
          
          const intersects = raycaster.intersectObjects(meshesRef.current);
          console.log('Intersections found:', intersects.length);
          
          if (intersects.length > 0) {
            // Sort by distance to get the closest intersection
            intersects.sort((a, b) => a.distance - b.distance);
            const clickedMesh = intersects[0].object;
            console.log('Clicked on project:', clickedMesh.userData.project);
            setSelectedProject(clickedMesh.userData.project);
            setCenteredCard(clickedMesh); // Store the clicked card for centering
          } else {
            console.log('No card was clicked');
          }
        }
      }
    };

    // Add event listeners
    renderer.domElement.addEventListener('dblclick', onDoubleClick);
    renderer.domElement.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('mouseup', onMouseUp);
    renderer.domElement.addEventListener('click', onClick);

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);

      // Smooth rotation
      rotationRef.current.x += (targetRotationRef.current.x - rotationRef.current.x) * 0.05;
      rotationRef.current.y += (targetRotationRef.current.y - rotationRef.current.y) * 0.05;

      // Auto-rotation (only when not manually dragging)
      if (!isManualDraggingRef.current) {
        autoRotationRef.current += 0.0005; // Slower rotation
        targetRotationRef.current.y = autoRotationRef.current + manualRotationOffsetRef.current.y;
      }

      scene.rotation.x = rotationRef.current.x;
      scene.rotation.y = rotationRef.current.y;

      renderer.render(scene, camera);
    };

    animate();

    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('dblclick', onDoubleClick);
      renderer.domElement.removeEventListener('mousemove', onMouseMove);
      renderer.domElement.removeEventListener('mouseup', onMouseUp);
      renderer.domElement.removeEventListener('click', onClick);
      
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      meshes.forEach(mesh => {
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (mesh.material.map) mesh.material.map.dispose();
          mesh.material.dispose();
        }
      });
      
      renderer.dispose();
    };
  }, [isInside]);

  // Update camera position when entering/exiting inside view
  useEffect(() => {
    if (cameraRef.current) {
      if (isInside) {
        cameraRef.current.position.z = 0;
      } else {
        cameraRef.current.position.z = 15;
        setSelectedProject(null); // Clear selection when exiting
        // Reset manual rotation when exiting
        manualRotationOffsetRef.current = { x: 0, y: 0 };
      }
    }
  }, [isInside]);

  // Center the selected card
  useEffect(() => {
    if (centeredCard && sceneRef.current && isInside) {
      console.log('Centering card:', centeredCard.userData.project.title);
      
      // Get the position of the selected card
      const cardPosition = centeredCard.position.clone();
      
      // Calculate the rotation needed to center this card
      // We want to rotate the scene so that this card faces the camera (0,0,0) from inside
      const targetRotationY = Math.atan2(cardPosition.x, cardPosition.z);
      const targetRotationX = Math.asin(-cardPosition.y / cardPosition.length());
      
      // Apply the rotation to center the card
      // We'll animate this rotation for a smooth transition
      const startRotationX = sceneRef.current.rotation.x;
      const startRotationY = sceneRef.current.rotation.y;
      const startTime = Date.now();
      const duration = 500; // 500ms animation
      
      const animateRotation = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease out function for smooth animation
        const ease = 1 - Math.pow(1 - progress, 3);
        
        if (sceneRef.current) {
          sceneRef.current.rotation.x = startRotationX + (targetRotationX - startRotationX) * ease;
          sceneRef.current.rotation.y = startRotationY + (targetRotationY - startRotationY) * ease;
        }
        
        if (progress < 1) {
          requestAnimationFrame(animateRotation);
        } else {
          // After rotation is complete, move the card to the front
          if (centeredCard) {
            // Position the card in front of the camera (at z = -2)
            // We need to apply the inverse of the current scene rotation to position it correctly
            const inverseRotationX = -(startRotationX + (targetRotationX - startRotationX));
            const inverseRotationY = -(startRotationY + (targetRotationY - startRotationY));
            
            // Move the card to a position in front of the viewer
            centeredCard.position.set(0, 0, -2);
            
            // Reset the rotation of the card so it faces the camera
            centeredCard.rotation.set(0, 0, 0);
          }
        }
      };
      
      animateRotation();
    }
    
    // Reset card position when no card is selected
    if (!centeredCard && meshesRef.current) {
      // Reset all cards to their original positions on the sphere
      meshesRef.current.forEach((mesh, index) => {
        const project = mesh.userData.project;
        const i = index;
        const t = i / mockProjects.length;
        const inclination = Math.acos(1 - 2 * t);
        const azimuth = (Math.PI * 2 * (1 + Math.sqrt(5)) / 2) * i;
        const radius = 8; // Inside view radius
        
        const x = radius * Math.sin(inclination) * Math.cos(azimuth);
        const y = radius * Math.sin(inclination) * Math.sin(azimuth);
        const z = radius * Math.cos(inclination);
        
        mesh.position.set(x, y, z);
        mesh.lookAt(0, 0, 0); // Make sure cards face the center
      });
    }
  }, [centeredCard, isInside]);

  const handleOverlayClick = () => {
    setIsInside(false);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <div 
        ref={mountRef} 
        className="w-full h-full"
        style={{ 
          cursor: isInside && isManualDraggingRef.current ? 'grabbing' : 'default'
        }}
      />
      
      {/* Debug button */}
      <button 
        onClick={() => setIsInside(!isInside)}
        style={{ 
          position: 'fixed', 
          top: '10px', 
          left: '10px', 
          zIndex: 1000,
          padding: '10px',
          backgroundColor: 'red',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}
      >
        Toggle View (Current: {isInside ? 'Inside' : 'Outside'})
      </button>

      {isInside && (
        <>
          <div 
            className="fixed inset-0 bg-white bg-opacity-95 pointer-events-auto cursor-pointer z-40"
            onClick={handleOverlayClick}
          >
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-sm text-gray-500">
              Move cursor to rotate • Double-click and drag for precise control
            </div>
          </div>
          
          <div 
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full bg-black text-white flex items-center justify-center text-xl font-normal cursor-pointer z-50 transition-all duration-300 hover:bg-gray-900 hover:scale-105 shadow-2xl pointer-events-auto"
            onClick={(e) => e.stopPropagation()}
          >
            Join
          </div>
        </>
      )}

      {selectedProject && isInside && (
        <div 
          className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-2xl z-50 min-w-96 max-w-md overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <button 
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white flex items-center justify-center text-2xl text-gray-700 shadow-md hover:bg-gray-100 hover:scale-110 transition-all z-10"
            onClick={() => setSelectedProject(null)}
          >
            ×
          </button>
          <img src={selectedProject.image} alt={selectedProject.title} className="w-full h-60 object-cover" />
          <div className="flex flex-col items-center text-center p-6">
            <h3 className="text-xl font-medium text-gray-800 mb-2">{selectedProject.title}</h3>
            <p className="text-sm text-gray-600 mb-6">View project details</p>
            <button 
              className="w-32 px-6 py-3 bg-black text-white rounded font-medium hover:bg-gray-800 transition-all"
              onClick={() => setSelectedProject(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkingGlobe;