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

  const scenarios = {
    shop: {
      title: 'Спочатку потреба, потім пропозиція',
      copy: 'Бот уточнює запит, щоб рекомендувати доречний продукт із вашої бази.',
      messages: [
        'Вітаю! Потрібен подарунок для подруги, але я не знаю, що обрати.',
        'Вітаю! Допоможу підібрати. Підкажіть бюджет і що подобається подрузі?',
        'До 1500 грн. Вона любить догляд за тілом.',
        'Підберу набори для догляду в межах бюджету. Які аромати їй ближчі: свіжі чи солодкі?'
      ],
      outcome: 'Виявили потребу · перейшли до підбору'
    },
    school: {
      title: 'Розуміє причину сумніву',
      copy: 'Замість тиску на клієнта бот уточнює заперечення й спирається на реальні умови продукту.',
      messages: [
        'Цікавить навчання, але боюся, що не вистачить часу.',
        'Розумію. Що складніше: відвідувати заняття за розкладом чи виділити час на практику?',
        'Саме розклад. Працюю до вечора.',
        'У цьому прикладі школа надає записи занять — їх можна дивитися у зручний час. Надіслати програму й обговорити навантаження?'
      ],
      outcome: 'Уточнили заперечення · запропонували наступний крок'
    },
    service: {
      title: 'Кваліфікує запит і передає контекст',
      copy: 'Бот збирає потрібні деталі, а менеджер долучається вже з розумінням задачі клієнта.',
      messages: [
        'Доброго дня! Хочу консультацію для свого бізнесу.',
        'Вітаю! Розкажіть, у якій ніші працюєте та яке питання хочете розібрати?',
        'Магазин одягу. Багато запитів, але мало замовлень.',
        'Зрозуміло, запит — конверсія переписок у замовлення. Передам його менеджеру для узгодження консультації. Коли вам зручніше бути на зв’язку?'
      ],
      outcome: 'Зібрали контекст · підготували передачу менеджеру'
    }
  };
  const messages = document.querySelector('#demo-messages');
  const scenarioButtons = document.querySelectorAll('[data-scenario]');
  const replay = document.querySelector('#replay');
  let currentScenario = 'shop';
  let replayTimeout;
  function showScenario(key, animate = false) {
    const scenario = scenarios[key];
    if (!scenario) return;
    currentScenario = key;
    window.clearTimeout(replayTimeout);
    replay.disabled = false;
    messages.classList.remove('replaying');
    scenarioButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.scenario === key)));
    document.querySelector('#insight-title').textContent = scenario.title;
    document.querySelector('#insight-copy').textContent = scenario.copy;
    const fragment = document.createDocumentFragment();
    scenario.messages.forEach((text, index) => {
      const bubble = document.createElement('div');
      bubble.className = 'bubble ' + (index % 2 === 0 ? 'customer' : 'agent');
      bubble.textContent = text;
      fragment.appendChild(bubble);
    });
    const outcome = document.createElement('div');
    outcome.className = 'demo-outcome';
    const check = document.createElement('span');
    check.textContent = '✓';
    check.setAttribute('aria-hidden', 'true');
    outcome.append(check, document.createTextNode(scenario.outcome));
    fragment.appendChild(outcome);
    messages.replaceChildren(fragment);
    if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void messages.offsetWidth;
      messages.classList.add('replaying');
      replay.disabled = true;
      replayTimeout = window.setTimeout(() => { replay.disabled = false; }, 2500);
    }
  }
  scenarioButtons.forEach(button => button.addEventListener('click', () => showScenario(button.dataset.scenario)));
  replay.addEventListener('click', () => showScenario(currentScenario, true));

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
