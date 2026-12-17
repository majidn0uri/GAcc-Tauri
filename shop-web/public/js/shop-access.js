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
