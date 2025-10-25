import { useEffect, useMemo, useRef, useCallback, useState } from 'react';
import { useGesture } from '@use-gesture/react';
import TiltedCard from './TiltedCard';
import './DomeGallery.css';

// Use local images from public/Images folder
const DEFAULT_IMAGES = [
  { src: '/Images/1.jpg', alt: 'Gallery Image 1' },
  { src: '/Images/2.jpg', alt: 'Gallery Image 2' },
  { src: '/Images/3.jpg', alt: 'Gallery Image 3' },
  { src: '/Images/4.jpg', alt: 'Gallery Image 4' },
  { src: '/Images/5.jpg', alt: 'Gallery Image 5' },
  { src: '/Images/6.jpg', alt: 'Gallery Image 6' },
  { src: '/Images/7.jpg', alt: 'Gallery Image 7' },
  { src: '/Images/8.jpg', alt: 'Gallery Image 8' },
  { src: '/Images/9.jpg', alt: 'Gallery Image 9' },
  { src: '/Images/10.jpg', alt: 'Gallery Image 10' },
  { src: '/Images/11.jpg', alt: 'Gallery Image 11' },
  { src: '/Images/12.jpg', alt: 'Gallery Image 12' },
  { src: '/Images/13.jpg', alt: 'Gallery Image 13' },
  { src: '/Images/14.jpg', alt: 'Gallery Image 14' },
  { src: '/Images/15.jpg', alt: 'Gallery Image 15' },
  { src: '/Images/16.jpg', alt: 'Gallery Image 16' },
  { src: '/Images/17.jpg', alt: 'Gallery Image 17' },
  { src: '/Images/18.jpg', alt: 'Gallery Image 18' }
];

const DEFAULTS = {
  maxVerticalRotationDeg: 5,
  dragSensitivity: 20,
  enlargeTransitionMs: 300,
  segments: 35
};

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

