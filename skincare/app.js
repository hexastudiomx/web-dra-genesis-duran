{
const $ = i => document.getElementById(i), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const pesos = n => '$' + n.toLocaleString('es-MX'), WA = '523321820616';
const MODOS = {
  escaneo: ['Escaneo', 'Cambia lo que te preocupa y mira cómo la luz recorre la piel.'],
  zonas: ['Zonas', 'Toca la parte de la cara que te preocupa.'],
  lupa: ['Lupa', 'Mueve la lente para ver la piel de cerca.'],
  capas: ['Capas', 'Toca un producto de tu rutina para verlo sobre la piel.']
};
// Envío de la guía por correo. ENVIO = dirección de la función de envío en Supabase (ver correo/LEEME.md).
// Sin ENVIO la página nunca dice que mandó un correo: en la vista previa enseña cómo se vería y en la web oculta esa parte.
const ENVIO = 'https://hhuflsdckgpxtoiczxqc.supabase.co/functions/v1/guia-rutina', PRUEBA = false, LIGA = 'https://dragenesisduran.com/rutina';
const PRE = ['Brillo', 'Resequedad', 'Rojeces', 'Manchas', 'Líneas'];
const SALUD = false; // sin preguntas de alergias, embarazo ni tratamiento
const QUIZ = [
  { k: 'quien', h: '¿Para quién es la rutina?', o: [['m', 'Mujer'], ['h', 'Hombre']] },
  { k: 'tipo', h: '¿Cómo es tu piel?', o: [['Grasa', 'Grasa', 'Brilla en toda la cara'], ['Seca', 'Seca', 'Se siente tirante'], ['Mixta', 'Mixta', 'Brilla en frente y nariz'], ['Sensible', 'Sensible', 'Se irrita o enrojece']] },
  { k: 'edad', h: '¿Qué edad tienes?', o: [['20 a 29', '20 a 29'], ['30 a 39', '30 a 39'], ['40 o más', '40 o más']] },
  { k: 'pre', h: '¿Qué te preocupa?', s: 'Elige todo lo que quieras cuidar.', varias: true, o: PRE.map(x => [x, x]) },
  { k: 'al', h: '¿Tienes alguna alergia?', s: 'Quitamos de tu rutina los productos que la contengan.', varias: true, o: [...Object.entries(ALERGIAS), ['no', 'Ninguna'], ['ns', 'No lo sé']] },
  { k: 'emb', h: '¿Estás en embarazo, lactancia o tratamiento médico?', hh: '¿Estás en algún tratamiento médico?', o: [['si', 'Sí'], ['no', 'No'], ['ns', 'Prefiero no decirlo']] }
];
if (!SALUD) QUIZ.splice(4);
// punto en la foto de cada persona, y qué se puede notar en cada zona
const ZONAS = [
  ['Frente', { m: [.50, .335], h: [.503, .295] }, ['Brillo', 'Manchas', 'Líneas']],
  ['Contorno de ojos', { m: [.648, .452], h: [.658, .420] }, ['Líneas', 'Resequedad']],
  ['Nariz', { m: [.502, .505], h: [.510, .478] }, ['Brillo', 'Rojeces']],
  ['Mejillas', { m: [.345, .545], h: [.345, .522] }, ['Manchas', 'Rojeces', 'Resequedad']],
  ['Mentón', { m: [.503, .69], h: [.514, .695] }, ['Brillo', 'Rojeces']]
];
const CAPA = { limpia: [.2, 1, 0, 0], trata: [1, 0, 0, 0], ojos: [.5, 0, .5, 0], hidrata: [.25, 0, 1, 0], protege: [.35, 0, .25, 1] };
Object.assign(CAPA, { dia: CAPA.trata, noche: CAPA.trata, zona: CAPA.trata, calma: CAPA.hidrata, labios: CAPA.hidrata, labial: CAPA.protege, manos: CAPA.protege, cuerpo: CAPA.protege });
const NUEVO = () => ({ quien: 'm', tipo: null, edad: null, pre: new Set(), al: new Set(), emb: null, ok: false, sinRetinol: false }); // ok = aceptó el uso de sus datos de salud
const e = { r: NUEVO(), paso: 0, listo: false, modo: 'escaneo', zona: -1, capa: -1, gama: SUGERIDA, vista: 'rutina', marca: '', catPaso: '', canasta: new Map(), caja: 'lista' };
let cara = null;

// lo elegido se queda en este navegador
const guarda = () => { try { localStorage.setItem('rutina2', JSON.stringify({ r: { ...e.r, pre: [...e.r.pre], al: [...e.r.al] }, listo: e.listo, gama: e.gama, c: [...e.canasta] })); } catch {} };
const DE = location.hash.slice(1).match(/^([mh])(?:-(grasa|seca|mixta|sensible))?$/), ACAT = location.hash === '#catalogo'; // llega desde la portada
try {
  const g = JSON.parse(localStorage.getItem('rutina2'));
  if (g?.listo) { e.r = { ...g.r, pre: new Set(g.r.pre), al: new Set(g.r.al) }; e.listo = true; e.gama = g.gama; }
  if (g) e.canasta = new Map(g.c.filter(([id]) => PROD[id] && !PROD[id].alto));
} catch {}

if (DE) { e.r = NUEVO(); e.r.quien = DE[1]; e.tocado = true; e.listo = false; e.paso = 1; if (DE[2]) { e.r.tipo = DE[2][0].toUpperCase() + DE[2].slice(1); e.paso = 2; } }
if (ACAT) { e.listo = true; e.vista = 'catalogo'; }
if (DE || ACAT) try { history.replaceState(null, '', location.pathname + location.search); } catch {}
if (!SALUD) { e.r.al = new Set(); e.r.emb = null; }
const alergias = () => [...e.r.al].filter(x => ALERGIAS[x]);
const datos = () => ({ quien: e.r.quien, sinRetinol: !!e.r.sinRetinol, tipo: e.r.tipo || 'Mixta', edad: e.r.edad || '20 a 29', pre: e.r.pre, al: alergias() });
const rutina = (g = e.gama) => armaRutina(datos(), g);
// un precio de ESTIMADOS (precios.js) siempre se anuncia como estimado; el que falte se dice en vez de inventar una cifra
const precio = p => p.precio === null ? '<i>Por WhatsApp</i>' : pesos(p.precio);
const estimado = l => l.some(p => p.precio !== null && !(p.id in OFICIALES)), aprox = l => estimado(l) ? '<i>Estimado</i> ' : '';
const faltan = l => l.filter(p => p.precio === null).length;
const total = l => { const f = faltan(l), s = l.reduce((a, p) => a + (p.precio || 0), 0); return !f ? pesos(s) : f === l.length ? '<i>Precio por WhatsApp</i>' : `${pesos(s)} más ${f} por confirmar`; };
const cuantos = n => n === 1 ? '1 producto' : `${n} productos`, ficha = p => [p.marca, p.tam].filter(Boolean).join(', ');

function piel() {
  const t = e.r.tipo, p = e.r.pre, cap = v => Math.min(1, v);
  return [[cap((t === 'Seca' ? .8 : 0) + (p.has('Resequedad') ? .45 : 0)),
    cap((t === 'Grasa' ? .75 : t === 'Mixta' ? .45 : 0) + (p.has('Brillo') ? .4 : 0)) * (t === 'Seca' ? .6 : 1),
    cap((t === 'Sensible' ? .6 : 0) + (p.has('Rojeces') ? .6 : 0)), p.has('Manchas') ? 1 : 0],
    cap(({ '20 a 29': 0, '30 a 39': .16, '40 o más': .55 }[e.r.edad] || 0) + (p.has('Líneas') ? .3 : 0))];
}
const pintaCara = () => cara && cara.piel(...piel());
let turno = 0;
async function persona(q) {
  const n = ++turno; $('foto').src = `skincare/img/${q}/base.jpg`; if (!cara) return;
  $('cv').classList.remove('on');
  try { await Promise.all([cara.persona(q), new Promise(r => setTimeout(r, 300))]); } catch {}
  if (n === turno) { $('cv').classList.add('on'); pintaCara(); }
}

// ---------- cuestionario ----------
function pintaQuiz(foco) {
  const q = QUIZ[e.paso], v = e.r[q.k], al = q.k === 'al', no = al && !e.r.ok, si = x => q.varias ? v.has(x) : v === x, prim = q.k === 'quien' && !e.tocado;
  $('quiz').innerHTML = `<p class="av"><span>Pregunta ${e.paso + 1} de ${QUIZ.length}</span><i><b style="width:${(e.paso + 1) / QUIZ.length * 100}%"></b></i></p>
    <h1 id="qh" tabindex="-1">${e.r.quien === 'h' && q.hh || q.h}</h1>${q.s ? `<p class="su">${q.s}</p>` : ''}
    ${al ? `<div class="acepto"><label><input type="checkbox" id="ok" ${e.r.ok ? 'checked' : ''}><span>Acepto que usen mis datos de salud (alergias, embarazo o tratamiento) para sugerirme una rutina, según el aviso de privacidad.</span></label><p><button type="button" class="lig" data-l="priv">Leer el aviso</button><button type="button" class="lig" data-n="salta">Prefiero no responder</button></p></div>` : ''}
    <div class="res ${q.varias ? 'var' : q.k === 'quien' ? 'dos' : ''}" role="group" aria-labelledby="qh">${q.o.map(([x, n, d]) => `<button type="button" data-r="${x}" aria-pressed="${!prim && si(x)}" ${no ? 'disabled' : ''}><strong>${n}</strong>${d ? `<small>${d}</small>` : ''}</button>`).join('')}</div>
    <div class="nav">${e.paso ? '<button type="button" class="lig" data-n="-1">Regresar</button>' : '<span></span>'}${q.varias ? `<button type="button" class="pri" data-n="1" ${al && (no || !v.size) ? 'disabled' : ''}>CONTINUAR</button>` : ''}</div>`;
  if (foco) $('qh').focus({ preventScroll: true });
}
function avanza(d) {
  if (e.paso + d >= QUIZ.length) { e.listo = true; e.vista = 'rutina'; e.verla = false; guarda(); pinta(); $('hr').focus({ preventScroll: true }); if (innerWidth < 900) scrollTo(0, 0); return; }
  e.paso = Math.max(0, e.paso + d); pintaQuiz(true); if (movil.matches) scrollTo(0, 0);
}
let espera = 0;
$('quiz').onclick = v => {
  const n = v.target.closest('[data-n]'), b = v.target.closest('[data-r]'); if (n?.dataset.n === 'salta') { e.r.ok = false; e.r.al = new Set(['ns']); e.r.emb = 'ns'; return avanza(9); }
  if (n) return avanza(+n.dataset.n); if (!b || espera) return;
  const q = QUIZ[e.paso], x = b.dataset.r; e.tocado = true;
  if (q.varias) {
    const s = e.r[q.k];
    if (x === 'no' || x === 'ns') { const h = s.has(x); s.clear(); h || s.add(x); } else { s.delete('no'); s.delete('ns'); s.has(x) ? s.delete(x) : s.add(x); }
  } else e.r[q.k] = x;
  pintaQuiz(); document.querySelector(`#quiz [data-r="${x}"]`).focus({ preventScroll: true });
  if (q.k === 'quien') persona(x); else if (q.k !== 'al' && q.k !== 'emb') pintaCara();
  if (!q.varias) espera = setTimeout(() => { espera = 0; avanza(1); }, 480);
};

// quitar la aceptación borra lo que ya había marcado de salud
$('quiz').onchange = v => { if (v.target.id !== 'ok') return; e.r.ok = v.target.checked; if (!e.r.ok) { e.r.al.clear(); e.r.emb = null; } pintaQuiz(); $('ok').focus({ preventScroll: true }); };

// ---------- rutina ----------
const freno = () => e.r.emb === 'si';
const motivo = r => `${r.por ? `<em>${r.por}</em>` : ''}${r.p.nota ? `<small>${r.p.nota}</small>` : ''}${r.cambio ? '<em>Elegido por tus alergias</em>' : ''}`;
const movil = matchMedia('(max-width: 899px)');
function pintaRut() {
  const G = GAMAS[e.gama], R = rutina(), hay = R.filter(r => r.p).map(r => r.p), falta = R.some(r => !r.p), al = alergias(), alto = freno() && !e.verla;
  $('freno').hidden = !freno(); $('verla').hidden = !alto; for (const i of ['pre', 'bloque', 'lista', 'pie', 'extra']) $(i).hidden = alto;
  $('todo').hidden = freno(); $('gd').hidden = alto;
  $('wf').href = `https://wa.me/${WA}?text=${encodeURIComponent(`Hola, me interesan las rutinas de skincare y estoy en ${e.r.quien === 'h' ? '' : 'embarazo, lactancia o '}tratamiento médico. ¿Qué me recomienda la doctora antes de elegir?`)}`;
  const todo = hay.length > 0 && hay.every(p => e.canasta.get(p.id) === G.n);
  $('perfil').textContent = `${e.r.quien === 'h' ? 'Hombre' : 'Mujer'}, piel ${datos().tipo.toLowerCase()}, ${datos().edad} años.`;
  const z = e.modo === 'zonas' && e.zona >= 0 ? ZONAS[e.zona] : null;
  $('pre').innerHTML = `<legend>${z ? `En ${z[0].toLowerCase()} noto` : 'Me preocupa'}</legend><div class="op">${(z ? z[2] : PRE).map(x => `<button type="button" data-p="${x}" aria-pressed="${e.r.pre.has(x)}">${x}</button>`).join('')}</div>`;
  // en celular la lista queda lejos de la cara: el modo Capas pone los productos justo debajo
  if (movil.matches && e.modo === 'capas') $('pre').innerHTML = `<legend>Toca un producto para verlo en la piel</legend><div class="op mues">${R.map((r, i) => r.p ? `<button type="button" data-k="${i}" aria-pressed="${e.capa === i}" aria-label="${r.p.nombre}">${imagen(r.p)}</button>` : '').join('')}</div>`;
  $('aviso').hidden = alto;
  $('aviso').innerHTML = al.length ? `<strong>Sin ${al.map(x => ALERGIAS[x].toLowerCase()).join(', ')}.</strong> Revisamos los ingredientes publicados de cada producto. La doctora lo confirma antes de entregarte tu rutina.`
    : '<strong>Antes de comprar, habla con la doctora</strong> si has tenido alergias, estás en embarazo o lactancia, o llevas un tratamiento médico.';
  $('gamas').innerHTML = GAMAS.map((x, i) => `<button type="button" role="radio" data-g="${i}" aria-checked="${i === e.gama}" tabindex="${i === e.gama ? 0 : -1}">${i === SUGERIDA ? '<small>Sugerida</small>' : ''}<strong>${x.n}</strong><span>${(l => faltan(l) ? `${l.length} pasos` : total(l))(rutina(i).filter(r => r.p).map(r => r.p))}</span></button>`).join('');
  // con algunas alergias dos gamas pueden quedar con los mismos productos: se dice tal cual
  const ids = i => rutina(i).map(r => r.p?.id).join(), igual = GAMAS.findIndex((x, i) => i < e.gama && ids(i) === ids(e.gama));
  $('gtxt').textContent = igual < 0 ? `${G.t} Marcas: ${new Intl.ListFormat('es').format(new Set(hay.map(p => p.marca)))}.` : `Con tus alergias queda igual que la Rutina ${GAMAS[igual].n}.`;
  $('lista').innerHTML = R.map((r, i) => r.p ? `<li class="${e.modo === 'capas' && e.capa === i ? 'act' : ''}"><button type="button" class="ver" data-i="${i}" aria-label="Ver ${r.p.nombre} sobre la piel">${imagen(r.p)}<span><small>${PASOS[r.paso]}</small><strong>${r.p.nombre}</strong><small>${ficha(r.p)}</small>${motivo(r)}</span></button><b>${precio(r.p)}</b></li>`
    : `<li class="sin"><span><small>${PASOS[r.paso]}</small><strong>Lo elige la doctora contigo</strong><small>No tenemos un producto con ingredientes confirmados que evite todas tus alergias.</small></span></li>`).join('');
  $('tot').innerHTML = `<span>Rutina ${G.n}<u>, ${cuantos(hay.length)}</u></span><b>${aprox(hay)}${total(hay)}</b>`;
  $('ret').hidden = alto || !e.r.sinRetinol && !hay.some(p => CON_RETINOL.includes(p.id)); $('ret').textContent = e.r.sinRetinol ? 'Volver a incluir retinol' : 'Prefiero una rutina sin retinol';
  $('pest').hidden = alto || !estimado(hay);
  const op = opcionales(datos(), hay.map(p => p.id)); $('extra').hidden = alto || !op.length;
  $('ops').innerHTML = op.map(({ p, por }) => { const si = e.canasta.has(p.id); return `<li>${imagen(p)}<span><strong>${p.nombre}</strong><small>${ficha(p)}</small><em>${por}</em></span><b>${precio(p)}</b><button type="button" class="mas" data-o="${p.id}" aria-pressed="${si}" aria-label="${si ? 'Quitar' : 'Agregar'} ${p.nombre}">${si ? 'Quitar' : 'Agregar'}</button></li>`; }).join('');
  $('todo').textContent = todo ? 'VER MI CANASTA' : 'AGREGAR A MI CANASTA'; $('todo').disabled = !hay.length;
  // en la canasta cabe una sola rutina: si ya hay otra, se avisa antes de cambiarla
  const otra = [...e.canasta.values()].find(Boolean); $('cam').hidden = todo || !otra;
  $('cam').textContent = otra === G.n ? 'Se actualiza la rutina que ya tienes en tu canasta.' : `Toma el lugar de la Rutina ${otra} que ya tienes en tu canasta.`;
  $('wr').href = wa(hay, `mi Rutina ${G.n}`, falta);
}
function wa(ps, que, falta) {
  const al = alergias().map(x => ALERGIAS[x].toLowerCase()).join(', '), L = [`Hola, me gustaría apartar ${que}:`, ...ps.map(p => `• ${p.nombre} (${ficha(p)})`)];
  if (falta) L.push('• Un paso que me falta elegir por mis alergias');
  L.push('', `Mi piel es ${datos().tipo.toLowerCase()}${al ? `. Alergias: ${al}` : e.r.al.has('ns') ? '. No sé si tengo alergias' : ''}.${freno() ? ' Estoy en embarazo, lactancia o tratamiento médico y quiero confirmarlo antes con la doctora.' : ''}`, '¿Me confirman precio y disponibilidad?');
  return `https://wa.me/${WA}?text=${encodeURIComponent(L.join('\n'))}`;
}
$('pre').onclick = v => { const k = v.target.closest('[data-k]'); if (k) { const x = $('pre').querySelector('.op').scrollLeft; aplica(+k.dataset.k); $('pre').querySelector('.op').scrollLeft = x; return; }
  const b = v.target.closest('[data-p]'); if (!b) return; const x = b.dataset.p; e.r.pre.has(x) ? e.r.pre.delete(x) : e.r.pre.add(x); e.capa = -1; cara?.capa(null); const sx = $('pre').querySelector('.op').scrollLeft; guarda(); pintaRut(); pintaCara(); $('pre').querySelector('.op').scrollLeft = sx; document.querySelector(`[data-p="${x}"]`)?.focus({ preventScroll: true }); };
const gama = i => { e.gama = i; e.capa = -1; guarda(); pintaRut(); document.querySelector(`[data-g="${i}"]`).focus({ preventScroll: true }); };
$('gamas').onclick = v => { const b = v.target.closest('button'); b && gama(+b.dataset.g); };
$('gamas').onkeydown = v => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[v.key]; if (d) { v.preventDefault(); gama((e.gama + d + 4) % 4); } };
$('lista').onclick = v => { const b = v.target.closest('.ver'); if (b) { if (e.modo !== 'capas') modo('capas'); aplica(+b.dataset.i); document.querySelector(`.ver[data-i="${b.dataset.i}"]`)?.focus({ preventScroll: true }); if (movil.matches) scrollTo({ top: 0, behavior: 'smooth' }); } };
$('ret').onclick = () => { e.r.sinRetinol = !e.r.sinRetinol; e.capa = -1; cara?.capa(null); guarda(); pintaRut(); };
const agrega = (id, img) => { if (e.canasta.has(id)) e.canasta.delete(id); else { e.canasta.set(id, ''); vuela(PROD[id], img); } cambia(); };
$('ops').onclick = v => { const b = v.target.closest('[data-o]'); if (!b) return; agrega(b.dataset.o, b.closest('li').querySelector('img')); document.querySelector(`[data-o="${b.dataset.o}"]`)?.focus({ preventScroll: true }); };
$('todo').onclick = () => {
  const G = GAMAS[e.gama], ps = rutina().filter(r => r.p).map(r => r.p);
  if (ps.every(p => e.canasta.get(p.id) === G.n)) return abre();
  for (const [id, g] of e.canasta) if (g) e.canasta.delete(id); // una sola rutina a la vez; los sueltos se quedan
  ps.forEach(p => e.canasta.set(p.id, G.n)); // todo de una vez, para que nunca se mezclen dos rutinas
  cambia(); ps.forEach((p, i) => setTimeout(() => vuela(p, document.querySelector(`.ver[data-i="${i}"] img`)), i * 170));
};
$('otra').onclick = () => { e.listo = false; e.paso = 0; e.tocado = true; modo('escaneo'); pinta(); $('qh').focus({ preventScroll: true }); };

