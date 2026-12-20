/* Общий клиентский скрипт: меню, список запроса, модальное окно, формы, cookie. */
import { getItems, addItem, onChange, itemsAsText } from './request-store';

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
const base = document.documentElement.dataset.base || '';
const url = (p: string) => `${base}${p}`;

/* ---------- Тост ---------- */
let toastTimer: number | undefined;
export function toast(html: string) {
  const el = $('[data-toast]');
  const text = $('[data-toast-text]');
  if (!el || !text) return;
  text.innerHTML = html;
  el.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('is-visible'), 3600);
}

/* ---------- Счётчик запроса ---------- */
function renderCount() {
  const n = getItems().reduce((s, i) => s + (i.qty || 1), 0);
  $$('[data-req-count]').forEach((el) => {
    el.textContent = n ? String(n) : '';
    el.dataset.count = String(n);
  });
}
renderCount();
onChange(renderCount);

/* ---------- Плавающая шапка ---------- */
const sticky = $('[data-sticky]');
const header = $('.site-header');
if (sticky && header) {
  const onScroll = () => {
    const show = window.scrollY > header.offsetTop + header.offsetHeight + 40;
    if (show !== sticky.classList.contains('is-visible')) {
      sticky.classList.toggle('is-visible', show);
      sticky.setAttribute('aria-hidden', String(!show));
      $$('[tabindex]', sticky).forEach((el) => el.setAttribute('tabindex', show ? '0' : '-1'));
      if (!show && catalogOpenFrom === 'sticky') closeCatalog();
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- Каталог-мегаменю ---------- */
const panel = $('[data-catalog-panel]');
const backdrop = $('[data-backdrop]');
let catalogOpenFrom: 'main' | 'sticky' | null = null;

function openCatalog(btn: HTMLElement) {
  if (!panel) return;
  const bar = btn.closest('.hdr-nav, .hdr-top') as HTMLElement | null;
  const top = (bar?.getBoundingClientRect().bottom ?? 120) + 8;
  panel.style.top = `${top}px`;
  panel.style.setProperty('--panel-top', `${top}px`);
  panel.classList.add('is-open');
  backdrop?.classList.add('is-open');
  catalogOpenFrom = btn.closest('[data-sticky]') ? 'sticky' : 'main';
  $$('[data-catalog-toggle]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
}
function closeCatalog() {
  panel?.classList.remove('is-open');
  backdrop?.classList.remove('is-open');
  catalogOpenFrom = null;
  $$('[data-catalog-toggle]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
}
$$('[data-catalog-toggle]').forEach((btn) =>
  btn.addEventListener('click', () => (panel?.classList.contains('is-open') ? closeCatalog() : openCatalog(btn))),
);
backdrop?.addEventListener('click', () => {
  closeCatalog();
  closeMnav();
});
window.addEventListener('scroll', () => {
  if (catalogOpenFrom === 'main' && window.scrollY > 200) closeCatalog();
}, { passive: true });

function activateTab(slug: string) {
  $$('[data-cat-tab]').forEach((a) => a.classList.toggle('is-active', a.dataset.catTab === slug));
  $$('[data-cat-pane]').forEach((p) => ((p as HTMLElement).hidden = p.dataset.catPane !== slug));
}
$$('[data-cat-tab]').forEach((a) => {
  a.addEventListener('mouseenter', () => activateTab(a.dataset.catTab!));
  a.addEventListener('focus', () => activateTab(a.dataset.catTab!));
});

/* ---------- Выпадающие меню (тач и клавиатура) ---------- */
const canHover = window.matchMedia('(hover: hover)').matches;
$$('[data-drop-toggle]').forEach((a) => {
  a.addEventListener('click', (e) => {
    if (canHover) return;
    const li = a.closest('.nav-item');
    if (!li) return;
    if (!li.classList.contains('is-open')) {
      e.preventDefault();
      $$('.nav-item.is-open').forEach((x) => x !== li && x.classList.remove('is-open'));
      li.classList.add('is-open');
      a.setAttribute('aria-expanded', 'true');
    }
  });
  a.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const li = a.closest('.nav-item');
      li?.classList.add('is-open');
      (li?.querySelector('.dropdown a') as HTMLElement | null)?.focus();
    }
  });
});
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  if (!t.closest('.nav-item')) $$('.nav-item.is-open').forEach((x) => x.classList.remove('is-open'));
  if (panel?.classList.contains('is-open') && !t.closest('[data-catalog-panel]') && !t.closest('[data-catalog-toggle]')) closeCatalog();
});
$$('.nav-item').forEach((li) =>
  li.addEventListener('focusout', (e) => {
    if (!li.contains((e as FocusEvent).relatedTarget as Node)) li.classList.remove('is-open');
  }),
);

