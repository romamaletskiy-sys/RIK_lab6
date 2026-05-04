'use strict';

// ── SAMPLE ORDERS ──────────────────────────────────────────────
const SAMPLE_ORDERS = [
  { id:1, model:'Протез пальця (середній)',   client:'Андрій Шевченко',      material:'PETG', color:'Тілесний', status:'printing', priority:'high',   price:850,  deadline:'2026-05-07', note:'Розмір М, 0.15 мм шар, 30% заповн.', createdAt: Date.now()-86400000 },
  { id:2, model:'Підставка під монітор 27"',  client:'ФОП Кравченко Д.О.',   material:'PLA',  color:'Чорний',   status:'new',      priority:'medium', price:320,  deadline:'2026-05-12', note:'2 шт., знизу отвір під кабель', createdAt: Date.now()-3600000 },
  { id:3, model:'Корпус GPS-трекера v2',      client:'ТОВ Логістик Плюс',    material:'ABS',  color:'Чорний',   status:'printing', priority:'high',   price:1200, deadline:'2026-05-08', note:'5 шт., різьба M3 під гайки', createdAt: Date.now()-172800000 },
  { id:4, model:'Кріплення камери DJI Mini 3',client:'Максим Орлов',         material:'PETG', color:'Чорний',   status:'ready',    priority:'medium', price:450,  deadline:'2026-05-05', note:'Сумісний з рамою 5"', createdAt: Date.now()-259200000 },
  { id:5, model:'Шестерня редуктора z36 m1.5',client:'ТОВ Техмаш',           material:'ASA',  color:'Сірий',    status:'new',      priority:'high',   price:680,  deadline:'2026-05-09', note:'3 шт., потрібна підтримка', createdAt: Date.now()-1800000 },
  { id:6, model:'Брелок «Тризуб» (20 шт)',   client:'Олена Пономаренко',    material:'PLA',  color:'Синьо-жовт.',status:'done',   priority:'low',    price:600,  deadline:'2026-04-30', note:'Шар 0.2 мм, без підтримок', createdAt: Date.now()-604800000 },
  { id:7, model:'Корпус Arduino Mega + LCD',  client:'Marko Electronics',    material:'PLA',  color:'Білий',    status:'done',     priority:'medium', price:280,  deadline:'2026-04-28', note:'Кришка на 4 гвинти M2.5', createdAt: Date.now()-691200000 },
  { id:8, model:'Адаптер вентиляції 150→125', client:'Іван Коваль',          material:'PETG', color:'Білий',    status:'ready',    priority:'low',    price:190,  deadline:'2026-05-06', note:'Довжина 80 мм', createdAt: Date.now()-345600000 },
  { id:9, model:'Тримач для планшета в авто', client:'Сергій Литвин',        material:'PETG', color:'Чорний',   status:'new',      priority:'medium', price:380,  deadline:'2026-05-14', note:'Кріплення на дефлектор, iPad mini', createdAt: Date.now()-7200000 },
  { id:10,model:'Ручка для холодильника LG',  client:'Наталія Бойченко',     material:'ABS',  color:'Срібний',  status:'done',     priority:'low',    price:220,  deadline:'2026-04-25', note:'Крок різьби 1.25 мм, L=14 см', createdAt: Date.now()-864000000 },
];

