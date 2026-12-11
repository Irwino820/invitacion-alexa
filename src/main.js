import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* En celular, mostrar/ocultar la barra del navegador dispara "resize" al detener el
   scroll. Sin esto, ScrollTrigger recalcula todo en ese instante y la página brinca. */
ScrollTrigger.config({ ignoreMobileResize: true });

const previewParams = new URLSearchParams(window.location.search);
const isPreview = previewParams.has('preview');
const prefersReducedMotion =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || previewParams.has('static');

/* ---------- Toast accesible en capa superior (Popover API + fallback) ---------- */

const toast = document.getElementById('app-toast');
const toastMessage = toast?.querySelector('[data-toast-message]');
const supportsPopover = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;
let toastTimer = 0;

const hideToast = () => {
  if (!toast) return;
  if (supportsPopover && toast.matches(':popover-open')) {
    toast.hidePopover();
  } else {
    toast.classList.remove('is-open');
  }
};

const showToast = (message) => {
  if (!toast || !toastMessage) return;
  window.clearTimeout(toastTimer);
  toastMessage.textContent = message;

  if (supportsPopover) {
    if (!toast.matches(':popover-open')) toast.showPopover();
  } else {
    toast.classList.add('is-open');
  }

  toastTimer = window.setTimeout(hideToast, 3400);
};

toast?.querySelector('.toast__close')?.addEventListener('click', () => {
  window.clearTimeout(toastTimer);
  hideToast();
});

/* ---------- Barra de progreso de lectura ---------- */

const scrollBar = document.querySelector('.scroll-bar');
let scrollRaf = 0;
let scrollMax = 0;

const measureScrollMax = () => {
  scrollMax = document.documentElement.scrollHeight - window.innerHeight;
};

const updateScrollProgress = () => {
  scrollRaf = 0;
  if (!scrollBar) return;
  const ratio = scrollMax > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollMax)) : 0;
  scrollBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
};

window.addEventListener(
  'scroll',
  () => {
    if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateScrollProgress);
  },
  { passive: true },
);

window.addEventListener('resize', measureScrollMax, { passive: true });
window.addEventListener('load', () => {
  measureScrollMax();
  updateScrollProgress();
});

measureScrollMax();
updateScrollProgress();

/* ---------- Copiar dirección ---------- */

const copyText = async (text) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.append(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
};

document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const text = btn.getAttribute('data-copy');
    if (!text) return;
    try {
      await copyText(text);
      showToast('Dirección copiada al portapapeles');
    } catch {
      showToast('Terraza Danay · Niños Héroes #114, Santa Elena');
    }
  });
});

/* ---------- Compartir invitación ---------- */

const sharePayload = {
  title: 'Alexa Giselle · Mis 11 · Fiesta sorpresa',
  text: 'Shhh… es sorpresa. Acompáñanos a celebrar los 11 años de Alexa Giselle el sábado 2 de enero a las 3:00 p. m. en Terraza Danay, Rincón de Romos.',
  url: window.location.href,
};

document.querySelectorAll('[data-share]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share(sharePayload);
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    try {
      await copyText(`${sharePayload.text}\n${sharePayload.url}`);
      showToast('Invitación y enlace copiados para compartir');
    } catch {
      showToast('Copia el enlace del navegador para compartir');
    }
  });
});

/* ---------- Música de fondo ---------- */

const song = document.getElementById('song');
const musicBtn = document.querySelector('[data-music]');
const MUSIC_END = 64;

function setMusicState(isPlaying) {
  if (!musicBtn) return;
  musicBtn.classList.toggle('is-playing', isPlaying);
  musicBtn.setAttribute('aria-pressed', String(isPlaying));
  musicBtn.setAttribute(
    'aria-label',
    isPlaying ? 'Pausar música de fondo' : 'Reproducir música de fondo',
  );
}

function startInvitationMusic() {
  if (!song || !musicBtn) return;

  if (song.currentTime >= MUSIC_END) {
    song.currentTime = 0;
  }

  song.volume = 0.6;
  const playback = song.play();

  if (playback) {
    playback.then(() => setMusicState(true)).catch(() => setMusicState(false));
  } else {
    setMusicState(true);
  }
}

if (song && musicBtn) {
  let fadeTimer = null;

  const clearFade = () => {
    if (fadeTimer) {
      window.clearInterval(fadeTimer);
      fadeTimer = null;
    }
  };

  const resetMusic = () => {
    clearFade();
    song.pause();
    song.currentTime = 0;
    song.volume = 0.6;
    setMusicState(false);
  };

  const beginFade = () => {
    if (fadeTimer) return;

    const startVolume = song.volume;
    const startedAt = performance.now();

    fadeTimer = window.setInterval(() => {
      const progress = Math.min((performance.now() - startedAt) / 1800, 1);
      song.volume = Math.max(0, startVolume * (1 - progress));
    }, 50);
  };

  /* El botón aparece solo si el archivo de audio existe y se puede leer. */
  if (song.readyState >= 1) {
    musicBtn.hidden = false;
  }

  song.addEventListener('loadedmetadata', () => {
    musicBtn.hidden = false;
  });

  song.addEventListener('error', () => {
    clearFade();
    musicBtn.hidden = true;
  });

  song.addEventListener('timeupdate', () => {
    if (song.currentTime >= MUSIC_END) {
      resetMusic();
      return;
    }

    if (song.currentTime >= MUSIC_END - 1.8) {
      beginFade();
    }
  });

  song.addEventListener('ended', () => {
    resetMusic();
  });

  musicBtn.addEventListener('click', () => {
    if (song.paused) {
      startInvitationMusic();
      return;
    }

    clearFade();
    song.pause();
    setMusicState(false);
  });
}

/* ---------- Lluvia de moños ---------- */

const makeConfetti = (x, y, count = 18) => {
  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti';

    if (i % 3 === 2) {
      piece.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#heart" /></svg>';
      piece.style.color = i % 2 ? '#c6a15b' : '#f2cfd3';
    } else {
      piece.innerHTML =
        '<svg viewBox="0 0 200 160" aria-hidden="true"><use href="#bow" /></svg>';
    }

    piece.style.left = `${x}px`;
    piece.style.top = `${y}px`;
    piece.style.width = `${16 + Math.random() * 14}px`;
    piece.style.height = 'auto';
    document.body.append(piece);

    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const distance = 90 + Math.random() * 190;

    gsap.fromTo(
      piece,
      { scale: 0.3, opacity: 1, rotate: 0 },
      {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance + 130,
        rotate: Math.random() * 540 - 270,
        scale: 0.85 + Math.random() * 0.8,
        opacity: 0,
        duration: 1.4 + Math.random() * 0.9,
        ease: 'power2.out',
        onComplete: () => piece.remove(),
      },
    );
  }
};

const burstBtn = document.querySelector('[data-burst]');
if (burstBtn) {
  burstBtn.addEventListener('click', () => {
    if (prefersReducedMotion) {
      showToast('¡Alexa cumple 11 el 2 de enero!');
      return;
    }
    const rect = burstBtn.getBoundingClientRect();
    makeConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
  });
}

/* ---------- Coreografía GSAP ---------- */

let heroIntro = null;

