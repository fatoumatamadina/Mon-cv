
const delay = ms => new Promise(r => setTimeout(r, ms));

const cur  = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
let mx = -100, my = -100, rx = -100, ry = -100;

document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

;(function animRing() {
  rx += (mx - rx) * .12;
  ry += (my - ry) * .12;
  cur.style.left  = mx + 'px';
  cur.style.top   = my + 'px';
  ring.style.left = rx + 'px';
  ring.style.top  = ry + 'px';
  requestAnimationFrame(animRing);
})();

document.querySelectorAll('a, button, .exp-item, .form-item, .contact-item, .bullet-list li, .avatar-wrap')
  .forEach(el => {
    el.addEventListener('mouseenter', () => {
      cur.style.width = '20px'; cur.style.height = '20px';
      ring.style.width = '50px'; ring.style.height = '50px';
      ring.style.borderColor = 'rgba(90,62,43,.7)';
    });
    el.addEventListener('mouseleave', () => {
      cur.style.width = '12px'; cur.style.height = '12px';
      ring.style.width = '32px'; ring.style.height = '32px';
      ring.style.borderColor = 'rgba(90,62,43,.4)';
    });
  });

const canvas = document.getElementById('particles');
const ctx    = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const COLORS = ['rgba(196,176,154,', 'rgba(217,201,184,', 'rgba(176,144,112,'];
const particles = Array.from({ length: 55 }, () => ({
  x:   Math.random() * window.innerWidth,
  y:   Math.random() * window.innerHeight,
  r:   Math.random() * 2.2 + .4,
  vx:  (Math.random() - .5) * .35,
  vy:  (Math.random() - .5) * .35,
  col: COLORS[Math.floor(Math.random() * COLORS.length)],
  a:   Math.random() * .6 + .15,
}));

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.col + p.a + ')';
    ctx.fill();
  });

  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 90) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(196,176,154,${(1 - dist/90) * .18})`;
        ctx.lineWidth = .6;
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(drawParticles);
}
drawParticles();

async function runIntro() {
  await delay(1700);

  const intro = document.getElementById('intro');
  intro.classList.add('hide');

  await delay(900);
  intro.style.display = 'none';

  document.querySelector('.cv').classList.add('revealed');

  await delay(300);
  animateHeader();
}
function animateHeader() {
  const nameEl = document.querySelector('.header__name');
  nameEl.classList.add('reveal');

  const titleEl = document.querySelector('.header__title');
  const words   = titleEl.innerHTML.split(/(\s+|<br>)/).filter(Boolean);
  titleEl.innerHTML = words.map(w =>
    w.trim() === '' || w === '<br>'
      ? w
      : <span class="title-word">${w}</span>
  ).join(' ');

  titleEl.querySelectorAll('.title-word').forEach((w, i) => {
    setTimeout(() => {
      w.style.opacity   = '1';
      w.style.transform = 'translateY(0)';
    }, 200 + i * 90);
  });

  setTimeout(() => {
    document.querySelector('.header__bio').classList.add('show');
  }, 650);

  setTimeout(() => {
    document.querySelector('.avatar-wrap').classList.add('pop');
  }, 150);

  setTimeout(initScrollAnimations, 400);
}
function initScrollAnimations() {

  observe(
    document.querySelectorAll('.main-title, .sidebar__title'),
    el => el.classList.add('underline-grow'),
    { threshold: .5 }
  );

  observeStagger(
    document.querySelectorAll('.contact-item'),
    'show', 70
  );

  observeStagger(
    document.querySelectorAll('.bullet-list li'),
    'show', 55
  );

  document.querySelectorAll('.exp-item').forEach((item, i) => {
    observe([item], el => {
      setTimeout(() => {
        el.classList.add('show');

        const dot = el.querySelector('.exp-dot');
        setTimeout(() => dot.classList.add('burst'), 100);
      
        const line = el.querySelector('.exp-line');
        if (line) setTimeout(() => line.classList.add('drawn'), 250);
      }, i * 130);
    }, { threshold: .15 });
  });

 
  observeStagger(
    document.querySelectorAll('.form-item'),
    'show', 120
  );
}

function observe(els, cb, options = { threshold: .15 }) {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { cb(e.target); obs.unobserve(e.target); }
    });
  }, options);
  els.forEach(el => obs.observe(el));
}

function observeStagger(els, cls, staggerMs) {
  const arr = Array.from(els);
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const idx = arr.indexOf(e.target);
        setTimeout(() => e.target.classList.add(cls), idx * staggerMs);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: .12 });
  arr.forEach(el => obs.observe(el));
}

document.addEventListener('mousemove', e => {
  const avatarWrap = document.querySelector('.avatar-wrap');
  if (!avatarWrap) return;
  const rect = document.querySelector('.cv__header').getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top  + rect.height / 2;
  const dx = (e.clientX - cx) / rect.width  * 8;
  const dy = (e.clientY - cy) / rect.height * 8;
  avatarWrap.style.transform = `translate(${dx}px, ${dy}px)`;
});

document.querySelector('.cv').addEventListener('click', function(e) {
  const r    = document.createElement('span');
  const rect = this.getBoundingClientRect();
  const s    = 70;
  Object.assign(r.style, {
    position:'absolute', width:s+'px', height:s+'px',
    borderRadius:'50%', background:'rgba(176,144,112,.22)',
    left:(e.clientX - rect.left - s/2)+'px',
    top:(e.clientY - rect.top  - s/2)+'px',
    transform:'scale(0)', pointerEvents:'none',
    transition:'transform .6s ease, opacity .6s ease', opacity:'1',
  });
  this.style.position = 'relative';
  this.appendChild(r);
  requestAnimationFrame(() => { r.style.transform='scale(8)'; r.style.opacity='0'; });
  setTimeout(() => r.remove(), 700);
});

document.addEventListener('DOMContentLoaded', runIntro);