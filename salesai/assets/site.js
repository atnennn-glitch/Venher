(() => {
  'use strict';
  // Local QA and standalone previews must not send events to the production pixel.
  if (!['venher-edu.space', 'www.venher-edu.space'].includes(window.location.hostname)) return;
  if (window.salesaiPixelReady) return;
  const pixelId = '1280398327139709';
  !function(f,b,e,v,n,t,s) {
    if (f.fbq) return;
    n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if (!f._fbq) f._fbq=n;
    n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
    t=b.createElement(e);t.async=true;t.src=v;
    s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s);
  }(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init', pixelId);
  window.fbq('trackSingle', pixelId, 'PageView', { content_name: 'SalesAI' });
  window.salesaiPixelReady = true;
  window.salesaiTrackLead = () => {
    try {
      window.fbq('trackSingle', pixelId, 'Lead', { content_name: 'SalesAI' });
    } catch (_) {
      // Analytics must not interrupt an accepted application.
    }
  };
})();

(() => {
  'use strict';
  const menu = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#navigation');
  function closeMenu() {
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Відкрити меню');
    navigation.classList.remove('open');
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    navigation.classList.toggle('open', open);
  });
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.header')) closeMenu();
  });

  const form = document.querySelector('#lead-form');
  const submit = document.querySelector('#submit-button');
  const error = document.querySelector('#form-error');
  const formContent = document.querySelector('#form-content');
  const success = document.querySelector('#form-success');
  const phone = form.elements.phone;
  phone.addEventListener('input', () => phone.setCustomValidity(''));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const digitCount = phone.value.replace(/\D/g, '').length;
    if (digitCount < 10 || digitCount > 15) {
      phone.setCustomValidity('Вкажіть коректний номер телефону: від 10 до 15 цифр.');
      phone.reportValidity();
      return;
    }
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    error.hidden = true;
    submit.disabled = true;
    submit.textContent = 'Надсилаємо заявку…';
    form.setAttribute('aria-busy', 'true');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const payload = {
        name: String(data.get('name') || '').trim(),
        phone: String(data.get('phone') || '').trim(),
        telegram: String(data.get('telegram') || '').trim(),
        niche: String(data.get('niche') || '').trim(),
        difficulties: 'SalesAI — впровадження AI-бота для продажів у Direct.\n' + String(data.get('difficulties') || '').trim(),
        website: String(data.get('website') || ''),
        pageUrl: window.location.href,
        submittedAt: new Date().toISOString()
      };
      const response = await fetch(form.getAttribute('action'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error('Submission failed');
      window.salesaiTrackLead?.();
      formContent.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      form.reset();
    } catch {
      error.replaceChildren(document.createTextNode('Не вдалося підтвердити відправлення. Спробуйте ще раз або '));
      const link = document.createElement('a');
      link.href = 'https://t.me/m/cYSO4NUOY2Ey';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'напишіть нам у Telegram';
      error.append(link, document.createTextNode('.'));
      error.hidden = false;
    } finally {
      window.clearTimeout(timeout);
      submit.disabled = false;
      submit.textContent = 'Обговорити впровадження';
      form.removeAttribute('aria-busy');
    }
  });
  document.querySelector('#another-request').addEventListener('click', () => {
    success.hidden = true;
    formContent.hidden = false;
    form.elements.name.focus({ preventScroll: true });
  });
  document.querySelector('#year').textContent = String(new Date().getFullYear());
})();

(() => {
  'use strict';
  const journey = document.querySelector('.journey');
  if (!journey) return;
  const rail = journey.querySelector('.journey-rail');
  const progress = journey.querySelector('.journey-progress');
  const steps = [...journey.querySelectorAll('.journey-step')];
  const markers = steps.map(step => step.querySelector('.step-marker'));
  let positions = [], start = 0, distance = 1, queued = false;
  function measure() {
    const top = journey.getBoundingClientRect().top;
    positions = markers.map(marker => {
      const r = marker.getBoundingClientRect();
      return r.top - top + r.height / 2;
    });
    start = positions[0];
    distance = Math.max(1, positions[positions.length - 1] - start);
    rail.style.top = start + 'px';
    rail.style.bottom = 'auto';
    rail.style.height = distance + 'px';
    requestUpdate();
  }
  function render() {
    queued = false;
    const readingPoint = window.innerHeight * 0.52 - journey.getBoundingClientRect().top;
    const filled = Math.max(0, Math.min(1, (readingPoint - start) / distance));
    progress.style.height = (filled * 100) + '%';
    let active = 0;
    steps.forEach((step, index) => {
      const reached = readingPoint >= positions[index];
      step.classList.toggle('is-reached', reached);
      if (reached) active = index;
    });
    steps.forEach((step, index) => step.classList.toggle('is-current', index === active));
  }
  function requestUpdate() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(render);
  }
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(journey);
  if (document.fonts?.ready) document.fonts.ready.then(measure);
  measure();
})();