// ── SAMPLE STOCK ───────────────────────────────────────────────
const SAMPLE_STOCK = [
  { id:1, name:'PLA — Білий',       brand:'Bambu Lab',  material:'PLA',  color:'Білий',    qty:870,  total:1000, minQty:200, price:420,  unit:'г', note:'Котушка 1 кг' },
  { id:2, name:'PLA — Чорний',      brand:'eSUN',       material:'PLA',  color:'Чорний',   qty:120,  total:1000, minQty:200, price:380,  unit:'г', note:'Котушка 1 кг, майже скінчилась!' },
  { id:3, name:'PETG — Прозорий',   brand:'Polymaker',  material:'PETG', color:'Прозорий', qty:650,  total:1000, minQty:150, price:480,  unit:'г', note:'PolyLite PETG' },
  { id:4, name:'ABS — Чорний',      brand:'FormFutura', material:'ABS',  color:'Чорний',   qty:80,   total:1000, minQty:200, price:410,  unit:'г', note:'EasyFil ABS, термоусадка мала' },
  { id:5, name:'ASA — Сірий',       brand:'Prusament',  material:'ASA',  color:'Сірий',    qty:780,  total:1000, minQty:150, price:560,  unit:'г', note:'Prusament ASA Galaxy Silver' },
  { id:6, name:'PETG — Чорний',     brand:'Bambu Lab',  material:'PETG', color:'Чорний',   qty:320,  total:1000, minQty:150, price:460,  unit:'г', note:'' },
  { id:7, name:'TPU — Синій 95A',   brand:'Bambu Lab',  material:'TPU',  color:'Синій',    qty:500,  total:500,  minQty:100, price:520,  unit:'г', note:'Котушка 0.5 кг' },
  { id:8, name:'Resin — Сірий',     brand:'Elegoo',     material:'Resin',color:'Сірий',    qty:320,  total:1000, minQty:200, price:850,  unit:'мл',note:'ABS-Like, для DLP-принтера' },
];

const STATUS_LABEL   = { new:'Нове', printing:'Друкується', ready:'Готове', done:'Видано' };
const STATUS_NEXT    = { new:'printing', printing:'ready', ready:'done' };
const STATUS_NEXT_LBL= { new:'→ Друкується', printing:'→ Готове', ready:'→ Видано' };
const PRIORITY_LABEL = { low:'Низький', medium:'Середній', high:'Високий' };
const MATERIALS      = ['PLA','PETG','ABS','ASA','TPU','Resin','Інше'];

// ── STATE ──────────────────────────────────────────────────────
let orders    = [];
let stock     = [];
let nextOId   = 1;
let nextSId   = 1;
let filter    = 'all';
let search    = '';

function load() {
  const so = localStorage.getItem('orders_v2');
  const ss = localStorage.getItem('stock_v1');
  orders = so ? JSON.parse(so) : SAMPLE_ORDERS.map(o => ({ ...o }));
  stock  = ss ? JSON.parse(ss) : SAMPLE_STOCK.map(s => ({ ...s }));
  nextOId = orders.reduce((m, o) => Math.max(m, o.id), 0) + 1;
  nextSId = stock.reduce((m, s)  => Math.max(m, s.id), 0) + 1;
}

function save() {
  localStorage.setItem('orders_v2', JSON.stringify(orders));
  localStorage.setItem('stock_v1',  JSON.stringify(stock));
}

// ── UTILITIES ──────────────────────────────────────────────────
function esc(v) {
  return String(v ?? '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function fmt(n) {
  return Number(n).toLocaleString('uk-UA');
}

function isOverdue(deadline, status) {
  if (!deadline || status === 'done') return false;
  const today = new Date(); today.setHours(0,0,0,0);
  return new Date(deadline + 'T00:00:00') < today;
}

function fmtDate(d) {
  if (!d) return '';
  return new Date(d + 'T00:00:00').toLocaleDateString('uk-UA', { day:'numeric', month:'short' });
}

function toast(msg, type = '') {
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' ' + type : '');
  el.textContent = msg;
  document.getElementById('toast-container').appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 2800);
}

function filtered() {
  return orders.filter(o => {
    const matchStatus = filter === 'all' || o.status === filter;
    const q = search.toLowerCase();
    const matchSearch = !q
      || o.model.toLowerCase().includes(q)
      || o.client.toLowerCase().includes(q)
      || (o.material||'').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });
}

