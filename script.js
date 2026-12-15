// ============================================================
// Configuration — edit these values to customize the invite
// ============================================================

// Target wedding ceremony date/time: Year, Month (0-indexed: 0 = Jan), Day, Hour, Min, Sec
const TARGET_DATE = new Date(2027, 0, 16, 16, 30, 0);

// WhatsApp phone number (digits only, with country code, e.g. '919876543210')
const WHATSAPP_NUMBER = '';

// Couple display name used in the WhatsApp message & empty wishes placeholder
const COUPLE_NAME = 'Nivetha & Nathaniel';

// Add guest wishes here as { n: 'Guest Name', m: 'Their message' }
const WISHES = [];

// ============================================================
// 3D Envelope Opening & Scroll Reveal
// ============================================================
const env = document.getElementById('env');
document.body.classList.add('locked');

function observeFadeElements() {
  const io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll('.fade').forEach(function (el, i) {
    el.style.transitionDelay = (i % 4) * 0.12 + 's';
    io.observe(el);
  });
}

function openEnv() {
  if (env.classList.contains('open')) return;
  env.classList.add('open');
  startMusic();

  // Allow the flap hinge + card glide animation to play before fading into the invite
  setTimeout(function () {
    env.classList.add('gone');
    document.body.classList.remove('locked');
    observeFadeElements();
  }, 1350);
}

env.addEventListener('click', openEnv);
env.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openEnv();
  }
});

// ============================================================
// Tap-to-Reveal Date
// ============================================================
const scratchBtn = document.getElementById('scratch');
const dateReveal = document.getElementById('dt');

function reveal() {
  scratchBtn.style.display = 'none';
  dateReveal.style.display = 'block';
  dateReveal.classList.add('revealed');
}

scratchBtn.addEventListener('click', reveal);
window.reveal = reveal;

// ============================================================
// Live Countdown Timer
// ============================================================
function tick() {
  const diff = Math.max(0, TARGET_DATE - new Date());
  const totalSec = Math.floor(diff / 1000);
  const values = [
    Math.floor(totalSec / 86400),
    Math.floor((totalSec % 86400) / 3600),
    Math.floor((totalSec % 3600) / 60),
    totalSec % 60,
  ];
  const boxes = document.querySelectorAll('#cd b');
  for (let i = 0; i < 4; i++) {
    boxes[i].textContent = String(values[i]).padStart(2, '0');
  }
}

tick();
setInterval(tick, 1000);

// ============================================================
// Photo Carousel — Arrows, Clickable Dots, Mouse Drag & Keys
// ============================================================
(function () {
  const car = document.getElementById('car');
  const dots = Array.from(document.querySelectorAll('#dots button'));
  const prevBtn = document.getElementById('pprev');
  const nextBtn = document.getElementById('pnext');
  const prevOverlay = document.getElementById('pprev-side');
  const nextOverlay = document.getElementById('pnext-side');
  const countEl = document.getElementById('pcount');
  const total = car.children.length;

  function pad(x) {
    return (x < 10 ? '0' : '') + x;
  }

  function getStep() {
    const slide = car.children[0];
    return slide ? slide.offsetWidth + 14 : 1;
  }

  function getCurrentIndex() {
    return Math.max(0, Math.min(total - 1, Math.round(car.scrollLeft / getStep())));
  }

  function goToSlide(index) {
    const clamped = Math.max(0, Math.min(total - 1, index));
    car.scrollTo({ left: clamped * getStep(), behavior: 'smooth' });
    if (nextOverlay) nextOverlay.classList.add('interacted');
  }

  function updatePhotoUI() {
    const idx = getCurrentIndex();
    dots.forEach(function (d, k) {
      d.classList.toggle('on', k === idx);
      d.setAttribute('aria-current', k === idx ? 'true' : 'false');
    });
    if (countEl) countEl.textContent = pad(idx + 1) + ' / ' + pad(total);
    if (prevBtn) prevBtn.disabled = idx === 0;
    if (nextBtn) nextBtn.disabled = idx === total - 1;
    if (prevOverlay) prevOverlay.disabled = idx === 0;
    if (nextOverlay) nextOverlay.disabled = idx === total - 1;
  }

  car.addEventListener('scroll', updatePhotoUI);
  window.addEventListener('resize', updatePhotoUI);

  dots.forEach(function (dot, idx) {
    dot.addEventListener('click', function () {
      goToSlide(idx);
    });
  });

  function stepBy(delta) {
    goToSlide(getCurrentIndex() + delta);
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { stepBy(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { stepBy(1); });
  if (prevOverlay) prevOverlay.addEventListener('click', function () { stepBy(-1); });
  if (nextOverlay) nextOverlay.addEventListener('click', function () { stepBy(1); });

  // Keyboard Left/Right support when carousel is focused
  car.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    }
  });

  // Mouse click-and-drag swiping for desktop browsers
  let isDown = false;
  let startX = 0;
  let startScroll = 0;

  car.addEventListener('mousedown', function (e) {
    isDown = true;
    startX = e.pageX;
    startScroll = car.scrollLeft;
    car.classList.add('dragging');
    if (nextOverlay) nextOverlay.classList.add('interacted');
  });

  window.addEventListener('mousemove', function (e) {
    if (!isDown) return;
    e.preventDefault();
    car.scrollLeft = startScroll - (e.pageX - startX);
  });

  window.addEventListener('mouseup', function () {
    if (!isDown) return;
    isDown = false;
    car.classList.remove('dragging');
    goToSlide(getCurrentIndex());
  });

  updatePhotoUI();
})();