// ---------- catálogo ----------
const ORDEN = ['limpia', 'trata', 'ojos', 'hidrata', 'protege', 'labios', 'maquillaje', 'cuerpo', 'cabello', 'suplementos', 'consulta'];
const conAlergia = p => p.al ? 'Contiene ' + p.al.filter(x => alergias().includes(x)).map(x => ALERGIAS[x].toLowerCase()).join(', ') : 'Ingredientes por confirmar';
function pintaCat() {
  const al = alergias(), L = PRODUCTOS.filter(p => (!e.marca || p.marca === e.marca) && (!e.catPaso || p.paso === e.catPaso)).sort((a, b) => ORDEN.indexOf(a.paso) - ORDEN.indexOf(b.paso));
  const chips = (k, l, v) => l.map(([x, n]) => `<button type="button" data-${k}="${x}" aria-pressed="${v === x}">${n}</button>`).join('');
  $('fm').innerHTML = chips('m', [['', 'Todas las marcas'], ...[...new Set(PRODUCTOS.map(p => p.marca))].sort((a, b) => a.localeCompare(b, 'es')).map(m => [m, m])], e.marca);
  $('fp').innerHTML = chips('s', [['', 'Todo'], ...Object.entries({ limpia: 'Limpiadores', trata: 'Sérums', ojos: 'Ojos', hidrata: 'Hidratantes', protege: 'Protectores', labios: 'Labios', maquillaje: 'Maquillaje', cuerpo: 'Cuerpo', cabello: 'Cabello', suplementos: 'Suplementos', consulta: 'Con la doctora' })], e.catPaso);
  $('cn').textContent = cuantos(L.length);
  $('prods').innerHTML = L.map(p => {
    const si = e.canasta.has(p.id);
    return `<li><div class="im">${foto(p)}</div><small>${p.marca}</small><strong>${p.nombre}</strong><small>${[p.tam, p.tipos.length === 4 ? 'Todo tipo de piel' : p.tipos.length ? `Piel ${p.tipos.join(', ').toLowerCase()}` : ''].filter(Boolean).join('. ')}</small>${p.nota ? `<small>${p.nota}</small>` : ''}${choca(p, al) ? `<em>${conAlergia(p)}</em>` : ''}<b>${p.precio === null ? '<i>Precio por WhatsApp</i>' : pesos(p.precio) + (estimado([p]) ? ' <i>estimado</i>' : '')}</b>${p.alto ? `<a class="mas" href="https://wa.me/${WA}?text=${encodeURIComponent(`Hola, ¿me dan información de ${p.nombre} (${ficha(p)})?`)}" target="_blank" rel="noopener">${p.alto}</a>` : `<button type="button" class="mas" data-a="${p.id}" aria-pressed="${si}" aria-label="${si ? 'Quitar' : 'Agregar'} ${p.nombre}">${si ? 'Quitar' : 'Agregar'}</button>`}</li>`;
  }).join('') || '<li class="vac">No hay productos con esos filtros.</li>';
}
$('fm').onclick = v => { const b = v.target.closest('button'); if (b) { e.marca = b.dataset.m; pintaCat(); document.querySelector(`[data-m="${e.marca}"]`)?.focus({ preventScroll: true }); } };
$('fp').onclick = v => { const b = v.target.closest('button'); if (b) { e.catPaso = b.dataset.s; pintaCat(); document.querySelector(`[data-s="${e.catPaso}"]`)?.focus({ preventScroll: true }); } };
$('prods').onclick = v => {
  const b = v.target.closest('[data-a]'); if (!b) return; const id = b.dataset.a;
  agrega(id, b.closest('li').querySelector('img')); document.querySelector(`[data-a="${id}"]`)?.focus({ preventScroll: true });
};

