// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Initialize Lenis Smooth Scroll
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Custom easing for premium feel
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
  mouseMultiplier: 1,
  smoothTouch: false,
  touchMultiplier: 2,
  infinite: false,
});

// Update ScrollTrigger on Lenis scroll
lenis.on('scroll', ScrollTrigger.update);

// Synchronize GSAP ticker with Lenis raf
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

/* ==========================================================================
   SECTION 1: 7 Circle Loader / Intro Animation
   ========================================================================== */
window.addEventListener('load', () => {
  // Prevent scrolling during loader animation
  lenis.stop();

  const introTimeline = gsap.timeline({
    onComplete: () => {
      // Allow scrolling again after intro finishes
      lenis.start();
    }
  });

  const circleOffsets = [
    { selector: '.circle--1', x: 0, y: 0 },
    { selector: '.circle--2', x: 65, y: 0 },
    { selector: '.circle--3', x: 32.5, y: 56.29 },
    { selector: '.circle--4', x: -32.5, y: 56.29 },
    { selector: '.circle--5', x: -65, y: 0 },
    { selector: '.circle--6', x: -32.5, y: -56.29 },
    { selector: '.circle--7', x: 32.5, y: -56.29 }
  ];

  // Set initial properties for all circles (centered and scaled down)
  gsap.set('.circle', {
    xPercent: -50,
    yPercent: -50,
    x: 0,
    y: 0,
    scale: 0,
    opacity: 0
  });

  // Animate center circle scale 0 -> 1
  introTimeline.to('.circle--1', {
    scale: 1,
    opacity: 1,
    duration: 1.0,
    ease: "power2.out"
  });

  // Stagger outer circles blooming outward to their geometric offsets
  circleOffsets.slice(1).forEach((c, index) => {
    introTimeline.to(c.selector, {
      x: c.x,
      y: c.y,
      scale: 1,
      opacity: 1,
      duration: 1,
      ease: "elastic.out(1, 0.65)"
    }, "-=0.85");
  });

  // Add infinite subtle rotation to the whole wrapper
  introTimeline.add(() => {
    gsap.to('.circles-wrapper', {
      rotation: 360,
      duration: 2,
      repeat: -1,
      ease: "none"
    });
  }, "-=0.5");

  // Add infinite breathing pulse to the circles
  introTimeline.add(() => {
    gsap.to('.circle', {
      scale: 1.06,
      duration: 1.6,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      stagger: 0.1
    });
  }, "-=16");

  // Transition after 2.5 seconds: fade loader and show hero
  introTimeline.to('.circles-wrapper', {
    opacity: 0,
    scale: 0.85,
    duration: 0.8,
    delay: 1.5,
    ease: "power3.inOut"
  });

  // Hide the circles wrapper container
  introTimeline.to('.circles-wrapper', {
    display: 'none',
    duration: 0
  });

  // Fade in the hero headline and subtitle from Y+40
  introTimeline.fromTo('.intro__hero',
    { opacity: 0, y: 40 },
    { 
      opacity: 1, 
      y: 0, 
      duration: 1.2, 
      ease: "power4.out",
      onStart: () => {
        document.querySelector('.intro__hero').classList.remove('hidden');
      }
    },
    "-=0.4"
  );
});

/* ==========================================================================
   SECTION 2: Scroll-Vanishing Skills Description
   ========================================================================== */
const skillsTimeline = gsap.timeline({
  scrollTrigger: {
    trigger: ".skills-scroll-section",
    start: "top top",
    end: "+=100%",
    pin: true,
    scrub: true,
  }
});

// Move the right side badge wrapper upward and fade out the left description
skillsTimeline.to(".skills-scroll__badge-wrapper", {
  y: -150,
  ease: "power1.inOut"
}, 0);

skillsTimeline.to(".skills-scroll__left", {
  opacity: 0,
  y: -30,
  ease: "power1.inOut"
}, 0);

