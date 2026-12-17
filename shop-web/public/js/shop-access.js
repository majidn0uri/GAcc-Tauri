window.shopAccess = (() => {
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 const refs = new Map();
 const dark = matchMedia('(prefers-color-scheme: dark)');
 let chosen; try { chosen = localStorage.getItem('shop-color-mode'); } catch {}
 function color() { document.documentElement.dataset.colorMode = chosen || (dark.matches ? 'dark' : 'light'); }
 color(); dark.addEventListener('change', color);
 function toggleColor() { chosen = document.documentElement.dataset.colorMode === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('shop-color-mode', chosen); } catch {} color(); }

 motion.addEventListener('change', () => refs.forEach(ref => ref.invokeMethodAsync('MotionChanged', motion.matches).catch(() => {})));
 let observer;
 function init() {
   observer?.disconnect();
   const header = document.querySelector('.sh-head');
   if (header) { observer = new ResizeObserver(() => document.documentElement.style.setProperty('--header-height', header.getBoundingClientRect().height + 'px')); observer.observe(header); }
 }
 return { init, toggleColor, watchMotion(id, ref) { refs.set(id, ref); return motion.matches; }, unwatchMotion(id) { refs.delete(id); } };
})();
addEventListener('DOMContentLoaded', () => window.shopAccess.init());

// Roving tabindex and RTL keyboard operation for the palette radio group.
document.addEventListener('keydown', event => {
 const current = event.target.closest?.('.adm-pal[role="radio"]');
 if (!current || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
 const items = [...current.closest('[role="radiogroup"]').querySelectorAll('[role="radio"]')];
 const rtl = getComputedStyle(current).direction === 'rtl';
 let index = items.indexOf(current);
 if (event.key === 'Home') index = 0;
 else if (event.key === 'End') index = items.length - 1;
 else index += event.key === 'ArrowDown' || event.key === (rtl ? 'ArrowLeft' : 'ArrowRight') ? 1 : -1;
 event.preventDefault();
 const next = items[(index + items.length) % items.length]; next.focus(); next.click();
});

// Prevent router hash navigation from stealing the skip-link focus.
document.addEventListener('click', event => {
 if (!event.target.closest?.('.skip-link[href="#shop-main"]')) return;
 const main = document.getElementById('shop-main');
 if (!main) return;
 event.preventDefault(); event.stopPropagation();
 main.focus({preventScroll: true}); main.scrollIntoView({block: 'start', behavior: 'instant'});
}, true);
