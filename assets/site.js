const root = document.documentElement, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Header: clear only at the very top, white as soon as the page moves, so the headline never runs through the menu.
const bar = $('.bar'), hero = $('.hero');
if (hero) {
  const set = () => bar.classList.toggle('clear', scrollY < 12);
  addEventListener('scroll', set, { passive: true }); set();
}

// Phone menu
const burger = $('.burger'), menu = $('.sheet-nav');
const toggle = (open) => {
  root.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.inert = !open;
};
menu.inert = true;
burger.addEventListener('click', () => toggle(!root.classList.contains('menu-open')));
menu.addEventListener('click', (e) => e.target.closest('a') && toggle(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { toggle(false); burger.focus(); } });
matchMedia('(min-width:1121px)').addEventListener('change', (e) => e.matches && toggle(false));

// Tabs: click, or arrow keys once one has focus
const tablist = (tabs, change) => {
  const show = (i, focus) => {
    tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; });
    change(i); if (focus) tabs[i].focus({ preventScroll: true });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (step) { e.preventDefault(); show((i + step + tabs.length) % tabs.length, true); }
    });
  });
};
const only = (list, i) => list.forEach((f, n) => f.classList.toggle('on', n === i));

// Student stories
tablist($$('.tabs button'), (i) => { only($$('.quotes figure'), i); only($$('.stories .photo img'), i); });

// What year is your student in? The year picked is carried to the form unless the visitor already chose one there.
const years = $$('.pick button'), yearField = $('#f-year');
let ownYear = false;
yearField?.addEventListener('change', () => { ownYear = true; });
const carry = (y) => { if (yearField && !ownYear) yearField.value = y; };
tablist(years, (i) => { only($$('.panels > div'), i); carry(years[i].textContent); });
$$('[data-year]').forEach((a) => a.addEventListener('click', () => carry(a.dataset.year)));

// Essay marks: a line in the list and its pen mark light up together
const marks = $$('.pen g[data-mark]'), lines = $$('.marks button');
const point = (k) => {
  marks.forEach((m) => m.classList.toggle('on', m.dataset.mark === k));
  lines.forEach((b) => b.setAttribute('aria-pressed', b.dataset.for === k));
};
lines.forEach((b) => b.addEventListener('click', () => point(b.dataset.for)));
marks.forEach((m) => m.addEventListener('click', () => point(m.dataset.mark)));

// Black and white to color
const wipe = $('.wipe');
if (wipe) {
  const input = $('input', wipe), put = (v) => wipe.style.setProperty('--x', v + '%');
  let touched = false;
  input.addEventListener('input', () => { touched = true; put(input.value); });
  // One short movement the first time it is seen, so it is clear the line can be dragged.
  if (!calm) new IntersectionObserver((en, ob) => {
    if (!en[0].isIntersecting) return; ob.disconnect();
    const t0 = performance.now(), run = (t) => {
      if (touched) return;
      const p = Math.min((t - t0) / 1900, 1), v = 50 + Math.sin(p * Math.PI * 2) * 15 * (1 - p * .35);
      put(v); input.value = v; if (p < 1) requestAnimationFrame(run); else { put(50); input.value = 50; }
    };
    setTimeout(() => requestAnimationFrame((t) => run(t)), 350);
  }, { threshold: .65 }).observe(wipe);
}

// Map points appear once
const map = $('.map');
if (map) new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { map.classList.add('seen'); ob.disconnect(); } }, { threshold: .35 }).observe(map);

// The contents list on Services and FAQs marks the section being read
const toc = $$('.toc a');
if (toc.length) {
  const box = toc[0].closest('.toc'), parts = toc.map((a) => document.getElementById(a.hash.slice(1)));
  let now = -1, queued = false;
  const mark = () => {
    queued = false;
    // A section counts once its heading reaches the spot where a click on the list would put it
    const line = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 108) + 24;
    let n = 0;
    parts.forEach((p, i) => { if (p.getBoundingClientRect().top <= line) n = i; });
    if (n === now) return;
    now = n;
    toc.forEach((a, i) => { a.classList.toggle('here', i === n); if (i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (box.scrollHeight > box.clientHeight) box.scrollTo({ top: toc[n].offsetTop - box.clientHeight / 2 });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(mark); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); mark();
}

// Open or close every answer at once
const all = $('.all');
if (all) {
  const qs = $$('.toc-layout details'), opened = () => qs.every((d) => d.open);
  const name = () => { all.textContent = opened() ? 'Close all answers' : 'Open all answers'; };
  all.hidden = false;
  all.addEventListener('click', () => { const to = !opened(); qs.forEach((d) => { d.open = to; }); });
  qs.forEach((d) => d.addEventListener('toggle', name));
}

// Open the question a link points to
const openHash = () => { const d = location.hash && document.getElementById(location.hash.slice(1)); if (d?.tagName === 'DETAILS') d.open = true; };
addEventListener('hashchange', openHash); openHash();

// Preview form: nothing is sent from this version of the site
const form = $('form');
if (form) form.addEventListener('submit', (e) => {
  e.preventDefault();
  const p = $('[role=status]', form);
  p.className = 'sent';
  p.textContent = 'This is a preview of the new site, so nothing was sent. To reach Pirie today, call 919-218-4735 or email anadvisorforcollege@gmail.com.';
});
