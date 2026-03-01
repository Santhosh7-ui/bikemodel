
/* ==========================================================
   RideCo – Premium Animation Engine
   Inspired by melboucierayane.com
   ========================================================== */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. CINEMATIC INTRO OVERLAY
     A full-screen black screen with a tagline that fades away,
     revealing the page underneath.
  ---------------------------------------------------------- */
  function initIntro() {
    const overlay = document.getElementById('cinematic-overlay');
    if (!overlay) return;

    // Skip if already seen this session
    if (sessionStorage.getItem('rc_intro_seen')) {
      overlay.style.display = 'none';
      triggerPageReveal();
      return;
    }

    const tagEl = overlay.querySelector('.intro-tagline');
    const subEl = overlay.querySelector('.intro-sub');

    // Stagger the text lines in
    setTimeout(() => { if (tagEl) tagEl.classList.add('visible'); }, 400);
    setTimeout(() => { if (subEl) subEl.classList.add('visible'); }, 900);

    // After a beat, slide the overlay away
    setTimeout(() => {
      overlay.classList.add('outro');
      setTimeout(() => {
        overlay.style.display = 'none';
        triggerPageReveal();
      }, 900);
    }, 2600);

    sessionStorage.setItem('rc_intro_seen', '1');
  }

  function triggerPageReveal() {
    // Animate hero content in after intro
    const heroEls = document.querySelectorAll('.hero-reveal');
    heroEls.forEach((el, i) => {
      setTimeout(() => el.classList.add('revealed'), i * 180);
    });
  }

  /* ----------------------------------------------------------
     2. INTERACTIVE CANVAS PARTICLE MESH
     Draws a dynamic, mouse-reactive wireframe mesh in the hero.
  ---------------------------------------------------------- */
  function initParticleMesh() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let W, H, nodes, mouse = { x: -9999, y: -9999 };
    const NODE_COUNT = 55;
    const CONNECT_DIST = 160;
    const MOUSE_REPEL = 110;

    function resize() {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    }

    function createNode() {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 2 + 1.2
      };
    }

    function spawnNodes() {
      nodes = Array.from({ length: NODE_COUNT }, createNode);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);

      // Update positions
      nodes.forEach(n => {
        // Mouse repel
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_REPEL) {
          const force = (MOUSE_REPEL - dist) / MOUSE_REPEL;
          n.vx += (dx / dist) * force * 0.8;
          n.vy += (dy / dist) * force * 0.8;
        }

        // Dampen velocity
        n.vx *= 0.96;
        n.vy *= 0.96;

        n.x += n.vx;
        n.y += n.vy;

        // Bounce off walls
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
        n.x = Math.max(0, Math.min(W, n.x));
        n.y = Math.max(0, Math.min(H, n.y));
      });

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < CONNECT_DIST) {
            const alpha = (1 - d / CONNECT_DIST) * 0.25;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(120, 120, 140, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      nodes.forEach(n => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(100, 110, 160, 0.45)';
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }

    resize();
    spawnNodes();
    draw();
    window.addEventListener('resize', () => { resize(); spawnNodes(); });

    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    canvas.addEventListener('mouseleave', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });
  }

  /* ----------------------------------------------------------
     3. CUSTOM CURSOR GLOW
  ---------------------------------------------------------- */
  function initCursorGlow() {
    const glow = document.getElementById('cursor-glow');
    if (!glow) return;

    let mx = 0, my = 0, cx = 0, cy = 0;

    document.addEventListener('mousemove', e => {
      mx = e.clientX;
      my = e.clientY;
    });

    function animate() {
      // Smooth follow
      cx += (mx - cx) * 0.10;
      cy += (my - cy) * 0.10;
      glow.style.transform = `translate(${cx - 200}px, ${cy - 200}px)`;
      requestAnimationFrame(animate);
    }
    animate();

    // Pulse on click
    document.addEventListener('mousedown', () => glow.classList.add('pulse'));
    document.addEventListener('mouseup', () => glow.classList.remove('pulse'));
  }

  /* ----------------------------------------------------------
     4. HERO CAROUSEL 3D MOUSE TILT / PARALLAX
  ---------------------------------------------------------- */
  function initHeroTilt() {
    const hero = document.getElementById('hero-section');
    if (!hero) return;

    const bgText = document.getElementById('dynamic-bg-text');
    const fgText = document.getElementById('dynamic-fg-text');

    let targetRX = 0, targetRY = 0;
    let currentRX = 0, currentRY = 0;

    hero.addEventListener('mousemove', e => {
      const rect = hero.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);

      targetRY = dx * 12; // max 12 deg
      targetRX = -dy * 8;
    });

    hero.addEventListener('mouseleave', () => {
      targetRX = 0;
      targetRY = 0;
    });

    function animateTilt() {
      currentRX += (targetRX - currentRX) * 0.06;
      currentRY += (targetRY - currentRY) * 0.06;

      const carousel = document.getElementById('carousel-container');
      if (carousel) {
        carousel.style.transform = `rotateX(${currentRX}deg) rotateY(${currentRY}deg)`;
      }

      // Parallax shift on background text
      if (bgText) {
        bgText.style.transform = `translate(calc(-50% + ${currentRY * 3}px), calc(-50% + ${currentRX * 3}px))`;
      }
      if (fgText) {
        fgText.style.transform = `translate(calc(-50% + ${currentRY * -1.5}px), ${currentRX * -1.5}px)`;
      }

      requestAnimationFrame(animateTilt);
    }
    animateTilt();
  }

  /* ----------------------------------------------------------
     5. SCROLL-TRIGGERED REVEAL
  ---------------------------------------------------------- */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.scroll-reveal');
    if (!revealEls.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('sr-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => observer.observe(el));
  }

  /* ----------------------------------------------------------
     6. ANIMATED LIVE COUNTER (odometer style)
  ---------------------------------------------------------- */
  function initCounters() {
    const counters = document.querySelectorAll('[data-count-to]');
    if (!counters.length) return;

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.countTo);
        const suffix = el.dataset.countSuffix || '';
        const duration = 2000;
        const start = performance.now();

        function tick(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // easeOutQuart
          const eased = 1 - Math.pow(1 - progress, 4);
          const current = Math.round(eased * target);
          el.textContent = current.toLocaleString() + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        observer.unobserve(el);
      });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
  }

  /* ----------------------------------------------------------
     7. 3D PRODUCT CARD TILT
  ---------------------------------------------------------- */
  function initCardTilt() {
    const cards = document.querySelectorAll('.card-product');
    cards.forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);

        card.style.transform = `
          perspective(800px)
          rotateX(${-dy * 8}deg)
          rotateY(${dx * 8}deg)
          translateY(-4px)
          scale(1.01)
        `;
        card.style.boxShadow = `
          ${-dx * 10}px ${-dy * 10}px 30px rgba(0,0,0,0.15),
          0 20px 60px rgba(0,0,0,0.12)
        `;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.boxShadow = '';
      });
    });
  }

  /* ----------------------------------------------------------
     8. HORIZONTAL MARQUEE TICKER (speed lines)
  ---------------------------------------------------------- */
  function initMarquee() {
    const tracks = document.querySelectorAll('.marquee-track');
    tracks.forEach(track => {
      const content = track.innerHTML;
      track.innerHTML = content + content; // duplicate for seamless loop
    });
  }

  /* ----------------------------------------------------------
     9. MAGNETIC BUTTON EFFECT
  ---------------------------------------------------------- */
  function initMagneticButtons() {
    document.querySelectorAll('.magnetic-btn').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) * 0.3;
        const dy = (e.clientY - cy) * 0.3;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ----------------------------------------------------------
     BOOT
  ---------------------------------------------------------- */
  function boot() {
    initIntro();
    initParticleMesh();
    initCursorGlow();
    initHeroTilt();
    initScrollReveal();
    initCounters();
    initCardTilt();
    initMarquee();
    initMagneticButtons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