(() => {
  const brands = document.querySelector('.experience-brands');
  const button = brands?.querySelector('.brand-motion-toggle');
  if (!button) return;
  button.addEventListener('click', () => {
    const paused = brands.dataset.paused !== 'true';
    brands.dataset.paused = String(paused);
    button.setAttribute('aria-pressed', String(paused));
    button.querySelector('span').textContent = paused ? 'Відновити рух' : 'Зупинити рух';
  });
})();

(() => {
  'use strict';
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('.visual-motion-toggle');
  const controllers = [];
  let paused = false;

  function sequence(root, frames, delay) {
    if (!root || !frames.length || frames.some(frame => frame.some(item => !item))) return;
    const items = [...new Set(frames.flat())];
    const state = { root, frames, delay, index: 0, timer: null, visible: false };
    function draw(index) {
      const current = new Set(frames[index] || []);
      items.forEach(item => item.classList.toggle('is-sequence-active', current.has(item)));
      root.dataset.motionStep = String(index);
    }
    function advance() {
      state.index = (state.index + 1) % frames.length;
      draw(state.index);
      state.timer = window.setTimeout(advance, delay);
    }
    state.sync = () => {
      window.clearTimeout(state.timer);
      state.timer = null;
      const running = state.visible && !document.hidden && !paused && !preference.matches;
      root.classList.toggle('is-motion-running', running);
      if (preference.matches) draw(-1);
      else draw(state.index);
      if (running) state.timer = window.setTimeout(advance, delay);
    };
    controllers.push(state);
    return state;
  }

  const hero = document.querySelector('.network-visual');
  if (hero) {
    const clockwise = ['product', 'direct', 'knowledge', 'strategy', 'scripts', 'conversations'];
    sequence(hero, clockwise.map(key => [hero.querySelector('[data-network-node="' + key + '"]'), hero.querySelector('[data-signal="' + key + '"]')]), 1800);
  }
  const knowledge = document.querySelector('.expert-knowledge-map');
  if (knowledge) {
    const nodes = knowledge.querySelectorAll('.knowledge-node');
    sequence(knowledge, [[nodes[0]], [nodes[1]], [knowledge.querySelector('.knowledge-hub')]], 1500);
  }
  const script = document.querySelector('.script-route');
  if (script) sequence(script, [...script.children].map(item => [item]), 1600);

  const byElement = new Map(controllers.map(state => [state.root, state]));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const state = byElement.get(entry.target);
        state.visible = entry.isIntersecting && entry.intersectionRatio >= 0.2;
        state.sync();
      });
    }, { threshold: [0, 0.2], rootMargin: '0px' });
    controllers.forEach(state => observer.observe(state.root));
  } else {
    controllers.forEach(state => { state.visible = true; });
  }
  function syncAll() {
    controllers.forEach(state => state.sync());
    if (toggle) {
      toggle.hidden = preference.matches;
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.querySelector('span').textContent = paused ? 'Відновити анімацію' : 'Зупинити анімацію';
    }
  }
  toggle?.addEventListener('click', () => { paused = !paused; syncAll(); });
  document.addEventListener('visibilitychange', syncAll);
  if (preference.addEventListener) preference.addEventListener('change', syncAll);
  else preference.addListener(syncAll);
  syncAll();
})();

