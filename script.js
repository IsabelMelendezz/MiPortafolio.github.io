const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// 1) secuencia de carga del inicio
addEventListener('load', () => requestAnimationFrame(() => document.body.classList.add('ready')));

// 2) tecnologías: genero el carrusel y lo duplico para que el loop sea continuo
const tech = [
  ['C#','C#','Sistema de Reparto'],['SQL Server','SQL','Sistema de Reparto'],['Entity Framework','EF','Sistema de Reparto'],['Git','Git','Sistema de Reparto'],
  ['Java','Jv','Ventas y Cuentas'],['NetBeans','NB','Ventas y Cuentas'],['JDBC','JDBC','Ventas y Cuentas'],['JasperReports','JR','Ventas y Cuentas'],['MySQL','My','Ventas y Cuentas'],
  ['Ubuntu Server','Ub','Infraestructura'],['VirtualBox','VB','Infraestructura'],['iptables','ipt','Infraestructura'],['Nginx','Ngx','Infraestructura'],['OpenVPN','VPN','Infraestructura'],['ISO 27001','ISO','Infraestructura']
];
const html = tech.map(([n, a, p]) => `<div class="chip"><span>${n}</span><b>${a}</b><small>${p}</small></div>`).join('');
const track = $('#techCarousel .track');
track.innerHTML = html + html;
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

// 5) menú hamburguesa
const toggle = $('#navToggle'), menu = $('#navLinks');
toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', menu.classList.toggle('is-open')));
links.forEach(l => l.addEventListener('click', () => { menu.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }));