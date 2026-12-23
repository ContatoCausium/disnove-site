// Disnove sobre a estrutura do Gaivota (ProfitizeBuild).
// Regra da casa: a rolagem dirige só o que é contínuo (vídeo, janela, duna, carros); todo texto entra e sai por tempo.
import './styles/site.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { framePlayer } from './motion/frame-scroll.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const BASE = import.meta.env.BASE_URL;
const REDUZIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const celular = matchMedia('(max-width: 820px), (max-aspect-ratio: 4/5)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const io2 = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const io3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
history.scrollRestoration = 'manual';

const LOJAS = [
  { nome: 'Arruda', fone: '(81) 98844-0628', wa: '5581988440628', end: 'Av. Beberibe, 690, Encruzilhada' },
  { nome: 'Caxangá', fone: '(81) 99275-2864', wa: '5581992752864', end: 'Av. Caxangá, 3217, Iputinga' },
];
const MODELOS = ['Tera', 'Nivus', 'T-Cross', 'Taos', 'Tiguan R-Line', 'ID.4', 'Polo Track', 'Polo', 'Golf GTI', 'Virtus', 'Jetta GLI', 'Saveiro', 'Amarok', 'ID. Buzz'];

/* ── máscara de linha: sobe de 140% da própria altura; sai mais rápido do que entra ── */
function linhas(els) {
  const o = { on: false, sp: null, tl: null };
  const montar = () => {
    o.sp?.revert();
    o.sp = new SplitText(els, { type: 'lines', mask: 'lines', linesClass: 'ln' });
    gsap.set(o.sp.lines, { yPercent: o.on ? 0 : 140 });
  };
  montar();
  let w = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; o.tl?.kill(); montar(); } });
  o.show = (dir = 1, delay = 0) => {
    if (o.on) return; o.on = true; o.tl?.kill();
    if (REDUZIDO) return gsap.set(o.sp.lines, { yPercent: 0 });
    o.tl = gsap.fromTo(o.sp.lines, { yPercent: 140 * dir }, { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.075, delay });
  };
  o.hide = (dir = 1) => {
    if (!o.on) return; o.on = false; o.tl?.kill();
    if (REDUZIDO) return gsap.set(o.sp.lines, { yPercent: 140 });
    o.tl = gsap.to(o.sp.lines, { yPercent: -140 * dir, duration: 0.42, ease: 'power3.in', stagger: 0.035 });
  };
  return o;
}