if (!prefersReducedMotion) {
  heroIntro = gsap
    .timeline({ paused: true, defaults: { ease: 'power3.out' } })
    .from('.hero__copy .eyebrow', { y: 16, opacity: 0, duration: 0.7 }, 0)
    .from('.hero__name-line', { y: 48, opacity: 0, duration: 1.05, stagger: 0.11 }, 0.08)
    .from('.hero__age', { y: 18, opacity: 0, duration: 0.8 }, 0.5)
    .from('.hero__lede', { y: 18, opacity: 0, duration: 0.8 }, 0.6)
    .from('.hero__facts', { y: 16, opacity: 0, duration: 0.75 }, 0.74)
    .from('.hero__actions', { y: 16, opacity: 0, duration: 0.75 }, 0.84)
    .from('.hero__whisper', { opacity: 0, duration: 0.7 }, 0.94)
    .from('.hero__art', { x: 46, opacity: 0, scale: 0.96, duration: 1.15 }, 0.2)
    .from('.hero__portrait', { opacity: 0, scale: 0.93, duration: 1.1, ease: 'power2.out' }, 0.55)
    .from('.hero__tag', { y: -14, opacity: 0, rotate: 14, duration: 0.7 }, 0.95);

  /* Flotación perpetua muy suave */
  gsap.to('.arch', {
    y: -7,
    duration: 5.6,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  });

  gsap.to('.hero__portrait', {
    y: -3,
    duration: 4.4,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
    delay: 0.6,
  });

  gsap.utils.toArray('.mood__bow, .footer__bow').forEach((bow, index) => {
    gsap.to(bow, {
      rotate: index % 2 ? -2.5 : 2.5,
      y: -5,
      duration: 4.8 + index,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    });
  });

  /* Parallax de la portada */
  const heroScrub = {
    trigger: '.hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 0.4,
  };

  gsap.fromTo(
    '.hero__art',
    { yPercent: 0 },
    { yPercent: 10, ease: 'none', immediateRender: false, scrollTrigger: heroScrub },
  );

  gsap.fromTo(
    '.hero__copy',
    { y: 0, opacity: 1 },
    { y: -26, opacity: 0.35, ease: 'none', immediateRender: false, scrollTrigger: heroScrub },
  );

  /* Apariciones al hacer scroll */
  gsap.utils.toArray('[data-reveal]').forEach((element) => {
    gsap.from(element, {
      y: 30,
      opacity: 0,
      duration: 0.95,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: element,
        start: 'top 88%',
        once: true,
      },
    });
  });

  /* La foto principal se endereza al entrar */
  gsap.from('.photo--main', {
    rotate: -5,
    y: 34,
    opacity: 0,
    duration: 1.25,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.star__gallery', start: 'top 82%', once: true },
  });

  gsap.from('.photo--small', {
    rotate: 9,
    y: 30,
    opacity: 0,
    duration: 1.1,
    ease: 'power3.out',
    delay: 0.15,
    scrollTrigger: { trigger: '.star__gallery', start: 'top 78%', once: true },
  });

  gsap.from('.star__quote', {
    opacity: 0,
    y: 18,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.star__quote', start: 'top 88%', once: true },
  });

  gsap.from('.map__route', {
    strokeDasharray: 900,
    strokeDashoffset: 900,
    duration: 1.8,
    ease: 'power2.inOut',
    scrollTrigger: { trigger: '.map', start: 'top 80%', once: true },
  });

  gsap.from('.map__card', {
    opacity: 0,
    y: 14,
    duration: 0.8,
    ease: 'power3.out',
    delay: 0.6,
    scrollTrigger: { trigger: '.map', start: 'top 78%', once: true },
  });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

/* ---------- Cuenta regresiva ---------- */

const countdown = document.querySelector('[data-countdown]');

if (countdown) {
  const target = new Date(countdown.dataset.countdown).getTime();
  const cells = Object.fromEntries(
    [...countdown.querySelectorAll('[data-unit]')].map((el) => [el.dataset.unit, el]),
  );
  const title = countdown.querySelector('.countdown__title');
  const pad = (n) => String(n).padStart(2, '0');

  const tick = () => {
    const diff = Math.max(0, target - Date.now());
    const s = Math.floor(diff / 1000);
    cells.d.textContent = pad(Math.floor(s / 86400));
    cells.h.textContent = pad(Math.floor((s % 86400) / 3600));
    cells.m.textContent = pad(Math.floor((s % 3600) / 60));
    cells.s.textContent = pad(s % 60);

    if (diff === 0 && title) {
      title.textContent = '¡Ya es el cumple de Alexa!';
      clearInterval(timer);
    }
  };

  const timer = setInterval(tick, 1000);
  tick();
}

/* ---------- Visibilidad de la barra superior ---------- */

const topbar = document.querySelector('.topbar');
const heroEl = document.querySelector('.hero');

if (topbar && heroEl && 'IntersectionObserver' in window) {
  new IntersectionObserver(
    ([entry]) => {
      topbar.classList.toggle('is-on', !entry.isIntersecting);
    },
    { threshold: 0.16 },
  ).observe(heroEl);
}

