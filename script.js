/**
 * ALI DIGITAL SOLUTIONS — script.js
 * =============================================================
 * This file is organized into clear sections so you can find
 * and modify each feature easily.
 *
 * TABLE OF CONTENTS
 * 1.  Animated Grid Canvas (Hero Background)
 * 2.  Sticky Navigation + Active Link Highlighting
 * 3.  Mobile Hamburger Menu
 * 4.  Smooth Scrolling
 * 5.  Scroll Reveal Animations
 * 6.  Animated Statistics Counters
 * 7.  Contact Form Validation
 * 8.  Footer Year
 * =============================================================
 */


/* =============================================================
   1. ANIMATED GRID CANVAS
   -------------------------------------------------------------
   Draws a perspective dot-grid on a <canvas> element that
   follows the mouse — gives the hero a "digital blueprint"
   feel without any third-party libraries.
   ============================================================= */
(function initGridCanvas() {
  const canvas = document.getElementById('gridCanvas');
  if (!canvas) return;

  const ctx  = canvas.getContext('2d');
  let W, H;

  // Stores the current mouse offset
  const mouse = { x: 0, y: 0 };

  // Resize canvas to match the viewport
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  // Track mouse for parallax effect
  window.addEventListener('mousemove', function (e) {
    mouse.x = (e.clientX / W - 0.5) * 2;   // -1 to +1
    mouse.y = (e.clientY / H - 0.5) * 2;   // -1 to +1
  });

  const SPACING = 40;   // pixels between grid dots
  const DOT_R   = 1.2;  // base dot radius

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Offset the whole grid slightly based on mouse position (parallax)
    const offsetX = mouse.x * 15;
    const offsetY = mouse.y * 15;

    const cols = Math.ceil(W / SPACING) + 2;
    const rows = Math.ceil(H / SPACING) + 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * SPACING - (SPACING / 2) + offsetX;
        const y = r * SPACING - (SPACING / 2) + offsetY;

        // Radial fade — dots near center are brighter
        const cx = x - W / 2;
        const cy = y - H / 2;
        const dist = Math.sqrt(cx * cx + cy * cy);
        const maxDist = Math.sqrt((W / 2) ** 2 + (H / 2) ** 2);
        const alpha = Math.max(0, 1 - dist / (maxDist * 0.7)) * 0.5;

        ctx.beginPath();
        ctx.arc(x, y, DOT_R, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.fill();
      }
    }

    requestAnimationFrame(draw);
  }

  draw();
})();


/* =============================================================
   2. STICKY NAVIGATION + ACTIVE LINK HIGHLIGHTING
   -------------------------------------------------------------
   - Adds a 'scrolled' class to <nav> when user scrolls down,
     which triggers the frosted-glass background in CSS.
   - Highlights the nav link that matches the current section.
   ============================================================= */
(function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');

  // All section IDs that correspond to nav links
  const sectionIds = ['home', 'about', 'services', 'portfolio', 'process', 'stats', 'testimonials', 'contact'];

  function onScroll() {
    // Sticky style
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Active section detection — which section is in view?
    let current = 'home';
    sectionIds.forEach(function (id) {
      const section = document.getElementById(id);
      if (!section) return;
      const rect = section.getBoundingClientRect();
      if (rect.top <= 120) {
        current = id;
      }
    });

    // Update active class on nav links
    navLinks.forEach(function (link) {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Run once on load
})();


/* =============================================================
   3. MOBILE HAMBURGER MENU
   -------------------------------------------------------------
   Toggles the mobile nav panel open/closed.
   Pressing Escape or clicking a nav link also closes it.
   ============================================================= */
(function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (!hamburger || !navLinks) return;

  function openMenu() {
    hamburger.classList.add('open');
    navLinks.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // prevent scroll behind drawer
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    const isOpen = navLinks.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  });

  // Close when a link is clicked
  navLinks.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  // Close when clicking outside the menu
  document.addEventListener('click', function (e) {
    if (
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      closeMenu();
    }
  });
})();


/* =============================================================
   4. SMOOTH SCROLLING
   -------------------------------------------------------------
   Intercepts all internal anchor clicks (#...) and smoothly
   scrolls to the target, accounting for the sticky navbar height.
   ============================================================= */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const href   = anchor.getAttribute('href');
      if (href === '#') return; // skip empty hashes

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const navbarH  = document.getElementById('navbar').offsetHeight;
      const targetY  = target.getBoundingClientRect().top + window.scrollY - navbarH;

      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });
})();


/* =============================================================
   5. SCROLL REVEAL ANIMATIONS
   -------------------------------------------------------------
   Uses the IntersectionObserver API to watch elements with
   the class 'reveal'. When they enter the viewport, the
   class 'visible' is added, which triggers the CSS transition.
   ============================================================= */
(function initScrollReveal() {
  // Do nothing if user prefers reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('visible');
    });
    return;
  }

  const options = {
    threshold: 0.1,       // trigger when 10% of element is visible
    rootMargin: '0px 0px -60px 0px' // trigger slightly before entering viewport
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // only animate once
      }
    });
  }, options);

  document.querySelectorAll('.reveal').forEach(function (el) {
    observer.observe(el);
  });
})();


