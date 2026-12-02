const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// 1) intro: el nombre entra, se abre una foto entre las dos líneas, llena la pantalla y todo vuelve a su lugar
const card = $('#introCard');
const startIntro = () => {
  const b = document.body, root = document.documentElement, t = $('.hero-title');
  // sin animación si el usuario la reduce o si entra directo a una sección (#proyectos, etc.)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash) { b.classList.add('ready'); card.remove(); return; }
  scrollTo({ top: 0, behavior: 'instant' });
  // enfoque de la tarjeta: COLLAR es la altura de la foto (0 = arriba, 1 = abajo) que se centra en la ventana pequeña.
  // Si quieres enfocar más arriba o más abajo, cambia solo este número.
  const COLLAR = 0.88;
  const im = $('img', card);
  let y3 = 0;
  if (im.naturalWidth) {
    const s = Math.max(innerWidth / im.naturalWidth, innerHeight / im.naturalHeight);
    const H = im.naturalHeight * s, want = -COLLAR * H, win = innerHeight * 0.34;
    im.style.width = im.naturalWidth * s + 'px';
    im.style.height = H + 'px';
    // ventana pequeña: el collar al centro, pero sin que la ventana se salga por debajo de la foto
    im.style.translate = `-50% ${Math.min(-win / 2, Math.max(want, win / 2 - H))}px`;
    // pantalla completa: la foto siempre cubre todo (sin franja gris abajo)
    y3 = Math.min(-innerHeight / 2, Math.max(want, innerHeight / 2 - H));
    im.style.transition = 'translate 1.2s cubic-bezier(.77,0,.18,1)';
  }
  // mido el nombre para centrarlo en pantalla y para saber cuánto separar las dos líneas
  const r = t.getBoundingClientRect();
  t.style.setProperty('--dy', (innerHeight / 2 - (r.top + r.height / 2)) + 'px');
  root.style.setProperty('--L', t.firstElementChild.getBoundingClientRect().height + 'px');
  b.style.overflow = 'hidden';
  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const end = () => { timers.forEach(clearTimeout); b.classList.add('i1', 'ready'); b.style.overflow = ''; removeEventListener('pointerdown', end); setTimeout(() => card.remove(), 2200); };
  addEventListener('pointerdown', end, { once: true }); // un toque salta la intro
  requestAnimationFrame(() => b.classList.add('i1'));
  at(1900, () => b.classList.add('i2'));
  at(3300, () => { b.classList.add('i3'); if (im.naturalWidth) im.style.translate = `-50% ${y3}px`; });
  at(4600, end);
};
document.readyState === 'complete' ? document.fonts.ready.then(startIntro) : addEventListener('load', () => document.fonts.ready.then(startIntro));

// 2) tecnologías: genero el carrusel y lo duplico para que el loop sea continuo
const tech = [
  ['HTML','html'],['JavaScript','javascript'],['PHP','php'],
  ['C#','csharp'],['SQL Server','sqlserver'],['Entity Framework','entityframework'],['Git','git'],
  ['Java','java'],['NetBeans','netbeans'],['JDBC','jdbc'],['JasperReports','jasperreports'],['MySQL','mysql'],
  ['Ubuntu Server','ubuntu'],['VirtualBox','virtualbox'],['iptables','iptables'],['Nginx','nginx'],['OpenVPN','openvpn'],['ISO 27001','iso27001']
];
const html = tech.map(([n, ic]) => `<div class="chip"><span>${n}</span><i class="ico"><img src="img/tech/${ic}.svg" alt="${n}" decoding="async"></i></div>`).join('');
const track = $('#techCarousel .track');
track.innerHTML = html + html;
// franja de tecnologías en el inicio (solo se muestra en celular)
const icons = tech.map(([n, ic]) => `<img src="img/tech/${ic}.svg" alt="">`).join('');
$('.hero-tech .track').innerHTML = icons + icons;
// el marquee de texto también se duplica
$$('.marquee .track').forEach(t => t.innerHTML += t.innerHTML + t.innerHTML + t.innerHTML);