/* La barra se aparta al bajar y reaparece al subir, para no tapar el contenido */
if (topbar) {
  let lastY = window.scrollY;
  let barRaf = 0;

  window.addEventListener(
    'scroll',
    () => {
      if (barRaf) return;
      barRaf = window.requestAnimationFrame(() => {
        barRaf = 0;
        const y = window.scrollY;

        if (y < 160) {
          topbar.classList.remove('is-hidden');
        } else if (y > lastY + 8) {
          topbar.classList.add('is-hidden');
        } else if (y < lastY - 8) {
          topbar.classList.remove('is-hidden');
        }

        lastY = y;
      });
    },
    { passive: true },
  );
}

/* ---------- Pantalla de entrada ---------- */

const gate = document.getElementById('gate');
const gateOpenBtns = gate?.querySelectorAll('[data-gate-open]');

if (gate && gateOpenBtns?.length) {
  try {
    gate.close();
    gate.showModal();
  } catch {
    gate.setAttribute('open', '');
  }

  gate.addEventListener('cancel', (event) => event.preventDefault());

  let entered = false;
  const enterInvitation = () => {
    if (entered) return;
    entered = true;

    /* Si alguien logra entrar antes de que termine la carga, se retira sin romper nada. */
    document.querySelector('[data-loader]')?.remove();
    document.documentElement.classList.remove('is-booting');

    startInvitationMusic();
    window.scrollTo(0, 0);
    gate.classList.add('is-leaving');

    const leaveMs = prefersReducedMotion ? 0 : 620;
    window.setTimeout(() => {
      gate.close();
      gate.remove();
      measureScrollMax();
      updateScrollProgress();
      ScrollTrigger.refresh();
    }, leaveMs);

    window.setTimeout(() => heroIntro?.play(), prefersReducedMotion ? 0 : 380);
  };

  gateOpenBtns.forEach((btn) => btn.addEventListener('click', enterInvitation));

  /* Vista previa para revisión rápida: /?preview salta la portada de entrada */
  if (isPreview) {
    enterInvitation();
  }

  /* Si el navegador ignora <dialog>, al menos el botón abre la página */
  if (!('showModal' in HTMLDialogElement.prototype)) {
    gate.removeAttribute('open');
    gate.classList.remove('gate');
  }
}

/* ---------- Pantalla de carga ---------- */

const loader = document.getElementById('loader');
const gateButton = gate?.querySelector('.gate__btn');
const loaderBar = loader?.querySelector('[data-loader-bar]');
const loaderTrack = loader?.querySelector('[data-loader-track]');
const loaderPct = loader?.querySelector('[data-loader-pct]');
const loaderTip = loader?.querySelector('[data-loader-tip]');
const loaderLabel = loader?.querySelector('[data-loader-label]');
const loaderLive = loader?.querySelector('[data-loader-live]');