// ============================================================
// Background Music Controls
// ============================================================
const bgm = document.getElementById('bgm');
const mus = document.getElementById('mus');
let wasOn = false;

function setMusState() {
  mus.classList.toggle('off', bgm.paused);
}

function startMusic() {
  bgm.volume = 0.8;
  const pr = bgm.play();
  if (pr && pr.catch) pr.catch(function () {});
  mus.classList.add('show');
  setMusState();
}

mus.addEventListener('click', function () {
  if (bgm.paused) {
    const pr = bgm.play();
    if (pr && pr.catch) pr.catch(function () {});
  } else {
    bgm.pause();
  }
  setMusState();
});

bgm.addEventListener('play', setMusState);
bgm.addEventListener('pause', setMusState);

document.addEventListener('visibilitychange', function () {
  if (document.hidden) {
    wasOn = !bgm.paused;
    bgm.pause();
  } else if (wasOn) {
    const pr = bgm.play();
    if (pr && pr.catch) pr.catch(function () {});
  }
});

// ============================================================
// Wishes Carousel & WhatsApp Submission
// ============================================================
(function () {
  const wc = document.getElementById('wcar');
  const wd = document.getElementById('wdots');
  const ct = document.getElementById('wcount');
  const pv = document.getElementById('wprev');
  const nx = document.getElementById('wnext');

  const list = WISHES.length
    ? WISHES
    : [
        {
          n: COUPLE_NAME,
          m: 'Be the first to leave us a wish. Every word from you will find a home right here.',
        },
      ];

  list.forEach(function (w, idx) {
    const card = document.createElement('div');
    card.className = 'wcard';

    const quote = document.createElement('div');
    quote.className = 'wq';
    quote.textContent = '\u201C';

    const msg = document.createElement('p');
    msg.className = 'wtx';
    msg.textContent = w.m;

    const author = document.createElement('div');
    author.className = 'script wn';
    author.textContent = w.n;

    card.appendChild(quote);
    card.appendChild(msg);
    card.appendChild(author);
    wc.appendChild(card);

    if (list.length <= 8) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Go to wish ' + (idx + 1));
      dot.addEventListener('click', function () {
        const step = wc.children[0].offsetWidth + 14;
        wc.scrollTo({ left: idx * step, behavior: 'smooth' });
      });
      wd.appendChild(dot);
    }
  });

  if (list.length < 2) {
    pv.style.display = 'none';
    nx.style.display = 'none';
    ct.style.display = 'none';
    wd.style.display = 'none';
  }

  function pad(x) {
    return (x < 10 ? '0' : '') + x;
  }

  function updateWishPos() {
    const step = wc.children[0].offsetWidth + 14;
    const i = Math.max(
      0,
      Math.min(list.length - 1, Math.round(wc.scrollLeft / step))
    );
    const d = wd.children;
    for (let k = 0; k < d.length; k++) {
      d[k].classList.toggle('on', k === i);
    }
    ct.textContent = pad(i + 1) + ' / ' + pad(list.length);
  }

  wc.addEventListener('scroll', updateWishPos);
  updateWishPos();

  pv.addEventListener('click', function () {
    wc.scrollBy({
      left: -(wc.children[0].offsetWidth + 14),
      behavior: 'smooth',
    });
  });

  nx.addEventListener('click', function () {
    wc.scrollBy({
      left: wc.children[0].offsetWidth + 14,
      behavior: 'smooth',
    });
  });

  document.getElementById('wsend').addEventListener('click', function () {
    const name = document.getElementById('wname').value.trim();
    const message = document.getElementById('wmsg').value.trim();
    const err = document.getElementById('werr');

    if (!name || !message) {
      err.textContent = 'Please add your name and your wish.';
      return;
    }

    const text =
      'Wishes for ' +
      COUPLE_NAME +
      ' \uD83D\uDC8C\n\n\u201C' +
      message +
      '\u201D\n\n\u2014 ' +
      name;

    const a = document.createElement('a');
    a.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();

    err.textContent = 'Opening WhatsApp… just press send. Thank you! \u2661';
  });
})();