/* =============================================================
   6. ANIMATED STATISTICS COUNTERS
   -------------------------------------------------------------
   When the stats section scrolls into view, each number
   animates from 0 to its target value using an easing function.

   HOW IT WORKS:
   - Each .stat-num element has a data-target="50" attribute
   - We use IntersectionObserver to detect when it's visible
   - We use requestAnimationFrame to animate the count
   ============================================================= */
(function initCounters() {
  const statNums = document.querySelectorAll('.stat-num[data-target]');
  if (!statNums.length) return;

  // Easing function — starts fast, slows down at the end
  function easeOutQuad(t) {
    return t * (2 - t);
  }

  function animateCounter(el) {
    const target   = parseInt(el.getAttribute('data-target'), 10);
    const duration = 2000; // milliseconds
    const start    = performance.now();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);  // 0 to 1
      const eased    = easeOutQuad(progress);
      const current  = Math.floor(eased * target);

      el.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target; // ensure final value is exact
      }
    }

    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  statNums.forEach(function (el) {
    observer.observe(el);
  });
})();


/* =============================================================
   7. CONTACT FORM VALIDATION
   -------------------------------------------------------------
   Client-side validation runs before the form is "submitted".
   This does NOT send data to a server — that requires a backend.

   HOW TO ADD A REAL BACKEND:
   - Sign up for Formspree.io (free) — change the form action
     to your Formspree URL and set method="POST"
   - Or use EmailJS — call emailjs.send() in the submit handler
   - Or build your own backend with Node.js/Express/Flask

   FOR NOW: it validates fields and shows a success message.
   ============================================================= */
(function initContactForm() {
  const form       = document.getElementById('contactForm');
  const submitBtn  = document.getElementById('submitBtn');
  const successMsg = document.getElementById('formSuccess');

  if (!form) return;

  // Validation rules
  const rules = {
    name:    { required: true,  minLength: 2, message: 'Please enter your full name (at least 2 characters).' },
    email:   { required: true,  pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Please enter a valid email address.' },
    message: { required: true,  minLength: 20, message: 'Please write a message (at least 20 characters).' }
  };

  // Show an error on a field
  function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(fieldId + 'Error');
    if (field)  field.closest('.form-group').classList.add('error');
    if (error)  error.textContent = message;
  }

  // Clear an error from a field
  function clearError(fieldId) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(fieldId + 'Error');
    if (field) field.closest('.form-group').classList.remove('error');
    if (error) error.textContent = '';
  }

  // Validate all fields, return true if valid
  function validate() {
    let valid = true;

    Object.keys(rules).forEach(function (fieldId) {
      const rule  = rules[fieldId];
      const field = document.getElementById(fieldId);
      if (!field) return;

      const value = field.value.trim();
      clearError(fieldId);

      if (rule.required && value === '') {
        showError(fieldId, rule.message);
        valid = false;
      } else if (rule.minLength && value.length < rule.minLength) {
        showError(fieldId, rule.message);
        valid = false;
      } else if (rule.pattern && !rule.pattern.test(value)) {
        showError(fieldId, rule.message);
        valid = false;
      }
    });

    return valid;
  }

  // Live validation — clear errors as user types
  ['name', 'email', 'message'].forEach(function (fieldId) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    field.addEventListener('input', function () { clearError(fieldId); });
  });

  // Form submit handler
  form.addEventListener('submit', function (e) {
    e.preventDefault(); // Prevent default HTML form submission

    if (!validate()) return;

    // --- SIMULATE SENDING (replace with real API call) ---
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled    = true;

    setTimeout(function () {
      successMsg.textContent = '✓ Message sent! We\'ll get back to you within 24 hours.';
      form.reset();
      submitBtn.textContent = 'Send Message →';
      submitBtn.disabled    = false;

      // Clear success message after 6 seconds
      setTimeout(function () {
        successMsg.textContent = '';
      }, 6000);
    }, 1500); // 1.5 second fake delay
    // --- END SIMULATION ---

    /*
    ============================================================
    REAL BACKEND EXAMPLE (Formspree):

    Replace the setTimeout block above with:

    const formData = new FormData(form);
    fetch('https://formspree.io/f/YOUR_FORM_ID', {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    })
    .then(function(response) {
      if (response.ok) {
        successMsg.textContent = '✓ Message sent!';
        form.reset();
      } else {
        successMsg.textContent = '✗ Something went wrong. Please try again.';
        successMsg.style.color = '#f87171';
      }
    })
    .catch(function() {
      successMsg.textContent = '✗ Network error. Please try again.';
      successMsg.style.color = '#f87171';
    })
    .finally(function() {
      submitBtn.textContent = 'Send Message →';
      submitBtn.disabled    = false;
    });

    And update <form> to:
    <form action="https://formspree.io/f/YOUR_FORM_ID" method="POST">
    ============================================================
    */
  });
})();


/* =============================================================
   8. FOOTER YEAR
   -------------------------------------------------------------
   Automatically keeps the copyright year current.
   ============================================================= */
(function initFooterYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();