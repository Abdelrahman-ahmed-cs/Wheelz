'use strict';

(() => {

// Load live fleet stats & featured pick from Express/MongoDB API
  fetch(API_BASE + '/vehicles')
    .then(res => res.json())
    .then(cars => {
      if (!Array.isArray(cars) || !cars.length) return;
      set('30:350', String(cars.length)); // Live total cars count
      const groups = [
        ['15:74', '15:78', cars.filter(c => c.seats <= 5 && c.rate < 1700)],
        ['15:84', '15:88', cars.filter(c => c.seats >= 5)],
        ['15:94', '15:98', cars.filter(c => /suv|crossover/i.test(c.image))],
        ['15:104', '15:108', cars.filter(c => c.driver)]
      ];
      for (const [countId, priceId, list] of groups) {
        if (!list.length) continue;
        set(countId, list.length + (list.length === 1 ? ' car' : ' cars'));
        const minRate = Math.min(...list.map(c => c.rate));
        set(priceId, 'from ' + wheelz.money(minRate) + ' / day');
      }
      // Hero price callout: cheapest car in the database
      const cheapest = cars.slice().sort((a, b) => a.rate - b.rate)[0];
      set('18:241', (cheapest.name + ' · ' + (cheapest.gearbox === 'automatic' ? 'Auto' : 'Manual')).toUpperCase());
      set('18:242', wheelz.money(cheapest.rate) + ' / day');
      const featured = cars.slice().sort((a, b) => (b.count || 0) - (a.count || 0))[0];
      if (featured) {
        set('28:275', Number(featured.rating).toFixed(1) + ' · ' + featured.count + ' rentals');
        const words = featured.name.split(' ');
        const titleEl = node('28:276');
        if (titleEl && titleEl.children.length >= 2) {
          titleEl.children[0].textContent = words[0];
          titleEl.children[1].textContent = words.slice(1).join(' ') || 'Edition';
        }
        set('28:281', featured.gearbox === 'automatic' ? 'Automatic' : 'Manual');
        set('28:287', featured.seats + ' seats');
        set('28:291', featured.km + ' km/day');
        const discounted = Math.round(featured.rate * 0.9);
        set('28:300', wheelz.money(discounted) + ' / day');
        set('28:299', wheelz.money(featured.rate));
        const img = one('img', node('28:266'));
        if (img) wheelzImages.setSource(img, carPhoto(featured));
        anchor(node('28:302'), link('vehicle', { id: featured.id }));
      }
    })
    .catch(err => console.warn('Home API fetch error:', err));

  const { node, one, all, set, button, anchor, link, searches } = wheelz;
  const search = searches[0];
  const destinations = [
    ['18:261', 'sidi-gaber'], ['18:265', 'borg-el-arab'],
    ['18:269', 'san-stefano'], ['18:273', 'host']
  ];
  const tabs = destinations.map(([id, pickup], index) => {
    const tab = button(node(id).parentElement, () => {
      search.setPickup(pickup);
      tabs.forEach(item => {
        item.setAttribute('aria-pressed', String(item === tab));
        item.classList.toggle('is-selected', item === tab);
      });
    });
    tab.setAttribute('aria-pressed', String(index === 0));
    return tab;
  });

  const categories = [['15:72', 'city'], ['15:82', 'family'], ['15:92', 'suv'], ['15:102', 'driver']];
  for (const [id, category] of categories) anchor(node(id), link('results', { category }));
  anchor(node('I16:158;12:45')?.parentElement, 'index.html#faq');
  for (const item of wheelz.all('#faq button, [data-node-id="16:153"] button')) {
    if (item.textContent.trim() === 'Compare cars') anchor(item, 'results.html');
  }

  const answers = [
    null,
    'The refundable deposit is released within 3 working days after an undamaged return.',
    'Rentals are billed in 24-hour blocks from pickup. Mileage follows the number of billed days.',
    'There is a 59-minute grace period. After that, the late fee in the vehicle’s policies applies.',
    'You can choose an available driver or add a child seat under Extras when you plan the rental.'
  ];
  const accordion = [181, 188, 194, 200, 206].map((id, index) => {
    const item = node('15:' + id);
    item.id = ['rental-documents', 'deposit', 'mileage', 'late-return', 'rental-extras'][index];
    const row = item.firstElementChild;
    const question = row.firstElementChild;
    const icon = one('img', row);
    const panel = item.children[1] || document.createElement('p');
    panel.id = 'faq-answer-' + (index + 1);
    if (answers[index]) {
      panel.textContent = answers[index];
      panel.className = 'faq-answer';
      panel.hidden = true;
      item.append(panel);
    }
    const trigger = button(row, () => change(trigger.getAttribute('aria-expanded') === 'true' ? -1 : index), question.textContent.trim());
    trigger.setAttribute('aria-controls', panel.id);
    trigger.setAttribute('aria-expanded', String(index === 0));
    return { item, trigger, panel, icon, index };
  });
  function change(active) {
    for (const { item, trigger, panel, icon, index } of accordion) {
      const open = index === active;
      item.classList.toggle('faq-is-open', open);
      item.classList.toggle('faq-is-closed', !open);
      trigger.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      const iconPath = 'assets/icons/icon-' + (open ? 'minus' : 'plus') + '.svg';
      if (icon && icon.getAttribute('src') !== iconPath) icon.src = iconPath;
    }
  }

  function openLinkedAnswer() {
    const item = accordion.find(entry => '#' + entry.item.id === location.hash);
    if (item) change(item.index);
  }
  window.addEventListener('hashchange', openLinkedAnswer);
  openLinkedAnswer();

  const firstReview = node('28:407');
  const reviewRow = firstReview.parentElement;
  const reviewCards = [firstReview, node('28:432'), node('28:457')];
  let reviewIndex = 0;
  function review(step) {
    reviewIndex = (reviewIndex + step + reviewCards.length) % reviewCards.length;
    reviewCards.forEach((_, index) => reviewRow.append(reviewCards[(reviewIndex + index) % reviewCards.length]));
  }
  button(node('28:484'), () => review(-1), 'Previous review');
  button(node('28:487'), () => review(1), 'Next review');

  // "On the road" gallery: list items swap the large photo; arrows and ←/→ step through.
  const road = one('.road');
  if (road) {
    const photo = one('.road-photo', road);
    const items = all('.road-item', road);
    const title = one('[data-road-title]', road);
    const labelText = one('[data-road-label]', road);
    const count = one('[data-road-count]', road);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let current = 0;
    let photoAnimation;
    let selection = 0;
    function select(index, focus = false) {
      const next = (index + items.length) % items.length;
      if (next === current) return;
      current = next;
      const requested = ++selection;
      const item = items[current];
      items.forEach(other => {
        const active = other === item;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      wheelzImages.setSource(photo, 'assets/img/' + item.dataset.src + '.webp');
      photo.alt = item.querySelector('strong').textContent;
      title.textContent = item.dataset.title;
      title.href = link('vehicle', { id: item.dataset.car });
      labelText.textContent = item.dataset.label;
      count.textContent = (current + 1) + ' / ' + items.length;
      photoAnimation?.cancel();
      if (!reduce.matches) photo.decode().then(() => {
        if (requested !== selection || reduce.matches) return;
        photoAnimation = photo.animate([{ opacity: .62 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
      }).catch(() => {});
      if (focus) item.focus();
    }
    items.forEach((item, index) => item.addEventListener('click', () => select(index)));
    one('.road-prev', road).addEventListener('click', () => select(current - 1));
    one('.road-next', road).addEventListener('click', () => select(current + 1));
    road.addEventListener('keydown', event => {
      if (!event.target.closest('.road-item')) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') { event.preventDefault(); select(current + 1, true); }
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') { event.preventDefault(); select(current - 1, true); }
    });
  }
})();
