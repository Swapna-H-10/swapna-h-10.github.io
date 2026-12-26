'use strict';

const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const links = [...nav.querySelectorAll('a')];
const header = document.querySelector('header');
const anchors = [...links, document.querySelector('.contact-button')];
const sections = anchors.map(link => document.querySelector(link.hash));

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  if (open) links[0].focus({preventScroll:true});
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
header.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('click', event => {
  if (!header.contains(event.target) && nav.classList.contains('open')) setMenu(false);
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width:48rem)').addEventListener('change', () => setMenu(false));

let active;
function highlightSection() {
  const top = header.offsetHeight + Math.min(130, window.innerHeight * .18);
  let current = sections.reduce((n, section, i) => section.getBoundingClientRect().top <= top ? i : n, 0);
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    current = sections.length - 1;
  }
  if (current === active) return;
  active = current;
  anchors.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightSection, {passive:true});
window.addEventListener('resize', highlightSection);
window.addEventListener('load', highlightSection);
highlightSection();

// Use one chart behind the entire document. Once the portrait scrolls away,
// the bars use the full visible height, even on a tall screen.
const hero = document.querySelector('.hero');
const art = hero.querySelector('.hero-art');
const chart = document.querySelector('.growth-bars');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const narrowScreen = matchMedia('(max-width:48rem)');
let bars = [], chartFrame = 0, sizeFrame = 0;
let paused = false;
const columns = Array.from(chart.children);
columns.forEach((bar, i) => {
  bar.style.setProperty('--phase', (-i * 1.19).toFixed(2) + 's');
  bar.style.setProperty('--cycle', (2.25 + (i * 7 % 9) * .19).toFixed(2) + 's');
  bar.style.setProperty('--amplitude', (3.6 + (i * 5 % 7) * .48).toFixed(2));
});
let chartTop, chartHeight, heroHeight, photoTop;
function fitChart() {
  const progress = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, window.scrollY / heroHeight));
  const origin = (1 - progress) * Math.min(photoTop, chartHeight * .62);
  const span = Math.min(chartHeight,heroHeight) * (1 - progress) + chartHeight * progress;
  chart.style.setProperty('--origin', origin + 'px');
  chart.style.setProperty('--unit', Math.max(1, (span - origin) / 100) + 'px');
}
function resizeChart() {
  chartTop = header.offsetHeight;
  chartHeight = chart.offsetHeight;
  heroHeight = hero.offsetHeight;
  photoTop = narrowScreen.matches ? heroHeight - art.offsetHeight : 0;
  bars = columns.filter(bar => bar.offsetWidth > 0);
  fitChart();
}
function restChart() {
  cancelAnimationFrame(chartFrame);
  columns.forEach(bar => {
    bar.style.removeProperty('--shift');
    bar.style.removeProperty('--focus');
  });
}
function followPointer(event) {
  if (reducedMotion.matches || paused) return;
  const x = event.clientX / chart.clientWidth;
  const y = Math.max(0, Math.min(1, (event.clientY - chartTop) / chartHeight));
  cancelAnimationFrame(chartFrame);
  chartFrame = requestAnimationFrame(() => {
    bars.forEach((bar, i) => {
      const distance = x - (i + .5) / bars.length;
      const proximity = Math.exp(-46 * distance * distance);
      const wave = 8 * Math.sin(distance * 16);
      const lift = (y - .5) * (20 + 23 * proximity) + wave - 10 * proximity;
      // Keep the top facets and a portion of every column on screen.
      const level = Number(bar.style.getPropertyValue('--level'));
      const shift = Math.max(level - 92, Math.min(level - 11, lift));
      bar.style.setProperty('--shift', shift.toFixed(2));
      bar.style.setProperty('--focus', (proximity * .22).toFixed(3));
    });
  });
}
resizeChart();
new ResizeObserver(resizeChart).observe(hero);
window.addEventListener('resize', resizeChart);
window.addEventListener('scroll', () => {
  if (sizeFrame) return;
  sizeFrame = requestAnimationFrame(() => {fitChart(); sizeFrame = 0;});
}, {passive:true});
window.addEventListener('pointermove', followPointer, {passive:true});
window.addEventListener('pointerdown', followPointer, {passive:true});
window.addEventListener('pointerup', event => {if (event.pointerType !== 'mouse') restChart();});
document.documentElement.addEventListener('pointerleave', restChart);
window.addEventListener('pointercancel', restChart);
window.addEventListener('blur', restChart);

