const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// 1) intro: el nombre entra, se abre una foto entre las dos líneas, llena la pantalla y todo vuelve a su lugar
const card = $('#introCard');
const startIntro = () => {
  const b = document.body, root = document.documentElement, t = $('.hero-title');
  // sin animación si el usuario la reduce o si entra directo a una sección (#proyectos, etc.)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash) { b.classList.add('ready'); card.remove(); return; }
  scrollTo({ top: 0, behavior: 'instant' });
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
  at(3300, () => b.classList.add('i3'));
  at(4600, end);
};
document.readyState === 'complete' ? document.fonts.ready.then(startIntro) : addEventListener('load', () => document.fonts.ready.then(startIntro));

// 2) tecnologías: genero el carrusel y lo duplico para que el loop sea continuo
const tech = [
  ['HTML','html','Desarrollo web'],['JavaScript','javascript','Desarrollo web'],['PHP','php','Desarrollo web'],
  ['C#','csharp','Sistema de Reparto'],['SQL Server','sqlserver','Sistema de Reparto'],['Entity Framework','entityframework','Sistema de Reparto'],['Git','git','Sistema de Reparto'],
  ['Java','java','Ventas y Cuentas'],['NetBeans','netbeans','Ventas y Cuentas'],['JDBC','jdbc','Ventas y Cuentas'],['JasperReports','jasperreports','Ventas y Cuentas'],['MySQL','mysql','Ventas y Cuentas'],
  ['Ubuntu Server','ubuntu','Infraestructura'],['VirtualBox','virtualbox','Infraestructura'],['iptables','iptables','Infraestructura'],['Nginx','nginx','Infraestructura'],['OpenVPN','openvpn','Infraestructura'],['ISO 27001','iso27001','Infraestructura']
];
const html = tech.map(([n, ic, p]) => `<div class="chip"><span>${n}</span><i class="ico"><img src="img/tech/${ic}.svg" alt="${n}" loading="lazy"></i><small>${p}</small></div>`).join('');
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
}), { threshold: .2 });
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