/* ── marcos de texto: a rolagem só decide qual janela está ativa ── */
function marcos(raiz, janelas) {
  const lista = Object.entries(janelas).map(([k, [a, b]]) => {
    const el = $(`[data-beat="${k}"]`, raiz);
    return { el, a, b, rot: $('.beat__l', el), m: linhas($$('h2, .beat__p', el)) };
  });
  lista.forEach((d) => d.rot && gsap.set(d.rot, { clipPath: 'inset(0 0 100% 0)' }));
  let atual = -1;
  return (v, dir = 1) => {
    const i = lista.findIndex((d) => v >= d.a && v < d.b);
    if (i === atual) return;
    const sai = lista[atual], entra = lista[i];
    atual = i;
    if (sai) {
      sai.el.classList.remove('is-live'); sai.m.hide(dir);
      gsap.to(sai.rot, { clipPath: dir > 0 ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)', duration: 0.4, ease: 'power3.in', overwrite: true });
      gsap.delayedCall(0.6, () => { if (!sai.m.on) sai.el.classList.remove('is-on'); });
    }
    if (entra) {
      entra.el.classList.add('is-on', 'is-live'); entra.m.show(dir, sai ? 0.2 : 0);
      gsap.fromTo(entra.rot, { clipPath: dir > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: 0.9, ease: 'expo.out', delay: sai ? 0.2 : 0, overwrite: true });
    }
  };
}

/* ── contador mecânico: cada dígito é uma coluna 0–9 atrás de uma janela de 1em ── */
function odometro(el) {
  const txt = el.dataset.odo, col = '0123456789'.repeat(4).split('').map((n) => `<span>${n}</span>`).join('');
  el.setAttribute('role', 'text'); el.setAttribute('aria-label', txt);
  el.innerHTML = [...txt].map((c) => (/\d/.test(c) ? `<span class="odo__d" aria-hidden="true"><span class="odo__c">${col}</span></span>` : `<span class="odo__s" aria-hidden="true">${c}</span>`)).join('');
  const cols = $$('.odo__c', el), cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
  const larg = (d) => `${(ctx.measureText(d).width / fs).toFixed(4)}em`;
  gsap.set(cols, { yPercent: 0, opacity: 0 });
  [...txt].filter((c) => /\d/.test(c)).forEach((d, i) => (cols[i].parentElement.style.width = larg(d)));
  return (para = txt) => {
    const ds = [...para].filter((c) => /\d/.test(c));
    el.setAttribute('aria-label', para);
    cols.forEach((c, i) => gsap.to(c.parentElement, { width: larg(ds[i]), duration: REDUZIDO ? 0 : 0.9, ease: 'expo.out', overwrite: true }));
    cols.forEach((c, i) => gsap.to(c, { yPercent: -(20 + +ds[i]) * 2.5, opacity: 1, duration: REDUZIDO ? 0 : 1.9, ease: 'expo.out', delay: REDUZIDO ? 0 : (cols.length - 1 - i) * 0.06, overwrite: true }));
  };
}
const umaVez = (gatilho, fn, start = 'top 84%') => ScrollTrigger.create({ trigger: gatilho, start, once: true, onEnter: fn });

/* ── 01–02: o palco, um pin só de 9,4 telas ──
   u 0–0,35 hero · 0,35–4,5 o vídeo da praia (0,52 u por segundo do clipe) · 5,0–5,55 a janela sobe
   5,55–6,25 a janela abre até a borda · 6,25–8,4 a ponte em tela cheia · 8,4–9,4 a duna sobe por cima */
function palco() {
  const U = 9.4, el = $('.stage'), cv = $('.stage__cv'), win = $('.win'), img = $('.win__img');
  const sombra = $('.stage__shade'), veu = $('.stage__veil'), dica = $('.hero__hint'), pilula = $('.hero .pill');
  const letras = $$('.hero__word .wm__l > span'), texto = linhas([$('.hero__p')]);
  const player = framePlayer({ canvas: cv, base: `${BASE}frames/praia` });
  const marco = marcos(el, { a: [0.87, 2.22], b: [2.38, 3.73], c: [3.89, 4.95], d: [5.2, 5.75], e: [6.35, 7.35], f: [7.45, U + 1] });
  gsap.set(letras, { yPercent: 135 });
  let pronto = false, heroOn = false;

  function heroEntra(primeira) {
    heroOn = true;
    gsap.to(letras, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.045, overwrite: true });
    texto.show(1, primeira ? 0.3 : 0.1);
    gsap.to(pilula, { clipPath: 'inset(0% 0 0 0 round 999px)', duration: 0.9, ease: 'expo.out', delay: primeira ? 0.55 : 0.2, overwrite: true });
    dica.style.opacity = '';
  }
  function heroSai() {
    heroOn = false;
    gsap.to(letras, { yPercent: 135, duration: 0.7, ease: 'power3.in', stagger: 0.032, overwrite: true });
    texto.hide(1);
    gsap.to(pilula, { clipPath: 'inset(100% 0 0 0 round 999px)', duration: 0.45, ease: 'power3.in', overwrite: true });
    dica.style.opacity = 0;
  }
  function render(u, dir) {
    if (pronto) { if (u > 0.03 && heroOn) heroSai(); else if (u <= 0.03 && !heroOn) heroEntra(false); }
    player.seek(clamp((u - 0.35) / 4.15));
    marco(u, dir);
    sombra.classList.toggle('is-on', u > 0.8 && u < 5.1);
    const r = clamp((u - 5) / 0.55), sobe = 1 - (1 - r) ** 3, o = clamp((u - 5.55) / 0.7), abre = io2(o);
    const s0 = celular.matches ? 0.62 : 0.46, s = lerp(s0, 1, abre);
    win.style.visibility = u > 4.98 ? 'visible' : 'hidden';
    win.style.transform = `translate3d(0,${(1 - sobe) * 108}%,0) scale(${s})`;
    win.style.setProperty('--s', s);
    win.style.setProperty('--rad', `${(22 * (1 - abre)) / s}px`);
    win.style.setProperty('--edge', 0.7 * (1 - clamp(o / 0.6)));
    cv.style.transform = `translate3d(0,${-12 * sobe}%,0) scale(${1 + 0.2 * sobe})`;
    cv.style.filter = sobe > 0 ? `brightness(${1 - 0.45 * sobe})` : '';
    img.style.transform = `scale(${1.04 + 0.18 * clamp((u - 5) / 4.4)})`;
    veu.classList.toggle('is-on', u > 6.3);
  }
  const st = ScrollTrigger.create({ trigger: el, start: 'top top', end: () => `+=${U * innerHeight}`, pin: true, refreshPriority: 1, onUpdate: (s) => render(s.progress * U, s.direction) });
  render(0, 1);
  return { player, st, U, abrir() { pronto = true; if (scrollY < 10) heroEntra(true); else render(st.progress * U, 1); } };
}

/* ── 03: a duna, a foto presa e os três números ── */
function disnove() {
  const sec = $('.spec');
  const sobrepor = () => { sec.style.marginTop = `${-innerHeight}px`; };
  sobrepor(); ScrollTrigger.addEventListener('refreshInit', sobrepor);
  gsap.fromTo('.dune', { scaleY: 1 }, { scaleY: 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });
  gsap.fromTo('.spec__ph img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom bottom', scrub: true } });
  const titulo = linhas([$('.spec .t-sec')]);
  umaVez('.spec__body', () => titulo.show(1), 'top 70%');
  $$('.spec .row').forEach((row) => { const rola = odometro($('.odo', row)); umaVez(row, () => { row.classList.add('is-in'); rola(); }); });
  umaVez('.rule--end', () => $('.rule--end').classList.add('is-in'), 'top 92%');
}

/* ── 04: a volta no carro; o primeiro e o último quadro param um pouco nas pontas ── */
function volta() {
  const sec = $('.orbit');
  const player = framePlayer({ canvas: $('.orbit__cv'), base: `${BASE}frames/volta`, lazy: true });
  const marco = marcos(sec, { a: [0.1, 0.5], b: [0.56, 1.01] });
  ScrollTrigger.create({ trigger: sec, start: 'top top', end: () => `+=${(celular.matches ? 2.8 : 2.4) * innerHeight}`, pin: true,
    onUpdate: (s) => { player.seek(clamp((s.progress - 0.06) / 0.84)); marco(s.progress, s.direction); },
    onLeave: () => marco(-1, 1), onLeaveBack: () => marco(-1, -1) });
  ScrollTrigger.create({ trigger: sec, start: 'top 300%', once: true, onEnter: () => player.load() });
}

/* ── 05: a linha; os quatro carros partem juntos e abrem ao longo do eixo ── */
function linha() {
  const sec = $('.line'), trilho = $('.cars'), carros = $$('.car'), eixo = $('.axis');
  const JUNTO = [105, 35, -35, -105], FLUTUA = [-3, 2.5, -2, 3];
  const titulo = linhas([$('.line .t-sec'), $('.line__p')]);
  // as fotos chegam decodificadas 1,5 tela antes do pin: nenhum carro aparece atrasado
  ScrollTrigger.create({ trigger: sec, start: 'top 250%', once: true, onEnter: () => $$('img', sec).forEach((im) => { im.loading = 'eager'; im.decode?.().catch(() => {}); }) });
  umaVez(sec, () => titulo.show(1), 'top 60%');
  ScrollTrigger.create({ trigger: sec, start: 'top top', end: () => `+=${(celular.matches ? 2.2 : 1.5) * innerHeight}`, pin: true,
    onUpdate: ({ progress: p }) => {
      if (celular.matches) {
        trilho.style.transform = `translate3d(${lerp(6, -(320 - 94), io2(p))}vw,0,0)`;
        carros.forEach((c) => (c.style.transform = ''));
        eixo.style.transform = `scaleX(${clamp(p * 1.4)})`;
        sec.classList.toggle('is-open', p > 0.04);
        return;
      }
      trilho.style.transform = '';
      carros.forEach((c, i) => { const k = io3(clamp((p / 0.62 - i * 0.03) / 0.91)); c.style.transform = `translate3d(${lerp(JUNTO[i], 0, k)}%,${FLUTUA[i] * k}%,0) scale(${lerp(0.9, 1, k)})`; });
      eixo.style.transform = `scaleX(${io3(clamp(p / 0.62))})`;
      sec.classList.toggle('is-open', p > 0.64);
    } });
}

/* ── 06: cotação; a loja troca o número em rolo, o endereço por máscara e o destino do botão ── */
function cotacao() {
  const seg = $('.seg'), bts = $$('.seg button'), end = $('.quote__addr span'), sel = $('#modelo'), botao = $('.buy');
  sel.innerHTML = MODELOS.map((m) => `<option>${m}</option>`).join('');
  const rola = odometro($('.phone .odo'));
  let loja = 0;
  const link = () => { botao.href = `https://wa.me/${LOJAS[loja].wa}?text=${encodeURIComponent(`Olá! Vim pelo site da Disnove e quero uma cotação do ${sel.value} na loja ${LOJAS[loja].nome}.`)}`; };
  function trocar(i, foco) {
    if (i === loja) return;
    loja = i; seg.dataset.i = i;
    bts.forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; });
    if (foco) bts[i].focus();
    rola(LOJAS[i].fone);
    gsap.timeline().to(end, { yPercent: -110, duration: REDUZIDO ? 0 : 0.35, ease: 'power3.in' }).add(() => { end.textContent = LOJAS[i].end; }).fromTo(end, { yPercent: 110 }, { yPercent: 0, duration: REDUZIDO ? 0 : 0.8, ease: 'expo.out' });
    link();
  }
  bts.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener('click', () => trocar(i)); b.addEventListener('keydown', (e) => { if (/Arrow(Left|Right|Up|Down)/.test(e.key)) { e.preventDefault(); trocar(1 - loja, true); } }); });
  sel.addEventListener('change', link); link();

  const titulo = linhas([$('.quote .t-sec')]);
  umaVez('.quote__body', () => { titulo.show(1); rola(); $$('.list li').forEach((li, i) => setTimeout(() => li.classList.add('is-in'), 120 * i)); }, 'top 72%');
  umaVez('.quote__ph', () => {
    gsap.to('.quote__ph', { clipPath: 'inset(0% 0 0 0)', duration: REDUZIDO ? 0 : 1.5, ease: 'expo.inOut' });
    gsap.to('.quote__ph img', { scale: 1, duration: REDUZIDO ? 0 : 1.9, ease: 'expo.out', delay: 0.2 });
  }, 'top 78%');
}