// ---------- canasta ----------
const LUGAR = [[90, 34, 0], [44, 44, -8], [136, 44, 8], [14, 60, -15], [166, 60, 15], [67, 14, -4], [113, 14, 5], [28, 26, -13], [152, 26, 13]];
function canasta(nuevo) {
  const ids = [...e.canasta.keys()], ver = ids.slice(-LUGAR.length), mas = ids.length - ver.length;
  const cosas = ver.map((id, i) => [i, `<g transform="translate(${LUGAR[i][0]} ${LUGAR[i][1]}) rotate(${LUGAR[i][2]} 30 90)"><g class="${id === nuevo ? 'cae' : ''}">${envase(PROD[id])}</g></g>`]).sort((a, b) => LUGAR[a[0]][1] - LUGAR[b[0]][1]).map(x => x[1]).join('');
  return `<svg viewBox="0 0 240 200" role="img" aria-label="Canasta con ${ids.length} productos"><path d="M26 112C26-30 214-30 214 112" fill="none" stroke="#A67C75" stroke-width="8"/><path d="M26 112C26-30 214-30 214 112" fill="none" stroke="#EBD3CC" stroke-width="3" stroke-dasharray="7 6"/><ellipse cx="120" cy="112" rx="104" ry="15" fill="#A67C75"/>${cosas}<path d="M16 112c30 20 178 20 208 0l-18 70c-3 11-9 14-19 14H53c-10 0-16-3-19-14z" fill="url(#mim)"/><path d="M16 112c30 20 178 20 208 0l-18 70c-3 11-9 14-19 14H53c-10 0-16-3-19-14z" fill="url(#som)"/><path d="M16 112c30 20 178 20 208 0" fill="none" stroke="#C49A92" stroke-width="10" stroke-linecap="round"/><path d="M16 112c30 20 178 20 208 0" fill="none" stroke="#EBD3CC" stroke-width="4" stroke-dasharray="8 6"/>${mas > 0 ? `<text x="120" y="168" text-anchor="middle" font-size="20" font-weight="500" fill="#3A2A2E" font-family="Montserrat,sans-serif">y ${mas} más</text>` : ''}</svg>`;
}
let antes = new Set(e.canasta.keys());
function pintaCan() {
  const ids = [...e.canasta.keys()], nuevo = ids.find(x => !antes.has(x)), ps = ids.map(x => PROD[x]), t = total(ps), corto = faltan(ps) ? cuantos(ids.length) : t; antes = new Set(ids);
  const c = canasta(nuevo); $('mini').innerHTML = c + `<span>${ids.length ? corto : 'Vacía'}</span>`;
  $('mini').classList.toggle('vacia', !ids.length); $('mini').setAttribute('aria-label', `Abrir mi canasta, ${cuantos(ids.length)}`);
  $('cuenta').textContent = `Mi canasta (${ids.length})`;
  const D = $('dentro');
  if (e.caja === 'guia') { pintaGuia(D); return; }
  if (e.caja === 'fin') { D.innerHTML = `<h2 tabindex="-1">Compra simulada completa</h2><p>Así se vería la confirmación. En este prototipo no hay cobro ni pedido real.</p><button type="button" class="pri" data-c="guia">RECIBE TU GUÍA DE USO</button><button type="button" class="pri" data-c="cierra">SEGUIR VIENDO</button>`; return; }
  if (!ids.length) { e.caja = 'lista'; D.innerHTML = `<h2 tabindex="-1">Tu canasta está vacía</h2><div class="gr">${c}</div><p>Agrega tu rutina completa o elige productos del catálogo.</p><button type="button" class="pri" data-c="catalogo">VER EL CATÁLOGO</button>`; return; }
  const filas = ids.map(id => { const p = PROD[id]; return `<li>${imagen(p)}<span><strong>${p.nombre}</strong><small>${ficha(p)}</small><small>${e.canasta.get(id) ? `Rutina ${e.canasta.get(id)}` : 'Producto individual'}</small>${choca(p, alergias()) ? `<em>${conAlergia(p)}</em>` : ''}</span><b>${precio(p)}</b>${e.caja === 'lista' ? `<button type="button" class="x" data-x="${id}" aria-label="Quitar ${p.nombre}"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg></button>` : ''}</li>`; }).join('');
  const suma = `<p class="total" role="status"><span>Total</span><b>${aprox(ps)}${t}</b></p>`;
  D.innerHTML = e.caja === 'lista'
    ? `<h2 tabindex="-1">Mi canasta</h2><div class="gr">${c}</div><ul class="can">${filas}</ul><div class="pie">${suma}${freno() ? '<p class="nota">Antes de comprar, confirma tu rutina con la doctora por WhatsApp.</p>' : ''}<a class="pri" href="${wa(ids.map(x => PROD[x]), 'estos productos')}" target="_blank" rel="noopener">APARTAR POR WHATSAPP</a><button type="button" class="lig" data-c="guia">Ver cómo se usan mis productos</button><p class="nota">Los precios son estimados. Te confirmamos precio y disponibilidad por WhatsApp. Escríbenos antes de comprar si tienes alergias, estás en embarazo o lactancia, o llevas un tratamiento médico.</p></div>`
    : `<h2 tabindex="-1">Confirma tu compra</h2><ul class="can corta">${filas}</ul><fieldset><legend>¿Cómo lo recibes?</legend><div class="op"><button type="button" data-e="clinica" aria-pressed="${e.entrega !== 'casa'}">Recojo en la clínica</button><button type="button" data-e="casa" aria-pressed="${e.entrega === 'casa'}">Envío a domicilio</button></div></fieldset><div class="acepto"><label><input type="checkbox" id="resp" ${e.acepta ? 'checked' : ''}><span>Entiendo que la rutina es una estimación, no una evaluación médica, y que la decisión de compra es mía.</span></label><p><button type="button" class="lig" data-l="resp">Leer antes de comprar</button></p></div><div class="pie">${suma}<button type="button" class="pri" data-c="paga" ${e.acepta ? '' : 'disabled'}>CONFIRMAR COMPRA SIMULADA</button><button type="button" class="lig" data-c="lista">Regresar a mi canasta</button><p class="nota">No pedimos datos de pago. Aquí iría el pago seguro en la versión real.</p></div>`;
}
function cambia() { guarda(); pintaCan(); if (e.listo) { pintaRut(); if (e.vista === 'catalogo') pintaCat(); } }
function abre() { e.caja = 'lista'; pintaCan(); $('caja').open || $('caja').showModal(); $('caja').scrollTop = 0; }
$('cuenta').onclick = $('mini').onclick = abre;
$('cierra').onclick = () => $('caja').close();
$('caja').onclick = v => { if (v.target === $('caja')) $('caja').close(); };
$('dentro').onclick = v => {
  const x = v.target.closest('[data-x]'), c = v.target.closest('[data-c]')?.dataset.c, n = v.target.closest('[data-e]');
  if (n) { e.entrega = n.dataset.e; pintaCan(); document.querySelector(`[data-e="${e.entrega}"]`).focus(); return; }
  if (x) { const i = [...e.canasta.keys()].indexOf(x.dataset.x); e.canasta.delete(x.dataset.x); cambia(); ($$('#dentro [data-x]')[i] || $$('#dentro [data-x]').pop() || document.querySelector('#dentro .pri')).focus({ preventScroll: true }); return; }
  // al apartar se abre WhatsApp en otra pestaña y aquí queda la guía
  if (v.target.closest('.pie a[href*="wa.me/5"]') && e.caja === 'lista') { const l = [...e.canasta.keys()]; setTimeout(() => abreGuia(l, 'aparta'), 300); return; }
  if (clicGuia(v)) return;
  if (!c) return;
  if (c === 'guia') { abreGuia(e.canasta.size ? [...e.canasta.keys()] : e.guia, e.canasta.size ? '' : 'compra'); return; }
  if (c === 'cierra') { $('caja').close(); return; }
  if (c === 'catalogo') { $('caja').close(); if (e.listo) vista('catalogo'); else { e.listo = true; e.vista = 'catalogo'; pinta(); } return; }
  if (c === 'paga') { e.acepta = false; e.guia = [...e.canasta.keys()]; e.canasta.clear(); e.caja = 'fin'; cambia(); } else { e.caja = c; pintaCan(); }
  $('caja').scrollTop = 0; document.querySelector('#dentro h2').focus({ preventScroll: true });
};
$('dentro').onchange = v => { if (v.target.id === 'resp') { e.acepta = v.target.checked; document.querySelector('[data-c="paga"]').disabled = !e.acepta; } };
// ---------- guía de uso ----------
const conCorreo = () => !!ENVIO || PRUEBA, ligaGuia = l => `${LIGA}#guia=${l.join(',')}`;
function abreGuia(l, de = '') { e.guia = l; e.de = de; e.envio = ''; e.caja = 'guia'; pintaCan(); $('caja').open || $('caja').showModal(); $('caja').scrollTop = 0; document.querySelector('#dentro h2').focus({ preventScroll: true }); }
const htmlGuia = g => (g.avisos.length ? `<div class="gav">${g.avisos.map(x => `<p>${x}</p>`).join('')}</div>` : '') + g.partes.map(([n, xs, pasos]) => `<section class="gp"><h3>${n}</h3><${pasos ? 'ol' : 'ul'}>${xs.map((x, i) => `<li>${imagen(x.p).replace(' loading="lazy"', '')}<span><small>${pasos ? `Paso ${i + 1}. ` : ''}${x.p.marca}</small><strong>${x.p.nombre}</strong>${x.frec ? `<em>${x.frec}</em>` : ''}${x.uso ? `<span>${x.uso}</span>` : ''}${x.cuida ? `<small>${x.cuida}</small>` : ''}</span></li>`).join('')}</${pasos ? 'ol' : 'ul'}></section>`).join('')
  + `<section class="gp"><h3>Antes de empezar</h3><ul class="gc">${CUIDADOS.map(x => `<li>${x}</li>`).join('')}</ul></section><p class="nota">${NOTA_GUIA}</p>`;