if (loader) {
  /* La portada es un <dialog> (top layer): la pantalla de carga debe vivir dentro
     para quedar por encima de la tarjeta. En vista previa no hay sobre. */
  if (isPreview || !gate) {
    document.body.append(loader);
    if (gateButton) gateButton.disabled = false;
  } else {
    gate.append(loader);
  }


  const MIN_MS = prefersReducedMotion ? 450 : 1500;
  const MAX_MS = prefersReducedMotion ? 1200 : 4400;
  const startedAt = performance.now();

  let target = 0.04;
  let shown = 0;
  let finished = false;
  let frame = 0;
  let lastPct = -1;
  let lastLabel = '';

  const LABELS = [
    [0, 'Preparando la sorpresa'],
    [0.3, 'Colgando los globos'],
    [0.57, 'Atando los moños'],
    [0.79, 'Guardando el secreto'],
    [0.999, 'Todo listo'],
  ];

  const paint = () => {
    if (loaderBar) loaderBar.style.transform = `scaleX(${shown.toFixed(4)})`;
    if (loaderTip) loaderTip.style.left = `${(shown * 100).toFixed(2)}%`;

    const pct = Math.round(shown * 100);

    if (pct !== lastPct) {
      lastPct = pct;
      if (loaderPct) loaderPct.textContent = `${pct}%`;
      if (loaderTrack) loaderTrack.setAttribute('aria-valuenow', String(pct));
    }

    const label = LABELS.reduce((acc, [limit, text]) => (shown >= limit ? text : acc), LABELS[0][1]);

    if (label !== lastLabel) {
      lastLabel = label;
      if (loaderLabel) loaderLabel.textContent = label;
      if (loaderLive) loaderLive.textContent = label;
    }
  };

  const loop = () => {
    frame = 0;
    const elapsed = performance.now() - startedAt;

    /* El avance nunca supera lo que ya se cargó ni el tiempo mínimo de la animación. */
    const byTime = Math.min(1, elapsed / MIN_MS);
    const ceiling = Math.min(target, 0.04 + byTime * 0.96);
    shown += (ceiling - shown) * 0.14;

    if (target >= 1 && shown > 0.995) {
      shown = 1;
      paint();
      finish();
      return;
    }

    paint();
    if (!finished) frame = window.requestAnimationFrame(loop);
  };

  const finish = () => {
    if (finished) return;
    finished = true;

    if (frame) window.cancelAnimationFrame(frame);
    if (gateButton) gateButton.disabled = false;
    loader.classList.add('is-done');
    loader.setAttribute('aria-busy', 'false');
    if (loaderPct) loaderPct.textContent = '100%';
    if (loaderTrack) loaderTrack.setAttribute('aria-valuenow', '100');

    const after = () => {
      loader.remove();
      document.documentElement.classList.remove('is-booting');
      measureScrollMax();
      updateScrollProgress();
      ScrollTrigger.refresh();
      gateButton?.focus({ preventScroll: true });
    };

    if (prefersReducedMotion) {
      gsap.to(loader, { opacity: 0, duration: 0.28, ease: 'power1.out', onComplete: after });
      return;
    }

    loader.style.clipPath = 'circle(150% at 50% 45%)';

    gsap
      .timeline({ defaults: { ease: 'power3.inOut' }, onComplete: after })
      .to('.loader__copy', { y: -16, opacity: 0, duration: 0.42, ease: 'power2.in' }, 0)
      .to('.loader__stage', { scale: 1.07, opacity: 0, duration: 0.55, ease: 'power2.in' }, 0.12)
      .to(loader, { clipPath: 'circle(0% at 50% 45%)', duration: 0.95 }, 0.32);

    window.setTimeout(() => document.documentElement.classList.remove('is-booting'), 900);
  };

  /* Tareas reales: tipografías, las dos fotos y los metadatos del audio. */
  const weights = [0.28, 0.32, 0.28, 0.12];
  let doneWeight = 0;

  const settle = (index) => {
    doneWeight += weights[index];
    target = Math.min(0.04 + doneWeight, 1);
  };

  const withTimeout = (promise, ms, index) =>
    Promise.race([
      promise,
      new Promise((resolve) => window.setTimeout(resolve, ms)),
    ]).then(() => settle(index));

  const preloadImage = (src) =>
    new Promise((resolve) => {
      const img = new Image();
      const done = () => resolve();

      img.addEventListener('load', () => {
        if (typeof img.decode === 'function') img.decode().then(done, done);
        else done();
      });
      img.addEventListener('error', done);
      img.src = src;
    });

  const audioReady = new Promise((resolve) => {
    if (!song || song.error || song.readyState >= 1) {
      resolve();
      return;
    }

    const done = () => {
      song.removeEventListener('loadedmetadata', done);
      song.removeEventListener('error', done);
      resolve();
    };

    song.addEventListener('loadedmetadata', done);
    song.addEventListener('error', done);
  });

  const fontsReady = document.fonts?.ready ?? Promise.resolve();

  withTimeout(
    Promise.resolve(fontsReady).then(() => true),
    2600,
    0,
  );
  withTimeout(preloadImage('/alexa-3.jpeg'), 3200, 1);
  withTimeout(preloadImage('/alexa-2.jpeg'), 3200, 2);
  withTimeout(audioReady, 2000, 3);

  /* Reserva: si algo no responde, se cierra con lo que haya. */
  window.setTimeout(() => {
    target = 1;
  }, MAX_MS);

  paint();
  frame = window.requestAnimationFrame(loop);

  /* Si el usuario pide movimiento reducido, no hay animación de salida larga. */
  if (prefersReducedMotion && loaderPct) loaderPct.textContent = '0%';
}

window.__alexaReady = true;