/* ==========================================================================
   SECTION 3: Pinned Floating Cards Section
   ========================================================================== */
const cardsSection = document.querySelector('.cards-pin-section');

ScrollTrigger.matchMedia({
  // Desktop/Tablet: Pinned parallax scroll & bulb drop-down
  "(min-width: 768px)": function() {
    const cardsTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: cardsSection,
        start: "top top",
        end: "+=150%",
        pin: true,
        scrub: 1.2,
      }
    });

    // Drop bulb from top center during the first 30% of scroll
    cardsTimeline.fromTo(".ceiling-bulb", 
      { y: 0 }, 
      { y: 380, ease: "power2.out", duration: 0.3 }, 
      0
    );

    // Scroll card track upwards over the entire pinned duration
    cardsTimeline.to(".cards-track", { 
      y: "-70vh", 
      ease: "none", 
      duration: 1.0 
    }, 0);
  },

  // Mobile: Reset positioning
  "(max-width: 767px)": function() {
    gsap.set(".cards-track", { clearProps: "all" });
    gsap.set(".ceiling-bulb", { clearProps: "all" });
  }
});

// Interactive Mouse hover tilt and translation effect
const floatingCards = document.querySelectorAll('.floating-card');

floatingCards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    // Normalize coordinates relative to card center from -1 to 1
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);

    gsap.to(card, {
      x: x * 15,
      y: y * 15,
      rotationX: -y * 8,
      rotationY: x * 8,
      duration: 0.4,
      ease: "power2.out",
      overwrite: "auto"
    });
  });

  card.addEventListener('mouseleave', () => {
    // Return to default resting position with a rubber band elastic bounce
    gsap.to(card, {
      x: 0,
      y: 0,
      rotationX: 0,
      rotationY: 0,
      duration: 1.2,
      ease: "elastic.out(1.2, 0.4)",
      overwrite: "auto"
    });
  });
});

/* ==========================================================================
   SECTION 4: Staggered Feature Grid
   ========================================================================== */
gsap.fromTo(".feature-row", 
  { opacity: 0, x: 60 },
  {
    opacity: 1,
    x: 0,
    stagger: 0.15,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".features",
      start: "top 75%",
      toggleActions: "play none none none"
    }
  }
);

/* ==========================================================================
   SECTION 5: Individual / Business Split Cards
   ========================================================================== */

// Personal Card: Mockup images slide from Y+80 -> 0
gsap.fromTo(".mockup-wrapper--personal .mockup-img",
  { y: 80, opacity: 0 },
  {
    y: 0,
    opacity: 1,
    stagger: 0.2,
    duration: 1.2,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".card-personal",
      start: "top 70%",
      toggleActions: "play none none none"
    }
  }
);

// Brand Card: Mockup images slide from X+80 -> 0
gsap.fromTo(".mockup-wrapper--brand .mockup-img",
  { x: 80, opacity: 0 },
  {
    x: 0,
    opacity: 1,
    stagger: 0.2,
    duration: 1.2,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".card-brand",
      start: "top 70%",
      toggleActions: "play none none none"
    }
  }
);

/* ==========================================================================
   SECTION 7: Final CTA
   ========================================================================== */
const ctaTimeline = gsap.timeline({
  scrollTrigger: {
    trigger: ".cta",
    start: "top 75%",
    toggleActions: "play none none none"
  }
});

// Animate title from Y+40
ctaTimeline.fromTo(".cta__title",
  { opacity: 0, y: 40 },
  { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }
);

// Animate subtext from Y+20
ctaTimeline.fromTo(".cta__subtext",
  { opacity: 0, y: 20 },
  { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
  "-=0.4"
);

// Animate CTA Button scaling from 0.8 to 1
ctaTimeline.fromTo(".cta__btn",
  { scale: 0.8, opacity: 0 },
  { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(1.7)" },
  "-=0.4"
);
