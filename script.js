(() => {
  'use strict';

  /* ========================================================================
     CONSTANTS & DOM REFERENCES
  ======================================================================== */
  const VALID_KEYS = new Set(['6-12-2004', '06-12-2004', '6/12/2004']);
  const LOOP_START_SEC = 10;
  const LOOP_END_SEC = 50;
  const RELATIONSHIP_START = new Date(2016, 0, 1, 0, 0, 0); // 2016-01-01T00:00:00

  const introScreen = document.getElementById('introScreen');
  const roseStage = document.getElementById('roseStage');
  const gateScreen = document.getElementById('gateScreen');
  const gateCard = document.getElementById('gateCard');
  const unlockForm = document.getElementById('unlockForm');
  const secretKeyInput = document.getElementById('secretKeyInput');
  const gateHint = document.getElementById('gateHint');
  const mainTribute = document.getElementById('mainTribute');

  const bgMusic = document.getElementById('bgMusic');
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicStatusText = document.getElementById('musicStatusText');

  const cntYears = document.getElementById('cntYears');
  const cntMonths = document.getElementById('cntMonths');
  const cntDays = document.getElementById('cntDays');
  const cntHours = document.getElementById('cntHours');
  const cntMinutes = document.getElementById('cntMinutes');
  const cntSeconds = document.getElementById('cntSeconds');

  const canvas = document.getElementById('ambientCanvas');
  const ctx = canvas.getContext('2d');

  let introCompleted = false;
  let isUnlocked = false;

  /* ========================================================================
     0. INTERACTIVE DIGITAL ROSE INTRO SEQUENCE
  ======================================================================== */
  function transitionIntroToGate() {
    if (introCompleted) return;
    introCompleted = true;

    roseStage.classList.add('is-rippling');

    setTimeout(() => {
      introScreen.classList.add('is-leaving');
      gateScreen.classList.remove('is-waiting');
      gateScreen.setAttribute('aria-hidden', 'false');

      setTimeout(() => {
        introScreen.classList.add('hidden');
      }, 1150);
    }, 260);
  }

  roseStage.addEventListener('pointermove', (event) => {
    const rect = roseStage.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    roseStage.style.setProperty('--tilt-y', `${(nx * 7).toFixed(2)}deg`);
    roseStage.style.setProperty('--tilt-x', `${(-ny * 7).toFixed(2)}deg`);
  });

  roseStage.addEventListener('pointerleave', () => {
    roseStage.style.setProperty('--tilt-y', '0deg');
    roseStage.style.setProperty('--tilt-x', '0deg');
  });

  roseStage.addEventListener('click', transitionIntroToGate);
  roseStage.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      transitionIntroToGate();
    }
  });

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  setTimeout(transitionIntroToGate, prefersReducedMotion ? 900 : 3500);

  /* ========================================================================
     1. AMBIENT SILK & VELVET CANVAS ANIMATION
  ======================================================================== */
  const particles = [];
  let width = 0;
  let height = 0;
  let dpr = 1;

  function randomRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createSilkMote(randomY = false) {
    const isCrimson = Math.random() < 0.6;
    return {
      x: randomRange(0, width),
      y: randomY ? randomRange(0, height) : randomRange(height, height + 60),
      vx: randomRange(-0.16, 0.16),
      vy: randomRange(-0.36, -0.12),
      radius: isCrimson ? randomRange(1.8, 3.8) : randomRange(1.0, 2.3),
      alpha: isCrimson ? randomRange(0.14, 0.36) : randomRange(0.18, 0.44),
      phase: randomRange(0, Math.PI * 2),
      color: isCrimson ? '#c9184a' : '#e8c4ca',
      glow: isCrimson ? 'rgba(201, 24, 74, 0.45)' : 'rgba(232, 196, 202, 0.4)',
    };
  }

  function initParticles() {
    particles.length = 0;
    const count = width < 640 ? 28 : 48;
    for (let i = 0; i < count; i++) {
      particles.push(createSilkMote(true));
    }
  }

  function animateAmbient(time) {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += 0.012;
      p.x += p.vx + Math.sin(p.phase) * 0.12;
      p.y += p.vy;

      if (p.y < -20) {
        p.y = height + 20;
        p.x = randomRange(0, width);
      }
      if (p.x > width + 20) p.x = -20;
      if (p.x < -20) p.x = width + 20;

      const shimmer = 0.65 + Math.sin(time * 0.0018 + p.phase) * 0.35;
      ctx.save();
      ctx.globalAlpha = p.alpha * shimmer;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.glow;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(animateAmbient);
  }

  resizeCanvas();
  initParticles();
  requestAnimationFrame(animateAmbient);
  window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
  });

  /* ========================================================================
     2. CUSTOM AUDIO LOOP LOGIC (PERSISTENT 10s TO 50s)
  ======================================================================== */
  function updateMusicUI(isPlaying) {
    musicToggleBtn.classList.toggle('is-playing', isPlaying);
    musicToggleBtn.setAttribute('aria-pressed', String(isPlaying));
    musicStatusText.textContent = isPlaying ? 'الموسيقى قيد التشغيل' : 'تشغيل الموسيقى';
  }

  function clampSegmentTime() {
    if (bgMusic.currentTime < LOOP_START_SEC || bgMusic.currentTime >= LOOP_END_SEC) {
      bgMusic.currentTime = LOOP_START_SEC;
    }
  }

  function startSegmentMusic() {
    try {
      clampSegmentTime();
      const playPromise = bgMusic.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            clampSegmentTime();
            updateMusicUI(true);
          })
          .catch(() => {
            updateMusicUI(false);
          });
      } else {
        updateMusicUI(true);
      }
    } catch {
      updateMusicUI(false);
    }
  }

  bgMusic.addEventListener('loadedmetadata', () => {
    if (!isUnlocked || bgMusic.currentTime < LOOP_START_SEC || bgMusic.currentTime >= LOOP_END_SEC) {
      bgMusic.currentTime = LOOP_START_SEC;
    }
  });

  bgMusic.addEventListener('timeupdate', () => {
    if (bgMusic.currentTime < LOOP_START_SEC || bgMusic.currentTime >= LOOP_END_SEC) {
      bgMusic.currentTime = LOOP_START_SEC;
      if (bgMusic.paused && isUnlocked) {
        bgMusic.play().catch(() => {});
      }
    }
  });

  bgMusic.addEventListener('ended', () => {
    bgMusic.currentTime = LOOP_START_SEC;
    bgMusic.play().catch(() => {});
  });

  bgMusic.addEventListener('play', () => updateMusicUI(true));
  bgMusic.addEventListener('pause', () => updateMusicUI(false));

  musicToggleBtn.addEventListener('click', () => {
    if (bgMusic.paused) {
      startSegmentMusic();
    } else {
      bgMusic.pause();
    }
  });

  /* ========================================================================
     3. SECRET KEY GATE VALIDATION & UNLOCK TRANSITION
  ======================================================================== */
  function normalizeSecretKey(raw) {
    const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
    return raw
      .trim()
      .replace(/[٠-٩]/g, (d) => String(arabicDigits.indexOf(d)))
      .replace(/\s+/g, '');
  }

  function triggerInvalidKeyFeedback() {
    gateCard.classList.remove('shake');
    void gateCard.offsetWidth;
    gateCard.classList.add('shake');

    gateHint.textContent = 'المفتاح غير صحيح.. يرجى التأكد من التاريخ والمحاولة مرة أخرى';
    secretKeyInput.focus();
  }

  function unlockTribute() {
    if (isUnlocked) return;
    isUnlocked = true;
    gateHint.textContent = '';

    // Start music immediately upon unlocking
    startSegmentMusic();

    gateScreen.classList.add('is-unlocking');
    mainTribute.classList.remove('hidden');
    mainTribute.setAttribute('aria-hidden', 'false');

    requestAnimationFrame(() => {
      mainTribute.classList.add('is-visible');
      revealSections();
    });

    setTimeout(() => {
      gateScreen.classList.add('hidden');
    }, 1150);
  }

  unlockForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const entered = normalizeSecretKey(secretKeyInput.value);

    if (VALID_KEYS.has(entered)) {
      unlockTribute();
    } else {
      triggerInvalidKeyFeedback();
    }
  });

  secretKeyInput.addEventListener('input', () => {
    if (gateHint.textContent) {
      gateHint.textContent = '';
    }
  });

  /* ========================================================================
     4. LIVE RELATIONSHIP COUNTER (SINCE 2016-01-01T00:00:00)
  ======================================================================== */
  function calculateElapsed(startDate, currentDate) {
    if (currentDate <= startDate) {
      return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    let years = currentDate.getFullYear() - startDate.getFullYear();
    let months = currentDate.getMonth() - startDate.getMonth();
    let days = currentDate.getDate() - startDate.getDate();
    let hours = currentDate.getHours() - startDate.getHours();
    let minutes = currentDate.getMinutes() - startDate.getMinutes();
    let seconds = currentDate.getSeconds() - startDate.getSeconds();

    if (seconds < 0) {
      seconds += 60;
      minutes -= 1;
    }
    if (minutes < 0) {
      minutes += 60;
      hours -= 1;
    }
    if (hours < 0) {
      hours += 24;
      days -= 1;
    }
    if (days < 0) {
      const prevMonthDays = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        0
      ).getDate();
      days += prevMonthDays;
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }

    return { years, months, days, hours, minutes, seconds };
  }

  function padTwo(value) {
    return String(value).padStart(2, '0');
  }

  function updateCounter() {
    const elapsed = calculateElapsed(RELATIONSHIP_START, new Date());
    cntYears.textContent = String(elapsed.years);
    cntMonths.textContent = String(elapsed.months);
    cntDays.textContent = String(elapsed.days);
    cntHours.textContent = padTwo(elapsed.hours);
    cntMinutes.textContent = padTwo(elapsed.minutes);
    cntSeconds.textContent = padTwo(elapsed.seconds);
  }

  updateCounter();
  setInterval(updateCounter, 1000);

  /* ========================================================================
     5. SECTION REVEAL
  ======================================================================== */
  function revealSections() {
    const revealEls = document.querySelectorAll('.reveal');
    revealEls.forEach((el, idx) => {
      setTimeout(() => {
        el.classList.add('is-revealed');
      }, idx * 140);
    });
  }
})();
