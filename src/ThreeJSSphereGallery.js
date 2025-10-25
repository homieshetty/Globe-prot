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
  { id: 11, title: 'Project 11', image: '/Images/11.jpg' },
  { id: 12, title: 'Project 12', image: '/Images/12.jpg' },
  { id: 13, title: 'Project 13', image: '/Images/13.jpg' },
  { id: 14, title: 'Project 14', image: '/Images/14.jpg' },
  { id: 15, title: 'Project 15', image: '/Images/15.jpg' },
  { id: 16, title: 'Project 16', image: '/Images/16.jpg' },
  { id: 17, title: 'Project 17', image: '/Images/17.jpg' },
  { id: 18, title: 'Project 18', image: '/Images/18.jpg' },
  // Repeating images to fill 60 projects
  { id: 19, title: 'Project 19', image: '/Images/1.jpg' },
  { id: 20, title: 'Project 20', image: '/Images/2.jpg' },
  { id: 21, title: 'Project 21', image: '/Images/3.jpg' },
  { id: 22, title: 'Project 22', image: '/Images/4.jpg' },
  { id: 23, title: 'Project 23', image: '/Images/5.jpg' },
  { id: 24, title: 'Project 24', image: '/Images/6.jpg' },
  { id: 25, title: 'Project 25', image: '/Images/7.jpg' },
  { id: 26, title: 'Project 26', image: '/Images/8.jpg' },
  { id: 27, title: 'Project 27', image: '/Images/9.jpg' },
  { id: 28, title: 'Project 28', image: '/Images/10.jpg' },
  { id: 29, title: 'Project 29', image: '/Images/11.jpg' },
  { id: 30, title: 'Project 30', image: '/Images/12.jpg' },
  { id: 31, title: 'Project 31', image: '/Images/13.jpg' },
  { id: 32, title: 'Project 32', image: '/Images/14.jpg' },
  { id: 33, title: 'Project 33', image: '/Images/15.jpg' },
  { id: 34, title: 'Project 34', image: '/Images/16.jpg' },
  { id: 35, title: 'Project 35', image: '/Images/17.jpg' },
  { id: 36, title: 'Project 36', image: '/Images/18.jpg' },
  { id: 37, title: 'Project 37', image: '/Images/1.jpg' },
  { id: 38, title: 'Project 38', image: '/Images/2.jpg' },
  { id: 39, title: 'Project 39', image: '/Images/3.jpg' },
  { id: 40, title: 'Project 40', image: '/Images/4.jpg' },
  { id: 41, title: 'Project 41', image: '/Images/5.jpg' },
  { id: 42, title: 'Project 42', image: '/Images/6.jpg' },
  { id: 43, title: 'Project 43', image: '/Images/7.jpg' },
  { id: 44, title: 'Project 44', image: '/Images/8.jpg' },
  { id: 45, title: 'Project 45', image: '/Images/9.jpg' },
  { id: 46, title: 'Project 46', image: '/Images/10.jpg' },
  { id: 47, title: 'Project 47', image: '/Images/11.jpg' },
  { id: 48, title: 'Project 48', image: '/Images/12.jpg' },
  { id: 49, title: 'Project 49', image: '/Images/13.jpg' },
  { id: 50, title: 'Project 50', image: '/Images/14.jpg' },
  { id: 51, title: 'Project 51', image: '/Images/15.jpg' },
  { id: 52, title: 'Project 52', image: '/Images/16.jpg' },
  { id: 53, title: 'Project 53', image: '/Images/17.jpg' },
  { id: 54, title: 'Project 54', image: '/Images/18.jpg' },
  { id: 55, title: 'Project 55', image: '/Images/1.jpg' },
  { id: 56, title: 'Project 56', image: '/Images/2.jpg' },
  { id: 57, title: 'Project 57', image: '/Images/3.jpg' },
  { id: 58, title: 'Project 58', image: '/Images/4.jpg' },
  { id: 59, title: 'Project 59', image: '/Images/5.jpg' },
  { id: 60, title: 'Project 60', image: '/Images/6.jpg' },
];