/* ── 07: o rodapé fica por baixo; a página levanta e revela a praia ── */
function rodape() {
  const pagina = $('.page'), bg = $('.foot__bg'), ano = $('.foot__year'), letras = $$('.foot__word .wm__l > span');
  const frase = linhas([$('.foot__h')]);
  gsap.set(letras, { yPercent: 135 });
  let pousou = false;
  gsap.ticker.add(() => {
    const p = clamp(1 - pagina.getBoundingClientRect().bottom / innerHeight);
    if (p <= 0) return;
    bg.style.transform = `scale(${1.16 - 0.16 * p})`;
    ano.textContent = p > 0.9 ? 'No Recife desde 1972' : `1972 — ${Math.round(lerp(1972, 2026, clamp(p / 0.9)))}`;
    if (p > 0.3) frase.show(1); else frase.hide(-1);
    if (p > 0.62 !== pousou) {
      pousou = p > 0.62;
      gsap.to(letras, pousou ? { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.045, overwrite: true } : { yPercent: 135, duration: 0.6, ease: 'power3.in', stagger: 0.03, overwrite: true });
    }
  });
}

/* ── nav: some ao descer, volta ao subir; o ponto de sol marca a seção da vez ── */
function nav(lenis, st) {
  const barra = $('.nav'), links = $$('.nav a'), secs = links.map((a) => $(a.getAttribute('href')));
  let antes = 0;
  const aoRolar = () => {
    const y = scrollY;
    if (Math.abs(y - antes) > 6) { barra.classList.toggle('is-hidden', y > antes && y > innerHeight * 0.4); antes = y; }
    let i = 0;
    secs.forEach((s, k) => { if (s.getBoundingClientRect().top <= innerHeight * 0.5) i = k; });
    links.forEach((a, k) => a.classList.toggle('is-on', k === i));
  };
  addEventListener('scroll', aoRolar, { passive: true }); aoRolar();
  const ir = (y, opt = {}) => (lenis ? lenis.scrollTo(y, opt) : scrollTo({ top: y, behavior: REDUZIDO ? 'auto' : 'smooth' }));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    // "Ver o Tera" é um piloto automático: rola sozinho até a ponte abrir em tela cheia
    if (a.dataset.auto !== undefined) return ir(st.start + 6.5 * innerHeight, { duration: 7.5, easing: io3 });
    const alvo = $(a.getAttribute('href'));
    ir(alvo.id === 'tera' ? 0 : alvo.getBoundingClientRect().top + scrollY + (alvo.id === 'disnove' ? innerHeight : 0), { duration: 1.6 });
  });
  return () => { barra.classList.remove('is-still'); requestAnimationFrame(() => requestAnimationFrame(() => barra.classList.remove('is-hidden'))); };
}

async function iniciar() {
  await Promise.race([document.fonts.ready, espera(1200)]);
  // cada rótulo que rola ganha uma janela do tamanho exato da linha
  $$('[data-t]').forEach((s) => { if (s.parentElement.matches('.pill__t, .buy__t')) return; const j = document.createElement('span'); j.className = 'roll'; s.replaceWith(j); j.append(s); });
  // os pins nascem na ordem da página e antes do Lenis
  const p = palco();
  disnove(); volta(); linha(); cotacao(); rodape();
  let lenis = null;
  if (!REDUZIDO) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const mostrarNav = nav(lenis, p.st);
  const acertar = () => requestAnimationFrame(() => requestAnimationFrame(() => { ScrollTrigger.refresh(); lenis?.resize(); }));
  acertar();
  let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(acertar, 250); }).observe($('.spec__body'));

  // sem tela de carregamento: a página aparece quando o 1º quadro está desenhado (no máximo 1,5 s)
  await Promise.race([p.player.first, espera(1500)]);
  document.documentElement.classList.remove('js-wait');
  await espera(250);
  mostrarNav(); p.abrir();
}
iniciar();
