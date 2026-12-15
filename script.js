// ============================================================
// Configuration — edit these values to customize the invite
// ============================================================

// Target wedding ceremony date/time: Year, Month (0-indexed: 0 = Jan), Day, Hour, Min, Sec
const TARGET_DATE = new Date(2027, 0, 16, 16, 30, 0);

// Couple display name used for the empty wishes placeholder
const COUPLE_NAME = 'Nivetha & Nathaniel';

// ============================================================
// Light / Dark Theme Toggle (Sun & Moon Switch)
// ============================================================
const thmBtn = document.getElementById('thm');

(function () {
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');

  function getSavedTheme() {
    try {
      return localStorage.getItem('wedding-theme');
    } catch (e) {
      return null;
    }
  }

  function applyTheme(theme, persist) {
    const isDark = theme === 'dark';
    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    root.style.background = isDark ? '#2c1219' : '#fdebed';
    if (thmBtn) {
      thmBtn.setAttribute('aria-checked', String(isDark));
      thmBtn.setAttribute(
        'aria-label',
        isDark ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
    if (persist) {
      try {
        localStorage.setItem('wedding-theme', isDark ? 'dark' : 'light');
      } catch (e) {}
    }
  }

  const saved = getSavedTheme();
  applyTheme(saved || (media.matches ? 'dark' : 'light'), false);

  if (thmBtn) {
    thmBtn.addEventListener('click', function () {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
  }

  if (media.addEventListener) {
    media.addEventListener('change', function (e) {
      if (!getSavedTheme()) {
        applyTheme(e.matches ? 'dark' : 'light', false);
      }
    });
  }
})();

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
    if (thmBtn) thmBtn.classList.add('show');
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
// Shared Guestbook — Google Sheets + Apps Script (JSONP)
// ============================================================
(function () {
  const wc = document.getElementById('wcar');
  const wd = document.getElementById('wdots');
  const ct = document.getElementById('wcount');
  const pv = document.getElementById('wprev');
  const nx = document.getElementById('wnext');
  const nav = document.getElementById('wnav');
  const form = document.getElementById('wform');
  const submitBtn = document.getElementById('wsend');
  const statusEl = document.getElementById('werr');
  const viewAllBtn = document.getElementById('wall-btn');
  const allDialog = document.getElementById('wall-dialog');
  const allGrid = document.getElementById('wall-grid');
  const closeAllBtn = document.getElementById('wall-close');
  if (!wc || !form) return;

  const endpoint = String(window.WEDDING_WISHES_ENDPOINT || '').trim();
  const setupMessage =
    'The shared guestbook is being prepared. Check back soon to leave your wish.';
  let wishes = [];

  function pad(x) {
    return (x < 10 ? '0' : '') + x;
  }

  function showStatus(msg, isError) {
    statusEl.textContent = msg;
    statusEl.classList.toggle('is-error', Boolean(isError));
  }

  function jsonp(params) {
    return new Promise(function (resolve, reject) {
      const callbackName =
        'weddingWishCallback' + Date.now() + Math.floor(Math.random() * 10000);
      const script = document.createElement('script');
      const url = new URL(endpoint);
      Object.keys(params).forEach(function (key) {
        url.searchParams.set(key, params[key]);
      });
      url.searchParams.set('callback', callbackName);
      url.searchParams.set('_', String(Date.now()));

      let finished = false;
      function finish() {
        if (finished) return;
        finished = true;
        window.clearTimeout(timeout);
        delete window[callbackName];
        script.remove();
      }

      const timeout = window.setTimeout(function () {
        finish();
        reject(new Error('The guestbook took too long to respond. Please try again.'));
      }, 15000);

      window[callbackName] = function (result) {
        finish();
        if (result && result.ok) {
          resolve(result);
        } else {
          reject(
            new Error(
              (result && result.error) || 'We could not save your wish. Please try again.'
            )
          );
        }
      };

      script.onerror = function () {
        finish();
        reject(new Error('Could not reach the guestbook. Please try again in a moment.'));
      };

      script.src = url.toString();
      document.body.appendChild(script);
    });
  }

  function getStep() {
    const first = wc.children[0];
    return first ? first.offsetWidth + 14 : 1;
  }

  function getCurrentIndex() {
    const count = Math.max(1, wc.children.length);
    return Math.max(0, Math.min(count - 1, Math.round(wc.scrollLeft / getStep())));
  }

  function goToWish(idx) {
    const count = Math.max(1, wc.children.length);
    const clamped = Math.max(0, Math.min(count - 1, idx));
    wc.scrollTo({ left: clamped * getStep(), behavior: 'smooth' });
  }

  function updateWishPos() {
    const count = wc.children.length;
    if (count < 2) return;
    const i = getCurrentIndex();
    const dots = wd.children;
    for (let k = 0; k < dots.length; k++) {
      dots[k].classList.toggle('on', k === i);
    }
    ct.textContent = pad(i + 1) + ' / ' + pad(count);
    pv.disabled = i === 0;
    nx.disabled = i === count - 1;
  }

  function renderWishes() {
    wc.replaceChildren();
    wd.replaceChildren();

    const displayList = wishes.length
      ? wishes
      : [
          {
            name: COUPLE_NAME,
            message:
              'Be the first to leave us a wish. Every word from you will find a home right here.',
          },
        ];

    displayList.forEach(function (w, idx) {
      const card = document.createElement('div');
      card.className = 'wcard';

      const quote = document.createElement('div');
      quote.className = 'wq';
      quote.textContent = '\u201C';

      const msg = document.createElement('p');
      msg.className = 'wtx';
      msg.textContent = w.message;

      const author = document.createElement('div');
      author.className = 'script wn';
      author.textContent = w.name;

      card.appendChild(quote);
      card.appendChild(msg);
      card.appendChild(author);
      wc.appendChild(card);

      if (displayList.length > 1 && displayList.length <= 8) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Go to wish ' + (idx + 1));
        dot.addEventListener('click', function () {
          goToWish(idx);
        });
        wd.appendChild(dot);
      }
    });

    const hasMultiple = displayList.length > 1;
    nav.style.display = hasMultiple ? 'flex' : 'none';
    wd.style.display = hasMultiple && displayList.length <= 8 ? 'flex' : 'none';
    viewAllBtn.hidden = wishes.length === 0;

    wc.scrollLeft = 0;
    updateWishPos();
  }

  function renderAllWishes() {
    allGrid.replaceChildren();
    wishes.forEach(function (w) {
      const item = document.createElement('article');
      item.className = 'wdialog-card';

      const msg = document.createElement('p');
      msg.textContent = '\u201C' + w.message + '\u201D';

      const author = document.createElement('div');
      author.className = 'script wdialog-name';
      author.textContent = w.name;

      item.appendChild(msg);
      item.appendChild(author);
      allGrid.appendChild(item);
    });
  }

  async function loadWishes() {
    if (!endpoint) {
      renderWishes();
      showStatus(setupMessage, false);
      return;
    }

    try {
      const result = await jsonp({ action: 'list' });
      wishes = Array.isArray(result.wishes)
        ? result.wishes.filter(function (w) {
            return w && String(w.name || '').trim() && String(w.message || '').trim();
          })
        : [];
      renderWishes();
      if (allDialog && allDialog.open) renderAllWishes();
    } catch (err) {
      renderWishes();
      showStatus(err.message, true);
    }
  }

  wc.addEventListener('scroll', updateWishPos);
  window.addEventListener('resize', updateWishPos);

  pv.addEventListener('click', function () {
    goToWish(getCurrentIndex() - 1);
  });

  nx.addEventListener('click', function () {
    goToWish(getCurrentIndex() + 1);
  });

  wc.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToWish(getCurrentIndex() - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToWish(getCurrentIndex() + 1);
    }
  });

  // Mouse click-and-drag support on desktop
  let isDown = false;
  let startX = 0;
  let startScroll = 0;
  wc.addEventListener('mousedown', function (e) {
    if (wc.children.length < 2) return;
    isDown = true;
    startX = e.pageX;
    startScroll = wc.scrollLeft;
    wc.classList.add('dragging');
  });
  window.addEventListener('mousemove', function (e) {
    if (!isDown) return;
    e.preventDefault();
    wc.scrollLeft = startScroll - (e.pageX - startX);
  });
  window.addEventListener('mouseup', function () {
    if (!isDown) return;
    isDown = false;
    wc.classList.remove('dragging');
    goToWish(getCurrentIndex());
  });

  // View all wishes modal
  if (viewAllBtn && allDialog && closeAllBtn) {
    viewAllBtn.addEventListener('click', function () {
      renderAllWishes();
      allDialog.showModal();
    });
    closeAllBtn.addEventListener('click', function () {
      allDialog.close();
    });
    allDialog.addEventListener('click', function (e) {
      if (e.target === allDialog) allDialog.close();
    });
  }

  // Form submission to Google Sheets backend
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const data = new FormData(form);
    if (String(data.get('website') || '').trim()) return;

    const name = String(data.get('name') || '').trim().slice(0, 60);
    const message = String(data.get('message') || '').trim().slice(0, 500);

    if (!name || !message) {
      showStatus('Please add your name and your wish.', true);
      return;
    }

    if (!endpoint) {
      showStatus(setupMessage, true);
      return;
    }

    submitBtn.disabled = true;
    showStatus('Sending your lovely note…', false);
    try {
      await jsonp({ action: 'add', name: name, message: message, website: '' });
      form.reset();
      showStatus(
        'Your wish has been added. Thank you for being part of our story! \u2661',
        false
      );
      await loadWishes();
    } catch (err) {
      showStatus(err.message, true);
    } finally {
      submitBtn.disabled = false;
    }
  });

  renderWishes();
  loadWishes();
})();
