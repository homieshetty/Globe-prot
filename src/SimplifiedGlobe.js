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
];

const TiltedCard = ({ imageSrc, altText }) => {
  return (
    <div style={{
      width: '100%',
      maxWidth: '400px',
      height: 'auto',
      background: 'white',
      borderRadius: '12px',
      overflow: 'hidden',
      boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
    }}>
      <img 
        src={imageSrc} 
        alt={altText}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block'
        }}
      />
    </div>
  );
};

const ThreeJSSphereGallery = () => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const meshesRef = useRef([]);
  const rotationRef = useRef({ x: 0, y: 0 });
  const targetRotationRef = useRef({ x: 0, y: 0 });
  const cameraRotationRef = useRef({ x: 0, y: 0 });
  const targetCameraRotationRef = useRef({ x: 0, y: 0 });
  const autoRotationRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const clickStartRef = useRef({ x: 0, y: 0 });
  const isInsideRef = useRef(false);
  const transitionRef = useRef(null);
  
  const [selectedProject, setSelectedProject] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loadedCount, setLoadedCount] = useState(0);
  const [isInside, setIsInside] = useState(false);
  const totalImagesRef = useRef(0);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a2f42);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 15;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.sortObjects = true;
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    const angleIncrement = Math.PI * 2 * goldenRatio;
    const radius = 5;

    const textureLoader = new THREE.TextureLoader();

    const numImages = 80;
    totalImagesRef.current = numImages;
    const extendedProjects = [];
    for (let i = 0; i < numImages; i++) {
      extendedProjects.push(mockProjects[i % mockProjects.length]);
    }

    extendedProjects.forEach((project, i) => {
      const t = i / extendedProjects.length;
      const inclination = Math.acos(1 - 2 * t);
      const azimuth = angleIncrement * i;

      const x = radius * Math.sin(inclination) * Math.cos(azimuth);
      const y = radius * Math.sin(inclination) * Math.sin(azimuth);
      const z = radius * Math.cos(inclination);

      const geometry = new THREE.PlaneGeometry(0.55, 0.7);
      
      textureLoader.load(
        project.image,
        (texture) => {
          const material = new THREE.MeshBasicMaterial({ 
            map: texture,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
            depthWrite: true
          });
          const mesh = new THREE.Mesh(geometry, material);
          mesh.position.set(x, y, z);
          mesh.lookAt(0, 0, 0);
          
          mesh.scale.set(0.3, 0.3, 0.3);
          
          mesh.userData = { 
            project, 
            index: i,
            targetOpacity: 0.95,
            currentOpacity: 0,
            animationDelay: i * 15,
            animationStartTime: null,
            isAnimating: true
          };
          scene.add(mesh);
          meshesRef.current.push(mesh);
          setLoadedCount(prev => prev + 1);
        },
        undefined,
        () => {
          const material = new THREE.MeshBasicMaterial({ 
            color: 0xcccccc,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
            depthWrite: true
          });
          const mesh = new THREE.Mesh(geometry, material);
          mesh.position.set(x, y, z);
          mesh.lookAt(0, 0, 0);
          
          mesh.scale.set(0.3, 0.3, 0.3);
          
          mesh.userData = { 
            project, 
            index: i,
            targetOpacity: 0.95,
            currentOpacity: 0,
            animationDelay: i * 15,
            animationStartTime: null,
            isAnimating: true
          };
          scene.add(mesh);
          meshesRef.current.push(mesh);
          setLoadedCount(prev => prev + 1);
        }
      );
    });

    const onMouseDown = (e) => {
      e.preventDefault();
      isDraggingRef.current = true;
      setIsDragging(true);
      dragStartRef.current = { x: e.clientX, y: e.clientY };
      clickStartRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e) => {
      e.preventDefault();
      if (isDraggingRef.current) {
        const deltaX = e.clientX - dragStartRef.current.x;
        const deltaY = e.clientY - dragStartRef.current.y;
        
        if (isInsideRef.current) {
          targetCameraRotationRef.current.y += deltaX * 0.005;
          targetCameraRotationRef.current.x += deltaY * 0.005;
        } else {
          targetRotationRef.current.y += deltaX * 0.005;
          targetRotationRef.current.x += deltaY * 0.005;
        }
        
        dragStartRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseUp = (e) => {
      e.preventDefault();
      const dragDistance = Math.sqrt(
        Math.pow(e.clientX - clickStartRef.current.x, 2) +
        Math.pow(e.clientY - clickStartRef.current.y, 2)
      );
      
      if (dragDistance < 10) {
        const rect = renderer.domElement.getBoundingClientRect();
        const mouse = {
          x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
          y: -((e.clientY - rect.top) / rect.height) * 2 + 1
        };
        
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, camera);
        
        const intersects = raycaster.intersectObjects(meshesRef.current);
        
        if (intersects.length > 0 && isInsideRef.current) {
          const clickedMesh = intersects[0].object;
          setSelectedProject(clickedMesh.userData.project);
        }
      }
      
      isDraggingRef.current = false;
      setIsDragging(false);
    };

    const onTouchStart = (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      isDraggingRef.current = true;
      setIsDragging(true);
      dragStartRef.current = { x: touch.clientX, y: touch.clientY };
      clickStartRef.current = { x: touch.clientX, y: touch.clientY };
    };

    const onTouchMove = (e) => {
      e.preventDefault();
      if (isDraggingRef.current && e.touches.length > 0) {
        const touch = e.touches[0];
        const deltaX = touch.clientX - dragStartRef.current.x;
        const deltaY = touch.clientY - dragStartRef.current.y;
        
        if (isInsideRef.current) {
          targetCameraRotationRef.current.y += deltaX * 0.005;
          targetCameraRotationRef.current.x += deltaY * 0.005;
        } else {
          targetRotationRef.current.y += deltaX * 0.005;
          targetRotationRef.current.x += deltaY * 0.005;
        }
        
        dragStartRef.current = { x: touch.clientX, y: touch.clientY };
      }
    };

    const onTouchEnd = (e) => {
      e.preventDefault();
      const touch = e.changedTouches[0];
      const dragDistance = Math.sqrt(
        Math.pow(touch.clientX - clickStartRef.current.x, 2) +
        Math.pow(touch.clientY - clickStartRef.current.y, 2)
      );
      
      if (dragDistance < 10) {
        const rect = renderer.domElement.getBoundingClientRect();
        const mouse = {
          x: ((touch.clientX - rect.left) / rect.width) * 2 - 1,
          y: -((touch.clientY - rect.top) / rect.height) * 2 + 1
        };
        
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, camera);
        
        const intersects = raycaster.intersectObjects(meshesRef.current);
        
        if (intersects.length > 0 && isInsideRef.current) {
          const clickedMesh = intersects[0].object;
          setSelectedProject(clickedMesh.userData.project);
        }
      }
      
      isDraggingRef.current = false;
      setIsDragging(false);
    };

    renderer.domElement.addEventListener('mousedown', onMouseDown);
    renderer.domElement.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('mouseup', onMouseUp);
    renderer.domElement.addEventListener('touchstart', onTouchStart, { passive: false });
    renderer.domElement.addEventListener('touchmove', onTouchMove, { passive: false });
    renderer.domElement.addEventListener('touchend', onTouchEnd, { passive: false });
    
    renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

    const animate = () => {
      requestAnimationFrame(animate);

      // Handle transitions
      if (transitionRef.current) {
        const elapsed = Date.now() - transitionRef.current.startTime;
        const progress = Math.min(elapsed / transitionRef.current.duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
      
        camera.position.z = transitionRef.current.startZ + (transitionRef.current.targetZ - transitionRef.current.startZ) * eased;
        camera.fov = transitionRef.current.startFov + (transitionRef.current.targetFov - transitionRef.current.startFov) * eased;
        camera.updateProjectionMatrix();
      
        if (progress >= 1) {
          if (transitionRef.current.onComplete) {
            transitionRef.current.onComplete();
          }
          transitionRef.current = null;
        }
      }

      // Auto-rotation of the globe (scene) - always active
      if (!isDraggingRef.current) {
        autoRotationRef.current -= 0.005; // Right to left rotation
      }
      
      // Apply base auto-rotation
      scene.rotation.y = autoRotationRef.current;
      
      if (isInsideRef.current) {
        // Inside view - camera can look around
        cameraRotationRef.current.x += (targetCameraRotationRef.current.x - cameraRotationRef.current.x) * 0.05;
        cameraRotationRef.current.y += (targetCameraRotationRef.current.y - cameraRotationRef.current.y) * 0.05;
        camera.rotation.x = cameraRotationRef.current.x;
        camera.rotation.y = cameraRotationRef.current.y;
      } else {
        // Outside view - user can manually rotate the globe
        rotationRef.current.x += (targetRotationRef.current.x - rotationRef.current.x) * 0.05;
        rotationRef.current.y += (targetRotationRef.current.y - rotationRef.current.y) * 0.05;

        // Add manual rotation on top of auto-rotation
        scene.rotation.x = rotationRef.current.x;
        scene.rotation.y = autoRotationRef.current + rotationRef.current.y;
      
        camera.rotation.x = 0;
        camera.rotation.y = 0;
      }

      const currentTime = Date.now();
      meshesRef.current.forEach((mesh) => {
        if (mesh.userData.isAnimating) {
          if (mesh.userData.animationStartTime === null) {
            mesh.userData.animationStartTime = currentTime + mesh.userData.animationDelay;
          }
          
          const elapsed = currentTime - mesh.userData.animationStartTime;
          
          if (elapsed > 0) {
            const duration = 800;
            const progress = Math.min(elapsed / duration, 1);
            
            const eased = 1 - Math.pow(1 - progress, 3);
            
            mesh.userData.currentOpacity = eased * mesh.userData.targetOpacity;
            mesh.material.opacity = mesh.userData.currentOpacity;
            
            const scale = 0.3 + (eased * 0.7);
            mesh.scale.set(scale, scale, scale);
            
            if (progress >= 1) {
              mesh.userData.isAnimating = false;
            }
          }
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('mousedown', onMouseDown);
      renderer.domElement.removeEventListener('mousemove', onMouseMove);
      renderer.domElement.removeEventListener('mouseup', onMouseUp);
      renderer.domElement.removeEventListener('touchstart', onTouchStart);
      renderer.domElement.removeEventListener('touchmove', onTouchMove);
      renderer.domElement.removeEventListener('touchend', onTouchEnd);
      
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

  const handleEnterGlobe = () => {
    setIsInside(true);
    isInsideRef.current = true;
    
    const camera = cameraRef.current;
    const scene = sceneRef.current;
    if (camera && scene) {
      // Reset manual rotation offset when entering
      rotationRef.current = { x: 0, y: 0 };
      targetRotationRef.current = { x: 0, y: 0 };
      
      transitionRef.current = {
        startTime: Date.now(),
        duration: 1000,
        startZ: camera.position.z,
        targetZ: 0.1,
        startFov: camera.fov,
        targetFov: 90,
        onComplete: () => {
          scene.rotation.x = 0;
          cameraRotationRef.current = { x: 0, y: 0 };
          targetCameraRotationRef.current = { x: 0, y: 0 };
          scene.background = new THREE.Color(0xd3d3d3);
        }
      };
    }
  };

  const handleExitGlobe = () => {
    setIsInside(false);
    isInsideRef.current = false;
    
    const camera = cameraRef.current;
    const scene = sceneRef.current;
    if (camera && scene) {
      transitionRef.current = {
        startTime: Date.now(),
        duration: 1000,
        startZ: camera.position.z,
        targetZ: 15,
        startFov: camera.fov,
        targetFov: 75,
        onComplete: () => {
          // Reset camera and manual rotation
          cameraRotationRef.current = { x: 0, y: 0 };
          targetCameraRotationRef.current = { x: 0, y: 0 };
          rotationRef.current = { x: 0, y: 0 };
          targetRotationRef.current = { x: 0, y: 0 };
          scene.background = new THREE.Color(0x1a2f42);
        }
      };
    }
  };

  const handleCloseCard = () => {
    setSelectedProject(null);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <div 
        ref={mountRef} 
        className="w-full h-full"
        style={{ 
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          userSelect: 'none'
        }}
        onClick={(e) => {
          if (isInside && !selectedProject) {
            handleExitGlobe();
          }
        }}
      />

      {!isInside && (
        <button
          onClick={handleEnterGlobe}
          style={{
            position: 'fixed',
            bottom: '40px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '16px 32px',
            fontSize: '18px',
            fontWeight: 'bold',
            color: 'white',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none',
            borderRadius: '50px',
            cursor: 'pointer',
            zIndex: 50,
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
            transition: 'all 0.3s ease',
            pointerEvents: 'auto'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateX(-50%) scale(1.05)';
            e.target.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateX(-50%) scale(1)';
            e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.3)';
          }}
        >
          Enter Globe
        </button>
      )}

      {isInside && !selectedProject && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '12px 24px',
            background: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            borderRadius: '20px',
            fontSize: '14px',
            zIndex: 50,
            pointerEvents: 'none'
          }}
        >
          Click on images to view | Click outside to exit
        </div>
      )}

      {selectedProject && (
        <>
          <div 
            className="fixed inset-0 bg-black bg-opacity-40 z-40 cursor-pointer"
            style={{ backdropFilter: 'blur(3px)' }}
            onClick={handleCloseCard}
          />
          <div 
            onClick={handleCloseCard}
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 100,
              pointerEvents: 'auto',
              width: 'calc(100% - 40px)',
              maxWidth: '400px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}>
            <TiltedCard
              imageSrc={selectedProject.image}
              altText={selectedProject.title}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default ThreeJSSphereGallery;