/* ---------- Мобильное меню ---------- */
const mnav = $('[data-mnav]');
/** Разделы каталога в мобильном меню строятся из мегаменю при первом открытии. */
function buildMnavCats() {
  const box = $('[data-mnav-cats]');
  if (!box || box.childElementCount) return;
  const chev = ($('[data-mnav-chev]') as HTMLTemplateElement | null)?.innerHTML ?? '';
  $$<HTMLAnchorElement>('[data-cat-tab]').forEach((tab) => {
    const pane = $(`[data-cat-pane="${tab.dataset.catTab}"]`);
    const det = document.createElement('details');
    const sum = document.createElement('summary');
    const icon = tab.querySelector('svg')?.cloneNode(true);
    if (icon) sum.append(icon);
    sum.append(tab.textContent?.trim() ?? '');
    sum.insertAdjacentHTML('beforeend', chev);
    const ul = document.createElement('ul');
    const all = document.createElement('li');
    all.innerHTML = '<a><b>Весь раздел</b></a>';
    all.querySelector('a')!.href = tab.href;
    ul.append(all);
    pane?.querySelectorAll<HTMLAnchorElement>('.cat-subs a').forEach((a) => {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = a.href;
      link.textContent = a.textContent;
      li.append(link);
      ul.append(li);
    });
    det.append(sum, ul);
    box.append(det);
  });
}
function openMnav() {
  if (!mnav) return;
  buildMnavCats();
  mnav.removeAttribute('inert');
  mnav.classList.add('is-open');
  backdrop?.classList.add('is-open');
  document.body.style.overflow = 'hidden';
}
function closeMnav() {
  if (!mnav) return;
  mnav.classList.remove('is-open');
  mnav.setAttribute('inert', '');
  backdrop?.classList.remove('is-open');
  document.body.style.overflow = '';
}
$$('[data-mnav-open]').forEach((b) => b.addEventListener('click', openMnav));
$$('[data-mnav-close]').forEach((b) => b.addEventListener('click', closeMnav));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCatalog();
    closeMnav();
    $$('.nav-item.is-open').forEach((x) => x.classList.remove('is-open'));
  }
});

/* ---------- Модальное окно «Получить КП» ---------- */
const modal = $<HTMLDialogElement>('#quote-modal');
document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-quote]');
  if (!btn || !modal) return;
  e.preventDefault();
  closeMnav();
  closeCatalog();
  const product = btn.dataset.product || '';
  const extra = btn.dataset.config ? $(btn.dataset.config)?.textContent?.trim() : '';
  const item = $('[data-modal-item]', modal);
  const itemText = $('[data-modal-item-text]', modal);
  const field = $<HTMLInputElement>('[data-field-product]', modal);
  const comment = $<HTMLTextAreaElement>('[data-field-comment]', modal);
  const qtyInput = btn.dataset.qty ? $<HTMLInputElement>(btn.dataset.qty) : null;
  const qty = qtyInput ? Number(qtyInput.value) || 1 : 1;
  if (item && itemText && field) {
    item.hidden = !product;
    itemText.textContent = product ? `${product}${qty > 1 ? ` — ${qty} шт.` : ''}` : '';
    field.value = product ? `${product}; кол-во: ${qty}` : '';
  }
  if (comment && extra) comment.value = `Конфигурация:\n${extra}`;
  else if (comment && !product) comment.value = '';
  const form = $('form', modal);
  form?.classList.remove('is-sent', 'is-error');
  modal.showModal();
});
$$('[data-modal-close]').forEach((b) => b.addEventListener('click', () => modal?.close()));
modal?.addEventListener('click', (e) => {
  if (e.target === modal) modal.close();
});

