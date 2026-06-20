// Redline Executor - site JS
// Smooth reveal, mobile nav, and a subtle canvas hero background

const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
if (navToggle) {
  navToggle.addEventListener('click', () => {
    const open = mobileMenu.hasAttribute('hidden') ? false : true;
    if (open) {
      mobileMenu.setAttribute('hidden', '');
      navToggle.setAttribute('aria-expanded', 'false');
    } else {
      mobileMenu.removeAttribute('hidden');
      navToggle.setAttribute('aria-expanded', 'true');
    }
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', ()=>{
    mobileMenu.setAttribute('hidden','');
    navToggle.setAttribute('aria-expanded','false');
  }));
}

// Canvas redline grid
(function(){
  const c = document.getElementById('heroCanvas');
  if(!c) return;
  const ctx = c.getContext('2d', { alpha: true });
  let w, h, dpr, t = 0;
  let raf;

  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = c.clientWidth = c.parentElement.clientWidth;
    h = c.clientHeight = c.parentElement.clientHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize();
  window.addEventListener('resize', resize);

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function draw(){
    ctx.clearRect(0,0,w,h);
    // subtle vignette grid
    ctx.save();
    const cx = w/2, cy = h/2.35;
    const lines = 22;
    for(let i=0;i<lines;i++){
      const y = cy - 180 + i*28 + Math.sin((t+i*0.3)*0.02)*4;
      const alpha = 0.035 + (1 - Math.abs(i-lines/2)/(lines/2))*0.045;
      ctx.beginPath();
      ctx.moveTo(cx-900, y);
      ctx.lineTo(cx+900, y);
      ctx.strokeStyle = `rgba(255,80,80,${alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // sweeping redline
    const sweepY = cy + Math.sin(t*0.015)*14;
    const grad = ctx.createLinearGradient(cx-600, sweepY, cx+600, sweepY);
    grad.addColorStop(0, 'rgba(226,42,42,0)');
    grad.addColorStop(0.5, 'rgba(226,42,42,0.8)');
    grad.addColorStop(1, 'rgba(226,42,42,0)');
    ctx.beginPath();
    ctx.moveTo(cx-600, sweepY);
    ctx.lineTo(cx+600, sweepY);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(226,42,42,0.6)';
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();

    t++;
    if(!prefersReduced) raf = requestAnimationFrame(draw);
  }
  draw();
  document.addEventListener('visibilitychange', ()=>{
    if(document.hidden) cancelAnimationFrame(raf);
    else if(!prefersReduced) draw();
  });
})();

// Intersection reveal (lightweight)
const ro = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('in');
      ro.unobserve(e.target);
    }
  })
},{ threshold: .15 });

document.querySelectorAll('.feature, .runtime-card, .dl-card, .code-window').forEach(el=>{
  el.style.opacity = '0';
  el.style.transform = 'translateY(14px)';
  el.style.transition = 'opacity .55s ease, transform .55s ease';
  ro.observe(el);
});
const style = document.createElement('style');
style.textContent = `.in{opacity:1 !important; transform:none !important}`;
document.head.appendChild(style);
