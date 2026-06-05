document.addEventListener('DOMContentLoaded', () => {
  // Page load animations for hero elements
  const heroElements = document.querySelectorAll('.hero .reveal');
  
  // Stagger entry of hero elements slightly for high-end feel
  heroElements.forEach((element, index) => {
    setTimeout(() => {
      element.classList.add('visible');
    }, 150 + index * 100);
  });

  // Scroll reveal with IntersectionObserver
  const revealElements = document.querySelectorAll('.reveal:not(.hero .reveal)');
  
  const revealOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Stop observing once it's visible
      }
    });
  }, revealOptions);

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });

  // --- 3D Avatar Rendering ---
  const container = document.getElementById('avatar-container');
  if (container) {
    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    // Position camera higher and closer to focus on the face
    camera.position.set(0, 1.58, 0.52);
    camera.lookAt(0, 1.60, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    container.appendChild(renderer.domElement);

    // 2. Lighting Setup (Three-Point Studio Lighting with Accent Fill)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Key Light (directional from top-right)
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
    keyLight.position.set(2, 4, 3);
    scene.add(keyLight);

    // Fill Light (Teal green accent directional light from front-left)
    const fillLight = new THREE.DirectionalLight(0x2ECC71, 0.55);
    fillLight.position.set(-2, 2, 2);
    scene.add(fillLight);

    // Rim Light (contour backlight from top-rear)
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.75);
    rimLight.position.set(0, 3, -3);
    scene.add(rimLight);

    // 3. GLTF Loading
    const loader = new THREE.GLTFLoader();
    let headBone = null;
    let neckBone = null;
    let initialHeadRot = new THREE.Euler();
    let initialNeckRot = new THREE.Euler();
    let modelLoaded = false;

    loader.load(
      'Unknown.glb',
      (gltf) => {
        const model = gltf.scene;

        // Traverse bones to find Head and Neck
        model.traverse((child) => {
          if (child.isBone) {
            const name = child.name.toLowerCase();
            if (name === 'head' || name.endsWith('head')) {
              headBone = child;
              initialHeadRot.copy(child.rotation);
            } else if (name === 'neck' || name.endsWith('neck')) {
              neckBone = child;
              initialNeckRot.copy(child.rotation);
            }
          }
        });

        scene.add(model);
        modelLoaded = true;

        // Reveal the container canvas once model loads
        container.style.opacity = '1';
      },
      undefined,
      (error) => {
        console.error('Error loading 3D avatar model:', error);
      }
    );

    // 4. Cursor position tracking
    const mouse = { x: 0, y: 0 };
    window.addEventListener('mousemove', (event) => {
      // Normalize mouse positions to -1 to 1 range
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    // Reset head rotation back to center when mouse leaves the page bounds
    document.addEventListener('mouseleave', () => {
      mouse.x = 0;
      mouse.y = 0;
    });

    // 5. Render Loop with Linear Interpolation (lerping) for head tracking
    let targetRotationX = 0;
    let targetRotationY = 0;
    let currentRotationX = 0;
    let currentRotationY = 0;

    // Angle constraints (in radians)
    const maxYaw = 0.55;    // left/right: ~31 degrees max
    const maxPitch = 0.30;  // up/down: ~17 degrees max

    function animate() {
      requestAnimationFrame(animate);

      if (modelLoaded) {
        // Yaw (left/right look) maps to mouse X coordinate
        targetRotationY = mouse.x * maxYaw;
        // Pitch (up/down look) maps to mouse Y coordinate (negative sign to invert direction)
        targetRotationX = -mouse.y * maxPitch;

        // Smooth target angles with lerping (0.08 coefficient)
        currentRotationX = THREE.MathUtils.lerp(currentRotationX, targetRotationX, 0.08);
        currentRotationY = THREE.MathUtils.lerp(currentRotationY, targetRotationY, 0.08);

        // Distribute rotations (70% head, 30% neck) added to bind-pose initial rotations
        if (headBone) {
          headBone.rotation.x = initialHeadRot.x + currentRotationX * 0.7;
          headBone.rotation.y = initialHeadRot.y + currentRotationY * 0.7;
        }
        if (neckBone) {
          neckBone.rotation.x = initialNeckRot.x + currentRotationX * 0.3;
          neckBone.rotation.y = initialNeckRot.y + currentRotationY * 0.3;
        }
      }

      renderer.render(scene, camera);
    }
    animate();

    // 6. Responsive Resize Handler
    window.addEventListener('resize', () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
  }
});