// 3) revelado al hacer scroll (con escalonado en las tarjetas del índice)
$$('[data-stagger]').forEach(g => $$('.rv', g).forEach((el, i) => el.style.setProperty('--d', i * 0.15 + 's')));
$$('.divider').forEach(d => d.classList.add('pre'));
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); e.target.classList.remove('pre'); io.unobserve(e.target);
}), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
$$('.rv, .shot, .divider').forEach(el => io.observe(el));

// 4) enlace activo del menú según la sección visible
const links = $$('.nav-link');
const so = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => so.observe(s));

// 5) menú hamburguesa (pantalla completa, bloquea el scroll mientras está abierto)
const nav = $('#navbar'), toggle = $('#navToggle'), menu = $('#navLinks');
const setMenu = open => {
  menu.classList.toggle('is-open', open); nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : '';
};
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
links.forEach(l => l.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

// 6) animaciones de proyectos
// 6a) títulos grandes: separo cada línea (<br>) para que suba desde una máscara
$$('.big').forEach(h => {
  const lines = h.innerHTML.split(/<br\s*\/?>/i).map(s => s.trim()).filter(Boolean);
  h.setAttribute('aria-label', lines.join(' '));
  h.innerHTML = lines.map((l, i) => `<span class="ln" aria-hidden="true"><span style="--i:${i}">${l}</span></span>`).join('');
  h.classList.add('split');
});

// 6b) los logos 3D se inclinan hacia el cursor
$$('.tile').forEach(t => {
  t.addEventListener('pointermove', e => {
    const r = t.getBoundingClientRect();
    t.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
    t.style.setProperty('--py', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
  });
  t.addEventListener('pointerleave', () => { t.style.setProperty('--px', 0); t.style.setProperty('--py', 0); });
});

// 6c) clic en una tarjeta o en el título de un proyecto: centra título + imagen + contenido en la pantalla
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const focusProject = id => {
  const art = document.getElementById(id), div = art && art.previousElementSibling;
  if (!art || !div) return;
  const top = div.getBoundingClientRect().top + scrollY, bottom = art.getBoundingClientRect().bottom + scrollY;
  const h = bottom - top, navH = nav.offsetHeight, room = innerHeight - navH;
  // si el proyecto cabe en pantalla lo centro; si es más alto, dejo el título justo debajo del menú
  const y = h <= room ? top - navH - (room - h) / 2 : top - navH - 8;
  scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? 'auto' : 'smooth' });
  $$('.divider.is-active').forEach(d => d.classList.remove('is-active'));
  div.classList.add('is-active');
};
$$('a.tile, a.divider').forEach(a => {
  const id = (a.getAttribute('href') || '').slice(1);
  if (/^p\d+$/.test(id)) a.addEventListener('click', e => { e.preventDefault(); focusProject(id); });
});


// 7) demos en video: portada con play; el video de YouTube se carga solo al hacer clic
const stopDemo = d => {
  const f = $('iframe', d);
  if (f) { f.replaceWith(d._btn); d.classList.remove('playing'); }
};
$$('.demo').forEach(d => {
  const btn = $('.demo-btn', d);
  d._btn = btn;
  btn.addEventListener('click', () => {
    const id = d.dataset.yt;
    if (!id || id.startsWith('VIDEO_ID')) { console.warn('Falta el ID de YouTube en data-yt'); return; }
    // abriendo el archivo directo (file://) YouTube no deja incrustar: en ese caso lo abre en una pestaña nueva
    if (location.protocol === 'file:') { window.open('https://youtu.be/' + id, '_blank', 'noopener'); return; }
    $$('.demo.playing').forEach(stopDemo); // solo un video a la vez
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    f.title = d.dataset.title || 'Demo del proyecto';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    d.classList.add('playing');
    btn.replaceWith(f);
  });
});