// ── VIEW: ORDERS ───────────────────────────────────────────────
function viewOrders() {
  const list = filtered();
  const c = {
    all: orders.length,
    new: orders.filter(o => o.status==='new').length,
    printing: orders.filter(o => o.status==='printing').length,
    ready: orders.filter(o => o.status==='ready').length,
    done: orders.filter(o => o.status==='done').length,
  };
  const revenue = orders.filter(o => o.status==='done').reduce((s,o) => s+(o.price||0), 0);

  return `
    <div class="page-header">
      <div>
        <div class="page-title">Замовлення</div>
        <div class="page-subtitle">Всього: ${orders.length} &nbsp;·&nbsp; показано: ${list.length} &nbsp;·&nbsp; виручка: <strong style="color:var(--success)">${fmt(revenue)} грн</strong></div>
      </div>
      <a href="#/new" class="btn btn-primary">+ Нове замовлення</a>
    </div>

    <div class="stats-row">
      <div class="stat-card c-new">
        <div class="stat-label">Нові</div>
        <div class="stat-num">${c.new}</div>
      </div>
      <div class="stat-card c-print">
        <div class="stat-label">Друкується</div>
        <div class="stat-num">${c.printing}</div>
      </div>
      <div class="stat-card c-ready">
        <div class="stat-label">Готові</div>
        <div class="stat-num">${c.ready}</div>
      </div>
      <div class="stat-card c-done">
        <div class="stat-label">Видані</div>
        <div class="stat-num">${c.done}</div>
      </div>
    </div>

    <div class="filters">
      <div class="filter-tabs">
        ${[['all','Всі'],['new','Нові'],['printing','Друкується'],['ready','Готові'],['done','Видані']]
          .map(([v,l]) => `<button class="filter-tab${filter===v?' active':''}" data-filter="${v}">${l}${v!=='all'?` (${c[v]})`:''}</button>`)
          .join('')}
      </div>
      <div class="search-wrap">
        <input id="search" type="text" placeholder="Пошук за моделлю, клієнтом, матеріалом…" value="${esc(search)}" autocomplete="off">
      </div>
    </div>

    <div class="order-list" id="order-list">
      ${renderList(list)}
    </div>`;
}

function renderList(list) {
  if (list.length === 0) return `
    <div class="empty-state">
      <div class="empty-icon">🖨️</div>
      <div class="empty-title">Замовлень не знайдено</div>
      <div class="empty-desc">Спробуйте змінити фільтр або пошуковий запит.</div>
      <a href="#/new" class="btn btn-primary">+ Нове замовлення</a>
    </div>`;

  return list.map(o => {
    const overdue = isOverdue(o.deadline, o.status);
    const nextBtn = STATUS_NEXT[o.status]
      ? `<button class="btn-next" data-action="next" data-id="${o.id}">${STATUS_NEXT_LBL[o.status]}</button>`
      : '';
    return `
    <div class="order-card" data-status="${esc(o.status)}">
      <div>
        <div class="order-title">${esc(o.model)}</div>
        <div class="order-meta">
          <span class="order-client">👤 ${esc(o.client)}</span>
          <span class="badge badge-${esc(o.status)}">${STATUS_LABEL[o.status]}</span>
          <span class="badge badge-${esc(o.priority)}">${PRIORITY_LABEL[o.priority]}</span>
          ${o.material ? `<span style="font-size:11px;color:var(--muted);font-weight:600">🧵 ${esc(o.material)}${o.color?' / '+esc(o.color):''}</span>` : ''}
        </div>
        ${o.note ? `<div class="order-note">📝 ${esc(o.note)}</div>` : ''}
        <div class="order-footer">
          ${o.price ? `<span class="order-price">💰 ${fmt(o.price)} грн</span>` : ''}
          ${o.deadline ? `<span class="order-deadline${overdue?' overdue':''}">📅 ${overdue?'Прострочено: ':''}${fmtDate(o.deadline)}</span>` : ''}
          ${nextBtn}
        </div>
      </div>
      <div class="order-actions">
        <button class="btn btn-ghost btn-sm" data-action="edit"   data-id="${o.id}">✏️ Редаг.</button>
        <button class="btn btn-danger btn-sm" data-action="delete" data-id="${o.id}">🗑</button>
      </div>
    </div>`; }).join('');
}

