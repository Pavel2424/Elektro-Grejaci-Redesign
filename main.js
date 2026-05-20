/* ═══════════════════════════════════════
   ElektroGrejaci - Main JavaScript
═══════════════════════════════════════ */

// ─── PARTICLES ─── //
(function(){
  const container = document.getElementById('particles');
  const count = 18;
  for(let i=0; i<count; i++){
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random()*4+2;
    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%;
      top:${40+Math.random()*60}%;
      --dur:${6+Math.random()*10}s;
      --delay:${-Math.random()*14}s;
    `;
    container.appendChild(p);
  }
})();

// ─── CAROUSEL ─── //
const slides = Array.from(document.querySelectorAll('.hero-slide'));
const dots = Array.from(document.querySelectorAll('.carousel-dot'));
const progress = document.getElementById('carousel-progress');
let current = 0;
let autoTimer = null;
let progressAnim = null;

function goTo(idx){
  slides[current].classList.remove('active');
  dots[current].classList.remove('active');
  current = (idx + slides.length) % slides.length;
  slides[current].classList.add('active');
  dots[current].classList.add('active');
  restartProgress();
}

function restartProgress(){
  if(progressAnim) progressAnim.cancel();
  clearTimeout(autoTimer);
  progress.style.animation = 'none';
  progress.offsetHeight; // reflow
  progress.style.animation = 'progressBar 5s linear forwards';
  autoTimer = setTimeout(() => goTo(current + 1), 5000);
}

document.getElementById('carousel-prev').addEventListener('click', () => goTo(current - 1));
document.getElementById('carousel-next').addEventListener('click', () => goTo(current + 1));
dots.forEach(d => d.addEventListener('click', () => goTo(+d.dataset.idx)));

// swipe support
let touchStartX = 0;
document.getElementById('hero').addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, {passive:true});
document.getElementById('hero').addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if(Math.abs(dx) > 50) goTo(dx < 0 ? current+1 : current-1);
});

// pause on hover
document.getElementById('hero').addEventListener('mouseenter', () => { 
  clearTimeout(autoTimer); 
  progress.style.animationPlayState='paused'; 
});
document.getElementById('hero').addEventListener('mouseleave', () => {
  progress.style.animationPlayState='running';
  const remaining = parseFloat(getComputedStyle(progress).width) / document.getElementById('hero').offsetWidth;
  const timeLeft = (1 - remaining) * 5000;
  clearTimeout(autoTimer);
  autoTimer = setTimeout(() => goTo(current + 1), Math.max(500, timeLeft));
});

restartProgress();

// ─── THEME TOGGLE ─── //
function applyTheme(theme){
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('eg-theme', theme);
}

function toggleTheme(){
  const cur = document.documentElement.getAttribute('data-theme');
  applyTheme(cur === 'dark' ? 'light' : 'dark');
}

const saved = localStorage.getItem('eg-theme');
if(saved) applyTheme(saved);

document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
document.getElementById('theme-toggle-mob').addEventListener('click', toggleTheme);

// ─── HAMBURGER ─── //
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
  document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
});

document.querySelectorAll('.mob-link').forEach(a => {
  a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ─── SCROLL TOP ─── //
const scrollBtn = document.getElementById('scroll-top');
window.addEventListener('scroll', () => { 
  scrollBtn.classList.toggle('visible', window.scrollY > 400); 
}, {passive:true});

scrollBtn.addEventListener('click', () => {
  window.scrollTo({top:0, behavior:'smooth'});
});

// ─── FADE UP ANIMATIONS ─── //
const obs = new IntersectionObserver(entries => {
  entries.forEach(e => { 
    if(e.isIntersecting){ 
      e.target.classList.add('visible'); 
      obs.unobserve(e.target); 
    } 
  });
}, {threshold:0.12});

document.querySelectorAll('.fade-up').forEach(el => obs.observe(el));

// ─── FORM HANDLING ─── //
function handleSubmit(){
  const fname = document.getElementById('fname').value.trim();
  const femail = document.getElementById('femail').value.trim();
  const fphone = document.getElementById('fphone').value.trim();
  const fmsg = document.getElementById('fmsg').value.trim();
  const ftype = document.getElementById('ftype').value;
  
  // Validation
  if(!fname || !femail){
    alert('Ве молиме внесете име и е-пошта.');
    return;
  }
  
  if(!isValidEmail(femail)){
    alert('Внесете валидна е-пошта.');
    return;
  }
  
  if(!fmsg){
    alert('Ве молиме внесете порака.');
    return;
  }
  
  const btn = document.getElementById('send-btn');
  btn.disabled = true;
  
  const originalContent = btn.innerHTML;
  btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" style="width:16px;height:16px;animation:spin 1s linear infinite"><circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.3)" stroke-width="2"/><path d="M12 3a9 9 0 019 9" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg> Испраќање...`;
  
  // Prepare form data
  const formData = {
    name: fname,
    company: document.getElementById('fcompany').value.trim(),
    email: femail,
    phone: fphone,
    type: ftype,
    message: fmsg,
    timestamp: new Date().toISOString()
  };
  
  // Simulate sending (in real app, this would be an API call)
  setTimeout(() => {
    // In production, replace this with actual API call:
    // fetch('/api/send-message', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(formData)
    // }).then(response => handleFormResponse(response, btn, originalContent));
    
    handleFormResponse(true, btn, originalContent);
  }, 1200);
}

function handleFormResponse(success, btn, originalContent){
  if(success){
    document.getElementById('form-success').style.display = 'block';
    btn.innerHTML = '✓ Испратено!';
    
    // Reset form after delay
    setTimeout(() => {
      document.getElementById('fname').value = '';
      document.getElementById('fcompany').value = '';
      document.getElementById('femail').value = '';
      document.getElementById('fphone').value = '';
      document.getElementById('ftype').value = '';
      document.getElementById('fmsg').value = '';
      document.getElementById('form-success').style.display = 'none';
      btn.disabled = false;
      btn.innerHTML = originalContent;
    }, 3000);
  } else {
    alert('Грешка при слање на поракава. Обидите се повторно.');
    btn.disabled = false;
    btn.innerHTML = originalContent;
  }
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// ─── NAV ACTIVE STATE ─── //
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  let cur = '';
  sections.forEach(s => { 
    if(window.scrollY >= s.offsetTop - 90) cur = s.id; 
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if(href === '#' + cur){
      a.style.color = 'var(--accent2)';
    } else {
      a.style.color = '';
    }
  });
}, {passive:true});

// ─── SMOOTH SCROLL FOR ANCHOR LINKS ─── //
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if(href === '#') return;
    
    const target = document.querySelector(href);
    if(target) {
      e.preventDefault();
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
      
      // Close mobile menu if open
      if(mobileMenu.classList.contains('open')){
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      }
    }
  });
});

// ─── FORM ENTER KEY SUPPORT ─── //
document.getElementById('fmsg').addEventListener('keydown', function(e) {
  if(e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    handleSubmit();
  }
});

// ─── CONSOLE FEEDBACK ─── //
console.log('%cЕлектрогрејачи МИС-Х', 'font-size: 16px; font-weight: bold; color: #e8550a;');
console.log('Произведуваме електрични цевни грејачи со 25+ години искуство.');