// Seeded random function for consistent but random-looking distribution
function seededRandom(seed) {
  let value = seed;
  return function() {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function buildItems(pool, seg) {
  const xCols = Array.from({ length: seg }, (_, i) => -37 + i * 2);
  // Full sphere with poles covered: extended Y range to cover top and bottom
  const evenYs = [-8, -6, -4, -2, 0, 2, 4, 6, 8];
  const oddYs = [-7, -5, -3, -1, 1, 3, 5, 7, 9];

  const coords = xCols.flatMap((x, c) => {
    const ys = c % 2 === 0 ? evenYs : oddYs;
    return ys.map(y => ({ x, y, sizeX: 2, sizeY: 2 }));
  });

  const totalSlots = coords.length;
  if (pool.length === 0) {
    return coords.map(c => ({ ...c, src: '', alt: '' }));
  }

  const normalizedImages = pool.map(image => {
    if (typeof image === 'string') {
      return { src: image, alt: '' };
    }
    return { src: image.src || '', alt: image.alt || '' };
  });

  // Use seeded random for consistent results
  const getRandom = seededRandom(12345);
  
  // Create multiple copies of each image for better distribution
  const expandedPool = [];
  const copiesPerImage = Math.ceil(totalSlots / normalizedImages.length) + 2;
  for (let i = 0; i < copiesPerImage; i++) {
    expandedPool.push(...normalizedImages);
  }
  
  // Shuffle the expanded pool using seeded random
  for (let i = expandedPool.length - 1; i > 0; i--) {
    const j = Math.floor(getRandom() * (i + 1));
    [expandedPool[i], expandedPool[j]] = [expandedPool[j], expandedPool[i]];
  }
  
  // Fill slots with scattered distribution, avoiding adjacent duplicates
  const usedImages = [];
  let poolIndex = 0;
  
  for (let i = 0; i < totalSlots; i++) {
    let selectedImage = expandedPool[poolIndex % expandedPool.length];
    let attempts = 0;
    
    // Check against previous image (horizontal neighbor)
    while (i > 0 && usedImages[i - 1].src === selectedImage.src && attempts < 50) {
      poolIndex++;
      selectedImage = expandedPool[poolIndex % expandedPool.length];
      attempts++;
    }
    
    usedImages.push({ ...selectedImage });
    poolIndex++;
    
    // Add random offset to break patterns
    if (i % 7 === 0) {
      poolIndex += Math.floor(getRandom() * 5) + 1;
    }
  }

  return coords.map((c, i) => ({
    ...c,
    src: usedImages[i].src,
    alt: usedImages[i].alt
  }));
}

export default function DomeGallery({
  images = DEFAULT_IMAGES,
  fit = 0.35,
  fitBasis = 'auto',
  minRadius = 400,
  maxRadius = 800,
  padFactor = 0.25,
  overlayBlurColor = '#1a2f42',
  maxVerticalRotationDeg = 360,
  dragSensitivity = 20,
  segments = DEFAULTS.segments,
  dragDampening = 2,
  imageBorderRadius = '12px',
  openedImageBorderRadius = '32px',
  grayscale = false
}) {
  const rootRef = useRef(null);
  const mainRef = useRef(null);
  const sphereRef = useRef(null);
  const viewerRef = useRef(null);

  const rotationRef = useRef({ x: 0, y: 0 });
  const startRotRef = useRef({ x: 0, y: 0 });
  const draggingRef = useRef(false);

  const [enlargedImage, setEnlargedImage] = useState(null);

  const items = useMemo(() => buildItems(images, segments), [images, segments]);

  const applyTransform = (xDeg, yDeg) => {
    const el = sphereRef.current;
    if (el) {
      el.style.transform = `translateZ(calc(var(--radius) * -1)) rotateX(${xDeg}deg) rotateY(${yDeg}deg)`;
    }
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ro = new ResizeObserver(entries => {
      const cr = entries[0].contentRect;
      const w = Math.max(1, cr.width),
        h = Math.max(1, cr.height);
      const minDim = Math.min(w, h),
        maxDim = Math.max(w, h),
        aspect = w / h;
      
      let basis;
      switch (fitBasis) {
        case 'min':
          basis = minDim;
          break;
        case 'max':
          basis = maxDim;
          break;
        case 'width':
          basis = w;
          break;
        case 'height':
          basis = h;
          break;
        default:
          basis = aspect >= 1.3 ? w : minDim;
      }
      
      let radius = basis * fit;
      const heightGuard = h * 1.35;
      radius = Math.min(radius, heightGuard);
      radius = clamp(radius, minRadius, maxRadius);

      const viewerPad = Math.max(8, Math.round(minDim * padFactor));
      root.style.setProperty('--radius', `${Math.round(radius)}px`);
      root.style.setProperty('--viewer-pad', `${viewerPad}px`);
      root.style.setProperty('--overlay-blur-color', overlayBlurColor);
      root.style.setProperty('--tile-radius', imageBorderRadius);
      root.style.setProperty('--enlarge-radius', openedImageBorderRadius);
      root.style.setProperty('--image-filter', grayscale ? 'grayscale(1)' : 'none');
      root.style.setProperty('--segments-x', segments);
      root.style.setProperty('--segments-y', segments);
      
      applyTransform(rotationRef.current.x, rotationRef.current.y);
    });

    ro.observe(root);
    return () => ro.disconnect();
  }, [fit, fitBasis, minRadius, maxRadius, padFactor, overlayBlurColor, imageBorderRadius, openedImageBorderRadius, grayscale, segments]);

  const bind = useGesture(
    {
      onDrag: ({ down, movement: [mx, my], first }) => {
        if (enlargedImage) return;
        
        if (first) {
          draggingRef.current = true;
          startRotRef.current = { ...rotationRef.current };
        }

        if (down) {
          const deltaY = (mx / dragSensitivity) / dragDampening;
          const deltaX = (-my / dragSensitivity) / dragDampening;
          
          // Full rotation - no limits, can rotate 360 degrees in all directions
          rotationRef.current.y = startRotRef.current.y + deltaY;
          rotationRef.current.x = startRotRef.current.x + deltaX;
          
          applyTransform(rotationRef.current.x, rotationRef.current.y);
        } else {
          draggingRef.current = false;
        }
      }
    },
    {
      drag: { 
        filterTaps: true,
        threshold: 5
      }
    }
  );

  const handleImageClick = useCallback((item) => {
    if (draggingRef.current) return;
    setEnlargedImage(item);
    if (rootRef.current) {
      rootRef.current.setAttribute('data-enlarging', 'true');
    }
  }, []);

  const handleCloseEnlarged = useCallback(() => {
    setEnlargedImage(null);
    if (rootRef.current) {
      rootRef.current.setAttribute('data-enlarging', 'false');
    }
  }, []);

  return (
    <div ref={rootRef} className="sphere-root" data-enlarging="false">
      <main ref={mainRef} className="sphere-main" {...bind()}>
        <div className="stage">
          <div ref={sphereRef} className="sphere">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="item"
                style={{
                  '--offset-x': item.x,
                  '--offset-y': item.y,
                  '--item-size-x': item.sizeX,
                  '--item-size-y': item.sizeY
                }}
              >
                <button
                  className="item__image"
                  onClick={() => handleImageClick(item)}
                  tabIndex={0}
                >
                  {item.src && <img src={item.src} alt={item.alt} draggable="false" />}
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="overlay" />
        <div className="overlay--blur" />
      </main>

      <div ref={viewerRef} className="viewer">
        <div className="scrim" onClick={handleCloseEnlarged} />
        {enlargedImage && (
          <div 
            onClick={handleCloseEnlarged}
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
              imageSrc={enlargedImage.src}
              altText={enlargedImage.alt}
              captionText=""
              containerHeight="min(500px, 70vh)"
              containerWidth="100%"
              imageHeight="min(500px, 70vh)"
              imageWidth="100%"
              rotateAmplitude={12}
              scaleOnHover={1.05}
              showMobileWarning={false}
              showTooltip={false}
              displayOverlayContent={false}
            />
          </div>
        )}
      </div>
    </div>
  );
}
