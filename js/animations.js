/** One-shot, compositor-only reveals. Content stays available without JavaScript. */
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.nav-links');
  const closeMenu = () => {navigation.classList.remove('is-open'); toggle.setAttribute('aria-expanded','false');};
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('is-open', open);
  });
  navigation?.addEventListener('click', event => {if (event.target.closest('a')) closeMenu();});
  document.addEventListener('keydown', event => {if(event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {closeMenu();toggle.focus();}});
  document.addEventListener('click', event => {if(!event.target.closest('.nav-wrapper') && toggle) closeMenu();});
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-clear-on-focus]').forEach(field => {
    field.addEventListener('focus', () => {
      const example = field.getAttribute('data-clear-on-focus');
      if (example && field.value === example) {
        field.value = '';
        field.removeAttribute('data-clear-on-focus');
        field.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  });
  const featureCards=[...document.querySelectorAll('#features-section .feature-card')];
  const canTilt=matchMedia('(hover: hover) and (pointer: fine)');
  if(window.gsap && canTilt.matches && !motion.matches) {
    featureCards.forEach(card=>{
      const tiltX=gsap.quickTo(card,'rotationX',{duration:.35,ease:'power2.out'});
      const tiltY=gsap.quickTo(card,'rotationY',{duration:.35,ease:'power2.out'});
      card.addEventListener('pointermove',event=>{
        const rect=card.getBoundingClientRect();
        const x=(event.clientX-rect.left)/rect.width-.5;
        const y=(event.clientY-rect.top)/rect.height-.5;
        card.style.setProperty('--pointer-x', ((x+.5)*100)+'%');
        card.style.setProperty('--pointer-y', ((y+.5)*100)+'%');
        tiltX(-y*9);tiltY(x*10);
      });
      card.addEventListener('pointerleave',()=>{tiltX(0);tiltY(0);});
    });
  }
  const heroImage = document.querySelector('.hero-rotating-bottle');
  const bottleImages = [...document.querySelectorAll('.bottle-slide-card .slide-img-box img')]
    .map(image => ({src:image.getAttribute('src'),alt:image.alt}))
    .filter((item,index,all)=>item.src && all.findIndex(candidate=>candidate.src===item.src)===index);
  let heroTimer;
  if (heroImage && bottleImages.length > 1) {
    let index = bottleImages.findIndex(item=>item.src===heroImage.getAttribute('src'));
    if(index<0)index=0;
    const advance=()=>{
      if(document.hidden||motion.matches)return;
      index=(index+1)%bottleImages.length;
      const next=bottleImages[index];
      heroImage.classList.add('is-changing');
      const preload=new Image();
      preload.onload=()=>{heroImage.src=next.src;heroImage.alt=next.alt;requestAnimationFrame(()=>heroImage.classList.remove('is-changing'));};
      preload.src=next.src;
    };
    heroTimer=window.setInterval(advance,3800);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInterval(heroTimer);else heroTimer=window.setInterval(advance,3800);});
    motion.addEventListener('change',event=>{if(event.matches)clearInterval(heroTimer);else heroTimer=window.setInterval(advance,3800);});
  }
  if (motion.matches || !('IntersectionObserver' in window)) return;
  const targets=[...document.querySelectorAll('.feature-card,.section-header,.order-preview-card,.order-form-card,.trust-banner')];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if(window.gsap) gsap.fromTo(entry.target,{y:14,opacity:0},{y:0,opacity:1,duration:.5,ease:'power2.out',overwrite:true});
      else entry.target.classList.add('reveal-enter');
      observer.unobserve(entry.target);
    });
  }, {threshold:.08});
  targets.forEach(element=>observer.observe(element));
  motion.addEventListener('change', event => {if(event.matches) {observer.disconnect();document.querySelectorAll('.reveal-enter').forEach(element => element.classList.remove('reveal-enter'));}});
});