function pintaGuia(D) {
  const g = armaGuia(e.guia), sin = e.guia.length - g.ps.length, hay = e.canasta.size;
  const abre = { aparta: 'Envía el mensaje que se abrió en WhatsApp para apartar. Mientras te confirmamos, aquí está cómo se usan.', compra: 'Así se usan los productos que elegiste, en el orden en que van.', liga: 'Así se usan tus productos, en el orden en que van.' }[e.de] || 'Así se usan los productos de tu canasta, en el orden en que van.';
  if (!g.ps.length) { D.innerHTML = `<h2 tabindex="-1">Tu guía</h2><p>No encontramos esos productos. Escríbenos y te ayudamos.</p><a class="pri" href="https://wa.me/${WA}" target="_blank" rel="noopener">ESCRIBIR POR WHATSAPP</a>`; return; }
  D.innerHTML = `<h2 tabindex="-1">Tu guía de uso</h2><p>${abre}</p>
    ${freno() && e.de !== 'liga' ? '<div class="gav"><p><strong>Confirma primero con la doctora.</strong> Nos dijiste que estás en embarazo, lactancia o tratamiento médico.</p></div>' : ''}
    ${conCorreo() ? `<form id="fcor" class="fcor" novalidate>${formCorreo()}</form>` : ''}
    <div id="hoja">${htmlGuia(g)}${sin ? '<p class="nota">Falta un producto que la doctora te explica en persona.</p>' : ''}</div>
    <div class="pie"><a class="sec" id="gwa" href="https://wa.me/?text=${encodeURIComponent(textoGuia(e.guia, PRUEBA ? '' : ligaGuia(e.guia)))}" target="_blank" rel="noopener">MANDAR POR WHATSAPP</a><div class="gb"><button type="button" class="lig" data-g="pdf">Guardar en PDF</button><button type="button" class="lig" data-g="copia">Copiar enlace</button>${hay && e.de !== 'liga' ? '<button type="button" class="lig" data-c="lista">Regresar</button>' : ''}</div><p class="nota" id="gst" role="status"></p></div>`;
}
function formCorreo() {
  if (e.envio === 'ok') return '<h3 tabindex="-1" id="fok">Tu guía va en camino</h3><p>Si no la ves en unos minutos, revisa tu carpeta de correo no deseado.</p>';
  if (e.envio === 'prueba') return '<h3 tabindex="-1" id="fok">Vista previa: no se envió nada</h3><p>Falta conectar el servicio de envío. Así llegaría el correo:</p><div id="fver" tabindex="0" role="region" aria-label="Vista previa del correo"></div><button type="button" class="lig" data-g="otro">Regresar al formulario</button>';
  return `<h3>Recíbela en tu correo</h3><label for="cor">Tu correo</label><input id="cor" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="254" required aria-describedby="fer fpr"><p id="fer" class="fer" role="alert"></p>
    <label class="fch"><input type="checkbox" id="prom"><span>También quiero recibir novedades y promociones. Es opcional.</span></label><input class="tr" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="pri" id="fen">ENVIAR MI GUÍA</button><p class="nota" id="fpr">Usamos tu correo para mandarte esta guía. <button type="button" class="lig" data-l="priv">Aviso de privacidad</button></p>`;
}
$('dentro').addEventListener('submit', async v => {
  if (v.target.id !== 'fcor') return; v.preventDefault();
  const c = $('cor'), correo = c.value.trim(), mal = t => { $('fer').textContent = t; };
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/.test(correo)) { c.setAttribute('aria-invalid', 'true'); mal('Revisa tu correo. Debe verse como nombre@correo.com.'); c.focus(); return; }
  c.removeAttribute('aria-invalid'); mal('');
  const cambiaA = s => { e.envio = s; $('fcor').innerHTML = formCorreo(); $('fok').focus({ preventScroll: true }); };
  if (!ENVIO) { if (!PRUEBA) return; cambiaA('prueba'); const b = new URL('skincare/img/f/', location.href).href; const h = new DOMParser().parseFromString(correoGuia(e.guia, b), 'text/html').body; h.querySelectorAll('a').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; }); $('fver').attachShadow({ mode: 'open' }).append(...h.childNodes); return; }
  const b = $('fen'), l = e.guia; b.disabled = true; b.textContent = 'ENVIANDO';
  try {
    const r = await fetch(ENVIO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ correo, ids: l, promos: $('prom').checked, web: v.target.elements.web.value }), signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw r.status; if (e.guia === l && $('fcor')) cambiaA('ok');
  } catch (x) {
    if (!$('fen')) return; b.disabled = false; b.textContent = 'ENVIAR MI GUÍA';
    mal(x === 429 ? 'Ya se pidieron demasiadas guías. Mándala por WhatsApp o guárdala en PDF.' : 'No pudimos enviarla. Intenta de nuevo, mándala por WhatsApp o guárdala en PDF.');
  }
});
function clicGuia(v) {
  const g = v.target.closest('[data-g]')?.dataset.g; if (!g || e.caja !== 'guia') return false;
  if (g === 'otro') { e.envio = ''; $('fcor').innerHTML = formCorreo(); $('cor').focus(); }
  if (g === 'pdf' && PRUEBA && location.hostname !== 'localhost') $('gst').textContent = 'El PDF se podrá guardar cuando la guía esté en tu web.';
  else if (g === 'pdf') { $('imp').innerHTML = `<img class="il" src="${document.querySelector('header img').getAttribute('src')}" alt="Dra. Génesis Durán"><h1>Tu guía de uso</h1>${$('hoja').innerHTML}`; Promise.all($$('#imp img').map(i => i.decode().catch(() => {}))).then(() => print()); }
  if (g === 'copia') { const l = ligaGuia(e.guia), si = () => { $('gst').textContent = PRUEBA ? 'Enlace copiado. Va a funcionar cuando se publique la guía.' : 'Enlace copiado.'; }; (navigator.clipboard?.writeText(l) || Promise.reject()).then(si, () => { $('gst').textContent = l; }); }
  return true;
}
$('wr').onclick = () => { const l = rutina().filter(r => r.p).map(r => r.p.id); setTimeout(() => abreGuia(l, 'aparta'), 300); };
$$('.solo-correo').forEach(x => { x.hidden = !conCorreo(); });
$('verla').onclick = () => { e.verla = true; pintaRut(); };