// The negative delays spread the gold symbols out from the first visible frame.
const rain = document.querySelector('.currency-rain');
const toggle = document.querySelector('.rain-toggle');
let visible = false;
const signs = [0, 66.667, 100, 33.333, 66.667, 0, 33.333, 100];
for (let i = 0; i < 40; i++) {
  const drop = document.createElement('i');
  const period = 7 + ((i * 13) % 27) / 4;
  const style = drop.style;
  style.setProperty('--x', (1.25 + i * 2.47) + '%');
  style.setProperty('--period', period + 's');
  style.setProperty('--delay', -(i * .618 + .28) % 1 * period + 's');
  style.setProperty('--sway', (1.55 + (i * 3 % 11) * .19) + 's');
  style.setProperty('--symbol', signs[i % signs.length] + '%');
  style.setProperty('--size', (13 + i * 7 % 17) + 'px');
  style.setProperty('--shine', .44 + (i * 17 % 46) / 100);
  rain.append(drop);
}
function syncMotion() {
  const label = paused ? 'Resume background animations' : 'Pause background animations';
  chart.classList.toggle('paused', paused || document.hidden || reducedMotion.matches);
  toggle.hidden = reducedMotion.matches;
  toggle.title = label;
  toggle.setAttribute('aria-label', label);
  toggle.classList.toggle('paused', paused);
  rain.classList.toggle('running', visible && !paused && !document.hidden && !reducedMotion.matches);
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncMotion();
}).observe(rain);
toggle.addEventListener('click', () => {
  paused = !paused;
  cancelAnimationFrame(chartFrame);
  syncMotion();
  if (!paused) restChart();
});
document.addEventListener('visibilitychange', syncMotion);
reducedMotion.addEventListener('change', () => {restChart(); fitChart(); syncMotion();});
syncMotion();

// The project examples below use fictional figures solely to demonstrate the workflows.
const dialog = document.getElementById('project-dialog');
const detail = document.getElementById('project-content');
const money = new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', maximumFractionDigits:0});
const cashFlows = [[182000,148000], [226000,166000], [215000,183000]];
function updateExample(control) {
  detail.querySelectorAll('.switcher button').forEach(button => {
    button.setAttribute('aria-pressed', String(button === control));
  });
  if (control.hasAttribute('data-month')) {
    const [received, paid] = cashFlows[Number(control.dataset.month)];
    const totals = {in: received, out: paid, net: received - paid};
    detail.querySelectorAll('[data-value]').forEach(el => {
      el.textContent = money.format(totals[el.dataset.value]);
    });
    detail.querySelectorAll('.rail span').forEach((bar,i) => {
      bar.style.width = ((i === 0 ? received : paid) / 250000 * 100) + '%';
    });
    return;
  }
  let amount = 0, count = 0;
  const openOnly = control.dataset.filter === 'open';
  detail.querySelectorAll('tbody tr').forEach(row => {
    row.hidden = openOnly && !row.hasAttribute('data-open');
    if (!row.hidden) {
      count++;
      amount += Number(row.dataset.amount);
    }
  });
  const desc = detail.dataset.project === 'bank' ? 'entries · Total difference' : (openOnly ? 'pending invoices' : 'invoices');
  detail.querySelector('.row-summary').textContent = count + ' ' + desc + ' · ' + money.format(amount);
}

document.querySelectorAll('button[data-project]').forEach(button => {
  button.addEventListener('click', () => {
    const project = button.dataset.project;
    dialog.querySelector('h2').textContent = button.closest('article').querySelector('h3').textContent;
    detail.dataset.project = project;
    detail.replaceChildren(document.getElementById(project + '-project').content.cloneNode(true));
    updateExample(detail.querySelector('.switcher button'));
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});
detail.addEventListener('click', event => {
  const control = event.target.closest('.switcher button');
  if (control) updateExample(control);
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});

const copyButton = document.getElementById('copy-email');
const copyStatus = document.querySelector('.copy-status');
let copyTimer;
copyButton.addEventListener('click', async () => {
  const address = document.querySelector('.email-row a');
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    copyStatus.textContent = 'Email copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = 'Email selected. Use Copy to save it.';
  }
  copyTimer = setTimeout(() => { copyStatus.textContent = ''; }, 2800);
});