// ── VIEW: NEW / EDIT ORDER ─────────────────────────────────────
function viewNew(editId = null) {
  const o = editId ? orders.find(x => x.id === editId) : null;
  const v = o || { model:'', client:'', material:'PLA', color:'', status:'new', priority:'medium', price:'', deadline:'', note:'' };

  return `
    <div class="page-header">
      <div>
        <div class="page-title">${o ? 'Редагувати замовлення' : 'Нове замовлення'}</div>
        <div class="page-subtitle">${o ? 'Змініть потрібні поля та збережіть' : 'Заповніть форму та натисніть «Зберегти»'}</div>
      </div>
    </div>
    <div class="form-card">
      <form id="order-form" novalidate>
        <input type="hidden" id="f-id" value="${o?o.id:''}">
        <div class="form-group">
          <label class="form-label" for="f-model">Назва моделі *</label>
          <input id="f-model" class="form-control" type="text" placeholder="Наприклад: Корпус для Arduino Mega" value="${esc(v.model)}" maxlength="100" autocomplete="off">
          <div class="form-error" id="err-model"></div>
        </div>
        <div class="form-group">
          <label class="form-label" for="f-client">Клієнт *</label>
          <input id="f-client" class="form-control" type="text" placeholder="Ім'я або назва організації" value="${esc(v.client)}" maxlength="80" autocomplete="off">
          <div class="form-error" id="err-client"></div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="f-material">Матеріал</label>
            <select id="f-material" class="form-control">
              ${MATERIALS.map(m=>`<option value="${m}" ${v.material===m?'selected':''}>${m}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="f-color">Колір</label>
            <input id="f-color" class="form-control" type="text" placeholder="Наприклад: Чорний" value="${esc(v.color)}" maxlength="40">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="f-status">Статус</label>
            <select id="f-status" class="form-control">
              ${Object.entries(STATUS_LABEL).map(([val,lbl])=>`<option value="${val}" ${v.status===val?'selected':''}>${lbl}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="f-priority">Пріоритет</label>
            <select id="f-priority" class="form-control">
              ${Object.entries(PRIORITY_LABEL).map(([val,lbl])=>`<option value="${val}" ${v.priority===val?'selected':''}>${lbl}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="f-price">Ціна (грн)</label>
            <input id="f-price" class="form-control" type="number" min="0" placeholder="0" value="${esc(v.price)}">
          </div>
          <div class="form-group">
            <label class="form-label" for="f-deadline">Дедлайн</label>
            <input id="f-deadline" class="form-control" type="date" value="${esc(v.deadline||'')}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="f-note">Примітки</label>
          <textarea id="f-note" class="form-control" placeholder="Кількість, особливості друку, шар, заповнення…">${esc(v.note||'')}</textarea>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">${o?'💾 Зберегти зміни':'✅ Додати замовлення'}</button>
          <a href="#/" class="btn btn-ghost">Скасувати</a>
        </div>
      </form>
    </div>`;
}

// ── VIEW: STOCK ────────────────────────────────────────────────
function viewStock(editId = null) {
  if (editId !== null) return viewStockForm(editId === 0 ? null : stock.find(s => s.id === editId));

  const lowCount = stock.filter(s => s.qty <= s.minQty).length;

  return `
    <div class="page-header">
      <div>
        <div class="page-title">Склад розхідників</div>
        <div class="page-subtitle">
          ${stock.length} позицій
          ${lowCount > 0 ? `&nbsp;·&nbsp; <span style="color:var(--danger);font-weight:700">⚠ Закінчується: ${lowCount}</span>` : '&nbsp;·&nbsp; <span style="color:var(--success);font-weight:600">Все в нормі</span>'}
        </div>
      </div>
      <a href="#/stock-new" class="btn btn-primary">+ Додати матеріал</a>
    </div>

    ${stock.length === 0 ? `
      <div class="empty-state">
        <div class="empty-icon">📦</div>
        <div class="empty-title">Склад порожній</div>
        <div class="empty-desc">Додайте перший матеріал до складу.</div>
        <a href="#/stock-new" class="btn btn-primary">+ Додати матеріал</a>
      </div>` : `
    <div class="stock-grid" id="stock-grid">
      ${stock.map(renderStockCard).join('')}
    </div>`}`;
}

function renderStockCard(s) {
  const pct  = Math.max(0, Math.min(100, Math.round((s.qty / s.total) * 100)));
  const low  = s.qty <= s.minQty;
  const cls  = pct > 40 ? 'ok' : pct > 15 ? 'warn' : 'crit';
  return `
    <div class="stock-card${low?' low-stock':''}">
      ${low ? '<div class="low-badge">Мало!</div>' : ''}
      <div class="stock-name">${esc(s.name)}</div>
      <div class="stock-brand">${esc(s.brand)} &nbsp;·&nbsp; ${esc(s.material)}</div>
      <div class="qty-bar-wrap"><div class="qty-bar ${cls}" style="width:${pct}%"></div></div>
      <div class="qty-text"><strong>${s.qty} ${esc(s.unit)}</strong> з ${s.total} ${esc(s.unit)} &nbsp;(${pct}%)</div>
      <div class="stock-price">Ціна: <strong>${fmt(s.price)} грн/кг</strong></div>
      ${s.note ? `<div class="order-note" style="margin-bottom:10px">📝 ${esc(s.note)}</div>` : ''}
      <div class="stock-actions">
        <div class="qty-controls">
          <button class="qty-btn" data-action="use100" data-id="${s.id}" title="Використати 100 ${s.unit}">−100 ${esc(s.unit)}</button>
          <button class="qty-btn" data-action="add100" data-id="${s.id}" title="Додати 100 ${s.unit}">+100 ${esc(s.unit)}</button>
        </div>
        <div class="stock-icons">
          <button class="btn btn-ghost btn-sm" data-action="edit-stock" data-id="${s.id}" title="Редагувати">✏️</button>
          <button class="btn btn-danger btn-sm" data-action="del-stock"  data-id="${s.id}" title="Видалити">🗑</button>
        </div>
      </div>
    </div>`;
}

// ── VIEW: STOCK FORM ───────────────────────────────────────────
function viewStockForm(s) {
  const v = s || { name:'', brand:'', material:'PLA', color:'', qty:1000, total:1000, minQty:200, price:'', unit:'г', note:'' };
  const isEdit = !!s;
  return `
    <div class="page-header">
      <div>
        <div class="page-title">${isEdit ? 'Редагувати матеріал' : 'Новий матеріал'}</div>
        <div class="page-subtitle">Заповніть дані про розхідник</div>
      </div>
    </div>
    <div class="form-card">
      <form id="stock-form" novalidate>
        <input type="hidden" id="sf-id" value="${s?s.id:''}">
        <div class="form-group">
          <label class="form-label" for="sf-name">Назва *</label>
          <input id="sf-name" class="form-control" type="text" placeholder="Наприклад: PLA — Білий" value="${esc(v.name)}" maxlength="80" autocomplete="off">
          <div class="form-error" id="err-sname"></div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="sf-brand">Виробник</label>
            <input id="sf-brand" class="form-control" type="text" placeholder="Bambu Lab, eSUN…" value="${esc(v.brand)}" maxlength="50">
          </div>
          <div class="form-group">
            <label class="form-label" for="sf-material">Матеріал</label>
            <select id="sf-material" class="form-control">
              ${MATERIALS.map(m=>`<option value="${m}" ${v.material===m?'selected':''}>${m}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="sf-color">Колір</label>
            <input id="sf-color" class="form-control" type="text" placeholder="Чорний" value="${esc(v.color)}" maxlength="40">
          </div>
          <div class="form-group">
            <label class="form-label" for="sf-unit">Одиниця виміру</label>
            <select id="sf-unit" class="form-control">
              <option value="г"  ${v.unit==='г' ?'selected':''}>г (грами)</option>
              <option value="мл" ${v.unit==='мл'?'selected':''}>мл (мілілітри)</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="sf-qty">Залишок</label>
            <input id="sf-qty" class="form-control" type="number" min="0" value="${v.qty}">
          </div>
          <div class="form-group">
            <label class="form-label" for="sf-total">Всього в упаковці</label>
            <input id="sf-total" class="form-control" type="number" min="1" value="${v.total}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="sf-min">Мін. залишок (попередження)</label>
            <input id="sf-min" class="form-control" type="number" min="0" value="${v.minQty}">
          </div>
          <div class="form-group">
            <label class="form-label" for="sf-price">Ціна грн/кг</label>
            <input id="sf-price" class="form-control" type="number" min="0" placeholder="0" value="${esc(v.price)}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="sf-note">Примітки</label>
          <textarea id="sf-note" class="form-control" placeholder="Особливості, де куплено…">${esc(v.note||'')}</textarea>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">${isEdit?'💾 Зберегти':'✅ Додати'}</button>
          <a href="#/stock" class="btn btn-ghost">Скасувати</a>
        </div>
      </form>
    </div>`;
}

// ── ROUTER ─────────────────────────────────────────────────────
function getRoute() {
  const h = window.location.hash.replace(/^#/,'') || '/';
  if (h === '/new')      return { name:'/new',   editId:null };
  if (h === '/stock')    return { name:'/stock',  editId:null };
  if (h === '/stock-new')return { name:'/stock',  editId:0 };
  let m;
  m = h.match(/^\/edit\/(\d+)$/);
  if (m) return { name:'/new', editId:parseInt(m[1]) };
  m = h.match(/^\/stock-edit\/(\d+)$/);
  if (m) return { name:'/stock', editId:parseInt(m[1]) };
  return { name:'/' };
}

function render() {
  const view  = document.getElementById('view');
  const route = getRoute();
  view.classList.add('fading');
  requestAnimationFrame(() => {
    let html = '';
    if      (route.name === '/')      html = viewOrders();
    else if (route.name === '/new')   html = viewNew(route.editId);
    else if (route.name === '/stock') html = viewStock(route.editId);
    else                              html = viewOrders();
    view.innerHTML = html;
    bindListeners(route);
    updateNav(route.name);
    requestAnimationFrame(() => view.classList.remove('fading'));
  });
}

function updateNav(name) {
  document.querySelectorAll('.nav-link').forEach(a => {
    const r = a.dataset.route;
    a.classList.toggle('active', r === name || (r === '/stock' && name === '/stock'));
  });
}

// ── LISTENERS ──────────────────────────────────────────────────
function bindListeners(route) {
  if (route.name === '/') {
    document.querySelectorAll('.filter-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        filter = btn.dataset.filter;
        document.getElementById('order-list').innerHTML = renderList(filtered());
        document.querySelectorAll('.filter-tab').forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
      });
    });

    const inp = document.getElementById('search');
    if (inp) inp.addEventListener('input', e => {
      search = e.target.value;
      document.getElementById('order-list').innerHTML = renderList(filtered());
    });

    document.getElementById('order-list').addEventListener('click', e => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const id = parseInt(btn.dataset.id);
      if (btn.dataset.action === 'edit')   { window.location.hash = `/edit/${id}`; }
      if (btn.dataset.action === 'delete') {
        if (!confirm('Видалити це замовлення?')) return;
        orders = orders.filter(o => o.id !== id);
        save(); toast('Замовлення видалено.'); render();
      }
      if (btn.dataset.action === 'next') {
        const o = orders.find(x => x.id === id);
        if (o && STATUS_NEXT[o.status]) { o.status = STATUS_NEXT[o.status]; save(); render(); }
      }
    });
  }

  if (route.name === '/new') {
    const form = document.getElementById('order-form');
    if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const modelEl = document.getElementById('f-model');
      const clientEl = document.getElementById('f-client');
      const model  = modelEl.value.trim();
      const client = clientEl.value.trim();
      let ok = true;
      document.getElementById('err-model').textContent = '';
      document.getElementById('err-client').textContent = '';
      modelEl.classList.remove('err'); clientEl.classList.remove('err');
      if (!model)  { modelEl.classList.add('err');  document.getElementById('err-model').textContent  = "Назва моделі є обов'язковою."; ok = false; }
      if (!client) { clientEl.classList.add('err'); document.getElementById('err-client').textContent = "Ім'я клієнта є обов'язковим."; ok = false; }
      if (!ok) return;
      const data = {
        model, client,
        material: document.getElementById('f-material').value,
        color:    document.getElementById('f-color').value.trim(),
        status:   document.getElementById('f-status').value,
        priority: document.getElementById('f-priority').value,
        price:    parseFloat(document.getElementById('f-price').value) || 0,
        deadline: document.getElementById('f-deadline').value || null,
        note:     document.getElementById('f-note').value.trim(),
      };
      const editId = parseInt(document.getElementById('f-id').value) || null;
      if (editId) {
        const idx = orders.findIndex(o => o.id === editId);
        if (idx !== -1) orders[idx] = { ...orders[idx], ...data };
        toast('Замовлення оновлено!', 'ok');
      } else {
        orders.unshift({ id: nextOId++, ...data, createdAt: Date.now() });
        toast('Замовлення додано!', 'ok');
      }
      save(); window.location.hash = '/';
    });
    document.getElementById('f-model')?.focus();
  }

  if (route.name === '/stock' && route.editId === null) {
    const grid = document.getElementById('stock-grid');
    if (!grid) return;
    grid.addEventListener('click', e => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const id = parseInt(btn.dataset.id);
      const s = stock.find(x => x.id === id);
      if (!s) return;
      if (btn.dataset.action === 'use100') {
        s.qty = Math.max(0, s.qty - 100);
        save(); toast(`-100 ${s.unit}`); grid.innerHTML = stock.map(renderStockCard).join('');
      }
      if (btn.dataset.action === 'add100') {
        s.qty = Math.min(s.total, s.qty + 100);
        save(); toast(`+100 ${s.unit}`, 'ok'); grid.innerHTML = stock.map(renderStockCard).join('');
      }
      if (btn.dataset.action === 'edit-stock') { window.location.hash = `/stock-edit/${id}`; }
      if (btn.dataset.action === 'del-stock') {
        if (!confirm(`Видалити «${s.name}» зі складу?`)) return;
        stock = stock.filter(x => x.id !== id);
        save(); toast('Матеріал видалено.'); render();
      }
    });
  }

  if (route.name === '/stock' && route.editId !== null) {
    const form = document.getElementById('stock-form');
    if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nameEl = document.getElementById('sf-name');
      const name = nameEl.value.trim();
      document.getElementById('err-sname').textContent = '';
      nameEl.classList.remove('err');
      if (!name) { nameEl.classList.add('err'); document.getElementById('err-sname').textContent = "Назва є обов'язковою."; return; }
      const data = {
        name,
        brand:    document.getElementById('sf-brand').value.trim(),
        material: document.getElementById('sf-material').value,
        color:    document.getElementById('sf-color').value.trim(),
        unit:     document.getElementById('sf-unit').value,
        qty:      parseInt(document.getElementById('sf-qty').value)   || 0,
        total:    parseInt(document.getElementById('sf-total').value) || 1000,
        minQty:   parseInt(document.getElementById('sf-min').value)   || 200,
        price:    parseFloat(document.getElementById('sf-price').value) || 0,
        note:     document.getElementById('sf-note').value.trim(),
      };
      const editId = parseInt(document.getElementById('sf-id').value) || null;
      if (editId) {
        const idx = stock.findIndex(s => s.id === editId);
        if (idx !== -1) stock[idx] = { ...stock[idx], ...data };
        toast('Матеріал оновлено!', 'ok');
      } else {
        stock.push({ id: nextSId++, ...data });
        toast('Матеріал додано!', 'ok');
      }
      save(); window.location.hash = '/stock';
    });
    document.getElementById('sf-name')?.focus();
  }
}

// ── BOOT ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  load(); render();
  window.addEventListener('hashchange', render);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const r = getRoute().name;
      if (r === '/new')   window.location.hash = '/';
      if (r === '/stock' && getRoute().editId !== null) window.location.hash = '/stock';
    }
  });
});
