/* script.js
   Client-side interactions for the portfolio.
   - Gallery filters
   - Work modal population
   - GSAP animations + ScrollTrigger (respecting prefers-reduced-motion)
   - Before/After slider (mouse/touch/keyboard)
   - Contact form validation (demo)
*/

document.addEventListener('DOMContentLoaded', function(){
  // Utility: reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Set copyright year
  document.getElementById('year').textContent = new Date().getFullYear();

  // --- STAT COUNTERS ---
  function animateCounters(selector){
    document.querySelectorAll(selector).forEach(el => {
      const target = +el.getAttribute('data-target') || 0;
      let current = 0;
      if(prefersReducedMotion) { el.textContent = target; return; }
      const step = Math.max(1, Math.floor(target / 60));
      const iv = setInterval(()=>{
        current += step;
        if(current >= target){ el.textContent = target; clearInterval(iv); }
        else el.textContent = current;
      }, 12);
    });
  }
  animateCounters('.stat-number');

  // --- GALLERY FILTERS ---
  const filters = document.querySelectorAll('.filters [data-filter]');
  const items = document.querySelectorAll('.work-item');
  filters.forEach(btn => {
    btn.addEventListener('click', ()=>{
      filters.forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.getAttribute('data-filter');
      items.forEach(it => {
        const cat = it.getAttribute('data-category');
        if(f === 'all' || cat === f){ it.classList.remove('hide'); }
        else { it.classList.add('hide'); }
      });
    });
  });

  // --- WORK MODAL POPULATION (lightbox) ---
  const workModal = document.getElementById('workModal');
  workModal.addEventListener('show.bs.modal', function (event) {
    const button = event.relatedTarget;
    // store trigger to restore focus later
    workModal._trigger = button;
    const title = button.getAttribute('data-title');
    const desc = button.getAttribute('data-desc');
    const img = button.getAttribute('data-img');
    document.getElementById('workModalTitle').textContent = title;
    document.getElementById('workModalDesc').textContent = desc;
    const imgEl = document.getElementById('workModalImg');
    // set src and alt for accessibility
    imgEl.src = img;
    imgEl.alt = title + ' — project image';
  });

  // Ensure focus is restored after closing modal (Bootstrap handles but ensure accessibility)
  workModal.addEventListener('hidden.bs.modal', function (e){
    if(workModal._trigger && typeof workModal._trigger.focus === 'function'){
      try{ workModal._trigger.focus(); }catch(err){}
    }
  });

  // Smooth scroll for anchor links but respect reduced motion preference and sticky header
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function(e){
      const href = this.getAttribute('href');
      if(href === '#' || href === '') return;
      const target = document.querySelector(href);
      if(!target) return;
      e.preventDefault();
      const header = document.querySelector('.site-header');
      const offset = header ? header.offsetHeight + 8 : 0;
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      if(prefersReducedMotion) window.scrollTo(0, top);
      else window.scrollTo({top, behavior: 'smooth'});
      try{ history.pushState(null, '', href); }catch(e){}
    });
  });

  // --- GSAP ANIMATIONS ---
  if(!prefersReducedMotion && window.gsap && window.ScrollTrigger){
    gsap.registerPlugin(ScrollTrigger);

    // Hero parallax for shapes
    gsap.to('.shape-1', {y: -30, x: 20, rotation: 6, duration: 6, repeat: -1, yoyo: true, ease: 'sine.inOut'});
    gsap.to('.shape-2', {y: 20, x: -10, rotation: -6, duration: 8, repeat: -1, yoyo: true, ease: 'sine.inOut'});
    gsap.to('.shape-3', {y: -10, x: 10, rotation: 3, duration: 7, repeat: -1, yoyo: true, ease: 'sine.inOut'});

    // Fade in sections on scroll
    gsap.utils.toArray('section').forEach(section => {
      gsap.from(section, {
        y: 30, opacity:0, duration:0.7, ease:'power2.out',
        scrollTrigger:{ trigger: section, start:'top 85%' }
      });
    });

    // Metric counters using GSAP
    gsap.utils.toArray('.metric-number').forEach(el => {
      const target = +el.getAttribute('data-target');
      gsap.fromTo(el, {innerText:0}, {
        innerText: target, duration:1.2, snap:{innerText:1}, ease:'power1.out',
        scrollTrigger:{ trigger: el, start:'top 90%' },
        onUpdate: function(){ el.textContent = Math.round(el.innerText); }
      });
    });
  }

  // --- BEFORE / AFTER SLIDER ---
  (function(){
    const wrap = document.querySelector('.ba-wrap');
    if(!wrap) return;
    const beforeImg = wrap.getAttribute('data-before');
    const afterImg = wrap.getAttribute('data-after');
    wrap.style.backgroundImage = `url('${beforeImg}')`;
    const after = wrap.querySelector('.ba-after');
    after.style.backgroundImage = `url('${afterImg}')`;

    const handle = wrap.querySelector('.ba-handle');
    let dragging = false;

    function setPosition(percent){
      percent = Math.max(0, Math.min(100, percent));
      after.style.clipPath = `inset(0 ${100-percent}% 0 0)`; // reveal right-to-left
      handle.style.left = percent + '%';
      handle.setAttribute('aria-valuenow', String(Math.round(percent)));
    }
    setPosition(50);

    function onPointer(e){
      const rect = wrap.getBoundingClientRect();
      const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
      const percent = x / rect.width * 100;
      setPosition(percent);
    }

    handle.addEventListener('mousedown', ()=>dragging=true);
    window.addEventListener('mouseup', ()=>dragging=false);
    window.addEventListener('mousemove', (e)=>{ if(dragging) onPointer(e); });
    handle.addEventListener('touchstart', ()=>dragging=true, {passive:true});
    window.addEventListener('touchend', ()=>dragging=false);
    window.addEventListener('touchmove', (e)=>{ if(dragging) onPointer(e); }, {passive:true});

    // Click on wrap to move handle
    wrap.addEventListener('click', function(e){ if(e.target === handle) return; onPointer(e); });

    // Keyboard controls
    handle.addEventListener('keydown', function(e){
      let val = +handle.getAttribute('aria-valuenow') || 50;
      if(e.key === 'ArrowLeft') val -= 10;
      if(e.key === 'ArrowRight') val += 10;
      if(e.key === 'Home') val = 0;
      if(e.key === 'End') val = 100;
      setPosition(val);
    });

    // Buttons to set states
    document.querySelectorAll('.ba-controls [data-set]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const s = btn.getAttribute('data-set');
        setPosition(s === 'before' ? 0 : 100);
      });
    });
  })();

  // --- TIMELINE INTERACTIONS ---
  const steps = document.querySelectorAll('.timeline-step');
  const panel = document.getElementById('timelinePanel');
  const details = {
    discover: 'Kickoff workshops, stakeholder interviews, research and brief.',
    design: 'Sketches, moodboards, visual direction, and motion frames.',
    build: 'Production, development sprints, QA and optimisation.',
    deliver: 'Handoff, launch, documentation and training.'
  };
  steps.forEach(s => {
    const key = s.getAttribute('data-step');
    s.addEventListener('mouseenter', ()=> panel.textContent = details[key]);
    s.addEventListener('focus', ()=> panel.textContent = details[key]);
    s.addEventListener('mouseleave', ()=> panel.textContent = 'Hover a step to see details.');
  });

  // --- CLIENT LOGOS FADE-IN ON SCROLL ---
  const logos = document.querySelectorAll('.client-logos .client');
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(entry => { if(entry.isIntersecting) entry.target.classList.add('show'); });
  }, {threshold:0.15});
  logos.forEach(l=>obs.observe(l));

  // --- CONTACT FORM VALIDATION (demo only) ---
  const contactForm = document.getElementById('contactForm');
  contactForm.addEventListener('submit', function(e){
    e.preventDefault();
    e.stopPropagation();
    if(!contactForm.checkValidity()){
      contactForm.classList.add('was-validated');
      return;
    }
    // Demo success
    const notice = document.getElementById('contactNotice');
    notice.innerHTML = '<div class="alert alert-success">Demo only: message not actually sent. Thanks — I will reply in <strong>48hrs</strong>.</div>';
    contactForm.reset();
    contactForm.classList.remove('was-validated');
  });

  // Booking modal demo submit
  const bookForm = document.getElementById('bookForm');
  if(bookForm) bookForm.addEventListener('submit', function(e){ e.preventDefault();
    const modal = bootstrap.Modal.getInstance(document.getElementById('bookModal'));
    modal.hide();
    setTimeout(()=>alert('Booking request received (demo).'), 200);
  });

  // Keyboard: allow Esc to close open Bootstrap modals (Bootstrap already does this), ensure Escape returns focus
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ const open = document.querySelector('.modal.show'); if(open) open.querySelector('.btn-close')?.focus(); }});

});