/* ANIMACIONES PARA MI SECCION --- Acerca de mí */
(() => {
  const root = document.getElementById('about');
  const photo = document.getElementById('acPhoto');
  const cap = document.getElementById('acCap');
  const box = document.getElementById('acText');
  if (!root || !photo || !cap || !box) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;   

  const SLIDES_START = 4200;    
  const SLIDES_EVERY = 3800;     

  let k = 0;
  [...box.children].forEach(p => {
    const words = p.textContent.trim().split(/\s+/);
    p.textContent = '';
    words.forEach((w, i) => {
      if (i) p.append(' ');
      const s = document.createElement('span');
      s.className = 'w'; s.style.setProperty('--k', k++); s.textContent = w;
      p.append(s);
    });
  });

  let slides = [], cur = 0, timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; };

  const setCap = txt => {
    cap.classList.add('sw');
    later(350, () => { cap.textContent = txt; cap.classList.remove('sw'); });
  };
  const noAnim = fn => { root.classList.add('snap'); fn(); void root.offsetWidth; root.classList.remove('snap'); };

  const resetSlides = () => noAnim(() => { slides.forEach(s => s.classList.remove('on', 'out')); cur = 0; cap.textContent = slides[0] ? slides[0].dataset.cap : ''; });
  const show = i => {
    const next = slides[i], prev = slides[cur];
    if (!next || next === prev) return;
    noAnim(() => next.classList.remove('on', 'out'));
    prev.classList.remove('on'); prev.classList.add('out');
    next.classList.add('on');
    later(1100, () => noAnim(() => prev.classList.remove('out')));
    cur = i;
    setCap(next.dataset.cap);
  };

  const play = () => {
    stop();
    root.classList.add('armed'); root.classList.remove('run');
    resetSlides();                                                        
    later(350, () => root.classList.add('run'));
    later(700, () => { if (slides[0]) slides[0].classList.add('on'); }); 
    if (slides.length > 1) {
      const tick = () => { show((cur + 1) % slides.length); later(SLIDES_EVERY, tick); };
      later(SLIDES_START, tick);
    }
  };
  const settle = () => {
    stop();
    noAnim(() => { slides.forEach((s, i) => { s.classList.remove('out'); s.classList.toggle('on', i === 0); }); cur = 0; cap.textContent = slides[0] ? slides[0].dataset.cap : ''; });
    root.classList.add('armed', 'run');
  };

  const loaded = im => new Promise(res => {
    if (im.complete) return res(im.naturalWidth > 0);
    im.addEventListener('load', () => res(true), { once: true });
    im.addEventListener('error', () => res(false), { once: true });
  });
  (async () => {
    const all = [...photo.querySelectorAll('.ac-slide')];
    const ok = await Promise.all(all.map(s => loaded(s.querySelector('img'))));
    all.forEach((s, i) => { if (!ok[i]) s.remove(); });
    slides = all.filter((_, i) => ok[i]);
    console.info(`Acerca de mí: ${slides.length} foto(s) cargada(s)` + (slides.length < 2 ? ' → revisa los nombres de las imágenes (img/pintura-1.jpeg, etc.)' : ''));
    root.classList.add('armed');
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? play() : settle()), { rootMargin: '-20% 0px -20% 0px', threshold: 0 }).observe(root);
  })();
})();

// Acerca de mí (celular): slider de fotos con flechas y puntitos
(() => {
  const tr = $('#acTrack'), dots = $('#acDots'), prev = $('#acGal .prev'), next = $('#acGal .next');
  if (!tr || !dots) return;
  const cards = [...tr.children];
  dots.innerHTML = cards.map((_, i) => `<button type="button" aria-label="Foto ${i + 1}"></button>`).join('');
  const ds = [...dots.children];
  const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const cur = () => {
    if (tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 2) return cards.length - 1;
    let best = 0;
    cards.forEach((c, i) => { if (Math.abs(c.offsetLeft - tr.scrollLeft) < Math.abs(cards[best].offsetLeft - tr.scrollLeft)) best = i; });
    return best;
  };
  const go = i => tr.scrollTo({ left: cards[i].offsetLeft, behavior: smooth });
  const sync = () => {
    const i = cur();
    ds.forEach((d, k) => d.classList.toggle('on', k === i));
    prev.disabled = i === 0; next.disabled = i === cards.length - 1;
  };
  let raf; tr.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
  prev.addEventListener('click', () => go(Math.max(0, cur() - 1)));
  next.addEventListener('click', () => go(Math.min(cards.length - 1, cur() + 1)));
  ds.forEach((d, i) => d.addEventListener('click', () => go(i)));
  sync();
})();
window.__ok = true; // avisa a la red de seguridad del HTML que el script cargó bien