/* ---------- Добавить в запрос ---------- */
document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-add-request]');
  if (!btn) return;
  e.preventDefault();
  const d = btn.dataset;
  const qtyInput = d.qty ? $<HTMLInputElement>(d.qty) : null;
  const cfgEl = d.config ? $(d.config) : null;
  const config = cfgEl?.textContent?.trim() || '';
  addItem({
    slug: d.slug || '',
    title: d.title || '',
    pn: d.pn || '',
    url: d.url || '',
    art: d.art || '',
    qty: qtyInput ? Math.max(1, Number(qtyInput.value) || 1) : 1,
    config,
  });
  toast(`Добавлено в запрос. <a href="${url('/request/')}">Открыть список</a>`);
});

/* ---------- Копирование PN ---------- */
document.addEventListener('click', async (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-copy]');
  if (!btn) return;
  try {
    await navigator.clipboard.writeText(btn.dataset.copy || '');
    toast('Скопировано');
  } catch {
    toast('Не удалось скопировать');
  }
});

/* ---------- Кол-во (+/−) ---------- */
document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-step]');
  if (!btn) return;
  const input = btn.parentElement?.querySelector('input');
  if (!input) return;
  const min = Number(input.min || 0);
  const max = Number(input.max || 9999);
  const v = Math.min(max, Math.max(min, (Number(input.value) || 0) + Number(btn.dataset.step)));
  input.value = String(v);
  input.dispatchEvent(new Event('change', { bubbles: true }));
});

/* ---------- Формы ---------- */
function ticket() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}${p(d.getMonth() + 1)}-${Math.floor(1000 + Math.random() * 9000)}`;
}

$$<HTMLFormElement>('[data-request-form]').forEach((form) => {
  const files = $<HTMLInputElement>('input[type=file]', form);
  const list = $('[data-file-list]', form);
  const zone = $('[data-dropzone]', form);
  files?.addEventListener('change', () => {
    if (!list || !files.files) return;
    list.innerHTML = Array.from(files.files)
      .map((f) => `<li>📎 ${f.name.replace(/[<>&]/g, '')} <span class="muted">${(f.size / 1024 / 1024).toFixed(1)} МБ</span></li>`)
      .join('');
  });
  ['dragenter', 'dragover'].forEach((t) => zone?.addEventListener(t, () => zone.classList.add('is-over')));
  ['dragleave', 'drop'].forEach((t) => zone?.addEventListener(t, () => zone.classList.remove('is-over')));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    if (fd.get('website')) return; // бот
    const page = $<HTMLInputElement>('[data-field-page]', form);
    if (page) page.value = location.href;
    if (form.dataset.withItems) {
      const items = $<HTMLInputElement>('[data-field-items]', form);
      if (items) items.value = itemsAsText();
    }
    const data = new FormData(form);
    const btn = $<HTMLButtonElement>('button[type=submit]', form);
    btn?.setAttribute('disabled', '');
    form.classList.remove('is-error');
    const endpoint = form.dataset.endpoint;
    try {
      if (endpoint) {
        const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
      } else {
        await new Promise((r) => setTimeout(r, 500));
        const note = $('[data-demo-note]', form);
        if (note) note.hidden = false;
      }
      const t = $('[data-ticket]', form);
      if (t) t.textContent = ticket();
      form.classList.add('is-sent');
      form.dispatchEvent(new CustomEvent('request:sent', { bubbles: true }));
    } catch {
      form.classList.add('is-error');
    } finally {
      btn?.removeAttribute('disabled');
    }
  });
});

/* ---------- Cookie ---------- */
const cookie = $('[data-cookie]');
const COOKIE_KEY = 'site.cookie-consent';
if (cookie && !localStorage.getItem(COOKIE_KEY)) cookie.classList.add('is-visible');
$$('[data-cookie-accept]').forEach((b) =>
  b.addEventListener('click', () => {
    localStorage.setItem(COOKIE_KEY, JSON.stringify({ level: b.dataset.cookieAccept, at: new Date().toISOString() }));
    cookie?.classList.remove('is-visible');
    // Здесь подключается аналитика, если пользователь выбрал «Принять все».
  }),
);

/* ---------- Вкладки страницы товара ---------- */
const tabs = $$<HTMLAnchorElement>('[data-ptabs] a');
if (tabs.length && 'IntersectionObserver' in window) {
  const map = new Map(tabs.map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          tabs.forEach((a) => a.classList.remove('is-active'));
          map.get(en.target.id)?.classList.add('is-active');
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );
  map.forEach((_, id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
}