// ---------- textos legales (borrador) ----------
document.addEventListener('click', v => { const b = v.target.closest('[data-l]'); if (!b) return; $('priv').hidden = b.dataset.l !== 'priv'; $('respo').hidden = b.dataset.l !== 'resp'; $('legal').showModal(); $('legal').scrollTop = 0; });
$('cl').onclick = () => $('legal').close();
$('legal').onclick = v => { if (v.target === $('legal')) $('legal').close(); };
$('borra').onclick = () => { try { localStorage.removeItem('rutina2'); localStorage.removeItem('rutina1'); } catch {} location.reload(); };
function vuela(p, de) {
  if (!de || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = de.getBoundingClientRect(), b = $('mini').getBoundingClientRect(); if (!a.width || !b.width) return;
  const s = document.createElement('div'); s.className = 'vuela'; s.innerHTML = imagen(p); s.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; document.body.append(s);
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height * .35 - a.top - a.height / 2;
  s.animate([{ transform: 'none' }, { transform: `translate(${x * .55}px,${y * .55 - 90}px) scale(1.150)`, offset: .55 }, { transform: `translate(${x}px,${y}px) scale(.7)`, opacity: .2 }], { duration: 620, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = () => s.remove();
}

// ---------- cara ----------
function verZona(i) {
  e.zona = i; const z = ZONAS[i]; $('puntos').classList.toggle('sel', i >= 0);
  $$('#puntos button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  cara && (z ? cara.zona(i, ...z[1][e.r.quien]) : cara.zona(-1)); if (e.listo) pintaRut();
}
function aplica(i) { e.capa = i; const r = rutina()[i]; cara && r?.p && cara.capa(CAPA[r.paso]); pintaRut(); }
function modo(m) {
  document.body.classList.replace(e.modo, m); e.modo = m; e.capa = -1;
  $$('#modos button').forEach(b => { const s = b.dataset.m === m; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; });
  $('gd').textContent = MODOS[m][1]; $('puntos').hidden = m !== 'zonas';
  if (cara) { cara.lente(null); cara.capa(null); } verZona(-1);
  if (cara && m === 'lupa') cara.lente(.44, .56); if (m === 'capas') aplica(0);
}
$('modos').innerHTML = Object.keys(MODOS).map(m => `<button role="tab" type="button" id="m-${m}" data-m="${m}">${MODOS[m][0]}</button>`).join('');
$('modos').onclick = v => { const b = v.target.closest('button'); if (b) { if (e.vista !== 'rutina') vista('rutina'); modo(b.dataset.m); } };
$('modos').onkeydown = v => { const k = Object.keys(MODOS), d = { ArrowRight: 1, ArrowLeft: -1 }[v.key]; if (d) { modo(k[(k.indexOf(e.modo) + d + k.length) % k.length]); $('m-' + e.modo).focus(); } };
$('puntos').innerHTML = ZONAS.map((z, i) => `<button type="button" data-z="${i}" class="${z[1].m[0] < .4 ? 'izq' : ''}" aria-pressed="false"><i></i><span>${z[0]}</span></button>`).join('');
$('puntos').onclick = v => { const b = v.target.closest('button'); if (b) verZona(+b.dataset.z === e.zona ? -1 : +b.dataset.z); };

function vista(v) { e.vista = v; pinta(); if (innerWidth < 900) scrollTo(0, 0); $('panel').scrollTop = 0; }
$('vistas').onclick = v => { const b = v.target.closest('button'); if (b) { vista(b.dataset.v); b.focus({ preventScroll: true }); } };
function pinta() {
  const c = e.listo && e.vista === 'catalogo'; document.body.className = `${!e.listo ? 'preg' : c ? 'cat' : 'rut'} ${e.modo}`;
  $('quiz').hidden = e.listo; $('vistas').hidden = !e.listo; $('rutina').hidden = !e.listo || c; $('catalogo').hidden = !c;
  $$('#vistas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === e.vista));
  if (!e.listo) pintaQuiz(); else if (c) pintaCat(); else pintaRut();
}

// en celular la canasta vive en el encabezado, siempre a la vista
const lugar = () => (movil.matches ? document.querySelector('header') : $('escena')).append($('mini'));
movil.addEventListener('change', () => { lugar(); pinta(); }); lugar();
const cv = $('cv'), pos = v => { const r = cv.getBoundingClientRect(); return [(v.clientX - r.left) / r.width, (v.clientY - r.top) / r.height]; };
const mueve = v => { if (!cara) return; const [x, y] = pos(v), l = e.modo === 'lupa'; if (l) cara.lente(x, y); cara.mira(...(l ? [.5 + (x - .5) * .3, .5 + (y - .5) * .3] : [x, y])); };
$('escena').addEventListener('pointermove', mueve); cv.addEventListener('pointerdown', mueve);
$('foto').src = `skincare/img/${e.r.quien}/base.jpg`; modo('escaneo'); pinta(); pintaCan();
// rutina#guia=id,id abre la guía de esos productos sin tocar la canasta (la clínica lo manda a quien compra en persona)
const porLiga = () => { const m = location.hash.match(/^#guia=([a-z0-9,-]+)$/); if (m) abreGuia(m[1].split(',').slice(0, 40), 'liga'); };
addEventListener('hashchange', porLiga); porLiga();
const inicial = e.r.quien;
Cara(cv, inicial).then(c => {
  cara = c; window.cara = c; cv.classList.add('on');
  c.cuadro(proy => { if ($('puntos').hidden) return; const W = cv.clientWidth, H = cv.clientHeight; $$('#puntos button').forEach((b, i) => { const [x, y] = proy(...ZONAS[i][1][e.r.quien]); b.style.transform = `translate(${x * W}px,${y * H}px)`; }); });
  if (e.r.quien !== inicial) persona(e.r.quien); else pintaCara();
}).catch(() => { $('gd').textContent = 'Tu navegador no puede mostrar la cara en 3D. La rutina sí funciona.'; });
}