const ThreeJSSphereGallery = () => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const meshesRef = useRef([]);
  const rotationRef = useRef({ x: 0, y: 0 });
  const targetRotationRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const isManualDraggingRef = useRef(false); // For double-click drag
  const mouseRef = useRef({ x: 0, y: 0 });
  const dragStartRef = useRef({ x: 0, y: 0 });
  const autoRotationRef = useRef(0);
  const clickStartPosRef = useRef({ x: 0, y: 0 });
  const manualRotationOffsetRef = useRef({ x: 0, y: 0 }); // Store manual rotation offset
  
  const [isInside, setIsInside] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // Debug: Log state changes
  useEffect(() => {
    console.log('isInside state changed to:', isInside);
    console.log('Camera position will move to z =', isInside ? 0 : 15);
  }, [isInside]);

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
    camera.position.z = 15;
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
    const radius = 5; // This will be the radius for both views

    const textureLoader = new THREE.TextureLoader();

    mockProjects.forEach((project, i) => {
      const t = i / mockProjects.length;
      const inclination = Math.acos(1 - 2 * t);
      const azimuth = angleIncrement * i;

      const x = radius * Math.sin(inclination) * Math.cos(azimuth);
      const y = radius * Math.sin(inclination) * Math.sin(azimuth);
      const z = radius * Math.cos(inclination);

      // Images sized for good visibility from outside view
      const geometry = new THREE.PlaneGeometry(0.8, 1.0);
      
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
          meshesRef.current.push(mesh);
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
          meshesRef.current.push(mesh);
        }
      );
    });

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);

      // Smooth rotation
      rotationRef.current.x += (targetRotationRef.current.x - rotationRef.current.x) * 0.05;
      rotationRef.current.y += (targetRotationRef.current.y - rotationRef.current.y) * 0.05;

      // Auto-rotation (same speed in both views)
      if (!isDraggingRef.current && !isManualDraggingRef.current) {
        autoRotationRef.current += 0.001;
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
      
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      meshesRef.current.forEach(mesh => {
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (mesh.material.map) mesh.material.map.dispose();
          mesh.material.dispose();
        }
      });
      
      renderer.dispose();
    };
  }, []);

  // Update scene background when entering/exiting inside view
  useEffect(() => {
    if (sceneRef.current) {
      // Outside: white background, Inside: light gray to distinguish
      sceneRef.current.background = new THREE.Color(isInside ? 0xf5f5f5 : 0xffffff);
    }
    
    // Update camera FOV for more dramatic inside view
    if (cameraRef.current) {
      const targetFOV = isInside ? 100 : 75; // Much wider FOV inside for immersive view
      cameraRef.current.fov = targetFOV;
      cameraRef.current.updateProjectionMatrix();
    }
  }, [isInside]);

  // Update camera position when entering/exiting inside view with smooth animation
  useEffect(() => {
    if (cameraRef.current) {
      // Outside view: camera at z=15 looking at center
      // Inside view: camera at z=0 (at the exact center of sphere)
      const targetZ = isInside ? 0 : 15;
      const startZ = cameraRef.current.position.z;
      const startTime = Date.now();
      const duration = 1000; // 1 second animation
      
      const animateCamera = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease out function for smooth animation
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        
        cameraRef.current.position.z = startZ + (targetZ - startZ) * easeProgress;
        cameraRef.current.position.x = 0;
        cameraRef.current.position.y = 0;
        
        if (progress < 1) {
          requestAnimationFrame(animateCamera);
        } else {
          console.log('Camera animation complete. Position:', cameraRef.current.position);
        }
      };
      
      animateCamera();
    }
  }, [isInside]);

  // Handle mouse down
  const handleMouseDown = (e) => {
    if (!isInside) {
      isDraggingRef.current = true;
      dragStartRef.current = { x: e.clientX, y: e.clientY };
    }
    clickStartPosRef.current = { x: e.clientX, y: e.clientY };
  };

  // Handle double click to enable manual drag in inside view
  const handleDoubleClick = (e) => {
    if (isInside) {
      isManualDraggingRef.current = true;
      dragStartRef.current = { x: e.clientX, y: e.clientY };
    }
  };

  // Handle mouse move
  const handleMouseMove = (e) => {
    mouseRef.current = {
      x: (e.clientX / window.innerWidth) * 2 - 1,
      y: -(e.clientY / window.innerHeight) * 2 + 1
    };

    if (isDraggingRef.current && !isInside) {
      // Outside view: drag to rotate
      const deltaX = e.clientX - dragStartRef.current.x;
      const deltaY = e.clientY - dragStartRef.current.y;
      
      targetRotationRef.current.y += deltaX * 0.005;
      targetRotationRef.current.x += deltaY * 0.005;
      
      dragStartRef.current = { x: e.clientX, y: e.clientY };
    }

    if (isInside) {
      if (isManualDraggingRef.current) {
        // Inside view with manual drag: left/right movement
        const deltaX = e.clientX - dragStartRef.current.x;
        const deltaY = e.clientY - dragStartRef.current.y;
        
        manualRotationOffsetRef.current.y += deltaX * 0.005;
        manualRotationOffsetRef.current.x += deltaY * 0.005;
        
        targetRotationRef.current.y = autoRotationRef.current + manualRotationOffsetRef.current.y;
        targetRotationRef.current.x = manualRotationOffsetRef.current.x;
        
        dragStartRef.current = { x: e.clientX, y: e.clientY };
      } else {
        // Inside view normal: only vertical (up/down) cursor control
        const centerY = window.innerHeight / 2;
        const offsetY = (e.clientY - centerY) / centerY;
        
        targetRotationRef.current.x = -offsetY * Math.PI * 0.5 + manualRotationOffsetRef.current.x;
      }
    }
  };

  // Handle mouse up
  const handleMouseUp = () => {
    isDraggingRef.current = false;
    isManualDraggingRef.current = false;
  };

  // Handle click
  const handleClick = (e) => {
    // Check if this was a drag (mouse moved more than 5px)
    const dragDistance = Math.sqrt(
      Math.pow(e.clientX - clickStartPosRef.current.x, 2) +
      Math.pow(e.clientY - clickStartPosRef.current.y, 2)
    );
    
    if (dragDistance > 5) {
      return; // It was a drag, not a click
    }

    // Only allow clicking on images when inside
    if (isInside) {
      // Inside view: click on cards to view details
      if (!cameraRef.current) return;
      
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouseRef.current, cameraRef.current);
      
      const intersects = raycaster.intersectObjects(meshesRef.current);
      
      if (intersects.length > 0) {
        const clickedMesh = intersects[0].object;
        setSelectedProject(clickedMesh.userData.project);
      }
    }
  };

  const handleOverlayClick = (e) => {
    // Only exit if clicking on the overlay background, not on the canvas
    if (e.target === e.currentTarget) {
      setIsInside(false);
      setSelectedProject(null);
      manualRotationOffsetRef.current = { x: 0, y: 0 }; // Reset manual rotation
    }
  };

  const handleJoinClick = () => {
    console.log('Join button clicked! Entering inside view...');
    setIsInside(true);
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>
      <div 
        ref={mountRef} 
        style={{ 
          width: '100%', 
          height: '100%',
          cursor: !isInside 
            ? (isDraggingRef.current ? 'grabbing' : 'grab') 
            : (isManualDraggingRef.current ? 'grabbing' : 'default')
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
      />

      {/* Join button - visible in outside view */}
      {!isInside && (
        <div 
          style={{
            position: 'fixed',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: '144px',
            height: '144px',
            borderRadius: '50%',
            backgroundColor: '#000',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            fontWeight: 'normal',
            cursor: 'pointer',
            zIndex: 50,
            transition: 'all 0.3s',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            pointerEvents: 'auto'
          }}
          onClick={handleJoinClick}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#1f2937';
            e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#000';
            e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1)';
          }}
        >
          Join
        </div>
      )}

      {/* Inside view - Exit overlay and instructions */}
      {isInside && (
        <>
          {/* Semi-transparent overlay for exit */}
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'transparent',
              pointerEvents: 'auto',
              zIndex: 45
            }}
            onClick={handleOverlayClick}
          />
          
          <div style={{
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: '14px',
            color: '#374151',
            zIndex: 50,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            padding: '10px 20px',
            borderRadius: '20px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            pointerEvents: 'none'
          }}>
            Click images to view • Move cursor to rotate • Click outside to exit
          </div>
        </>
      )}

      {selectedProject && isInside && (
        <>
          {/* Dark overlay backdrop */}
          <div 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              zIndex: 9998
            }}
            onClick={() => setSelectedProject(null)}
          />
          
          {/* Centered image popup */}
          <div 
            style={{
              position: 'fixed',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: '#fff',
              borderRadius: '8px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              zIndex: 9999,
              overflow: 'hidden',
              maxWidth: '90vw',
              maxHeight: '90vh'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                color: '#374151',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                border: 'none',
                cursor: 'pointer',
                zIndex: 10,
                fontWeight: '300',
                transition: 'all 0.2s'
              }}
              onClick={() => setSelectedProject(null)}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#e5e7eb';
                e.currentTarget.style.transform = 'scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#fff';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              ×
            </button>
            <img 
              src={selectedProject.image} 
              alt={selectedProject.title} 
              style={{ 
                maxWidth: '80vw', 
                maxHeight: '80vh', 
                width: 'auto', 
                height: 'auto',
                display: 'block'
              }}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default ThreeJSSphereGallery;