(() => {
  'use strict';
  const system = document.querySelector('.pain-system');
  if (!system) return;
  const svg = system.querySelector('.pain-connections');
  const hub = system.querySelector('.pain-hub');
  const cards = [...system.querySelectorAll('.pain-card')];
  const narrow = window.matchMedia('(max-width: 820px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const track = system.querySelector('.pain-scroll-track');
  const dot = system.querySelector('.pain-scroll-dot');
  const tail = system.querySelector('.pain-mobile-tail');
  let queued = false, progressQueued = false, length = 0, firstY = 0, lastY = 1;
  const n = value => Math.round(value * 100) / 100;
  function positionDot() {
    progressQueued = false;
    if (!narrow.matches || reduced.matches || !length) return;
    const reading = window.innerHeight * .52 - system.getBoundingClientRect().top;
    const progress = Math.max(0,Math.min(1,(reading-firstY)/Math.max(1,lastY-firstY)));
    const point = track.getPointAtLength(length * progress);
    dot.setAttribute('cx',n(point.x));
    dot.setAttribute('cy',n(point.y));
    system.dataset.scrollProgress = progress.toFixed(4);
  }
  function requestProgress() {
    if (progressQueued) return;
    progressQueued = true;
    requestAnimationFrame(positionDot);
  }
  function draw() {
    queued = false;
    const bounds = system.getBoundingClientRect();
    const center = hub.getBoundingClientRect();
    const cx = center.left - bounds.left + center.width / 2;
    const cy = center.top - bounds.top + center.height / 2;
    svg.setAttribute('viewBox', '0 0 ' + n(bounds.width) + ' ' + n(bounds.height));
    system.dataset.layout = narrow.matches ? 'stack' : 'radial';
    const radii = [92, 149, 241];
    system.querySelectorAll('.pain-ring').forEach((ring, i) => {
      ring.setAttribute('cx', n(cx));
      ring.setAttribute('cy', n(cy));
      ring.setAttribute('r', radii[i] * Math.min(1, bounds.width / 1100));
    });
    let previous = { x: cx, y: cy + center.height / 2 + 13 };
    const pieces = [];
    firstY = previous.y;
    cards.forEach((card, index) => {
      const pin = card.querySelector('.pain-pin').getBoundingClientRect();
      const end = { x: pin.left - bounds.left + pin.width / 2, y: pin.top - bounds.top + pin.height / 2 };
      const path = system.querySelector('[data-pain-link="' + card.id.slice(5) + '"]');
      let d;
      if (narrow.matches) {
        if (index === 0) {
          const middle = (previous.y + end.y) / 2;
          d = `M${n(previous.x)} ${n(previous.y)}C${n(previous.x)} ${n(middle)} ${n(end.x)} ${n(middle)} ${n(end.x)} ${n(end.y)}`;
        } else {
          const before = cards[index-1].getBoundingClientRect();
          const current = card.getBoundingClientRect();
          const bridge = (before.bottom + current.top) / 2 - bounds.top;
          const radius = 15;
          const direction = Math.sign(end.x-previous.x);
          d = `M${n(previous.x)} ${n(previous.y)}L${n(previous.x)} ${n(bridge-radius)}Q${n(previous.x)} ${n(bridge)} ${n(previous.x+direction*radius)} ${n(bridge)}L${n(end.x-direction*radius)} ${n(bridge)}Q${n(end.x)} ${n(bridge)} ${n(end.x)} ${n(bridge+radius)}L${n(end.x)} ${n(end.y)}`;
        }
        pieces.push(d);
        previous = end;
      } else {
        const angle = Math.atan2(end.y - cy, end.x - cx);
        const radius = center.width / 2 + 13;
        const start = { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
        if (index === 6) {
          const delta = end.y - start.y;
          d = `M${n(start.x)} ${n(start.y)}C${n(start.x + 65)} ${n(start.y + delta * .38)} ${n(end.x - 65)} ${n(end.y - delta * .38)} ${n(end.x)} ${n(end.y)}`;
        } else {
          const delta = end.x - start.x;
          d = `M${n(start.x)} ${n(start.y)}C${n(start.x + delta * .42)} ${n(start.y)} ${n(end.x - delta * .38)} ${n(end.y)} ${n(end.x)} ${n(end.y)}`;
        }
      }
      path.setAttribute('d', d);
    });
    if (narrow.matches) {
      lastY = cards[cards.length-1].getBoundingClientRect().bottom - bounds.top - 10;
      const final = `M${n(previous.x)} ${n(previous.y)}L${n(previous.x)} ${n(lastY)}`;
      tail.setAttribute('d',final);
      pieces.push(final);
      track.setAttribute('d',pieces.join(' '));
      length = track.getTotalLength();
      requestProgress();
    } else {
      length = 0;
      track.setAttribute('d','');
      tail.setAttribute('d','');
      delete system.dataset.scrollProgress;
    }
  }
  function measure() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(draw);
  }
  window.addEventListener('resize', measure, {passive:true});
  window.addEventListener('scroll',requestProgress,{passive:true});
  if (reduced.addEventListener) reduced.addEventListener('change',requestProgress);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(system);
    cards.forEach(card => observer.observe(card));
  }
  document.fonts?.ready.then(measure);
  measure();
})();
