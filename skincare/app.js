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
// Envío: gratis desde ENVIO_GRATIS; con menos, tarifa fija. Recoger en la clínica va "sin costo".
const ENVIO_GRATIS = 2000, ENVIO_TARIFA = 180;
// Pago en línea. PAGO = dirección de la función que crea el cobro en Mercado Pago (ver LEEME.md). Vacío = no hay cobro: la página lo dice y no guarda ni manda los datos.
const PAGO = '';
const EN_LINEA = !!PAGO || PRUEBA; // sin cobro no hay botón de comprar, y WhatsApp ofrece envío o recoger
// primera gama que se muestra: 0 todas, 1 empieza en Plata
const PRIMERA = 1;
const PRE = ['Brillo', 'Resequedad', 'Rojeces', 'Manchas', 'Líneas'];
const SALUD = false; // sin preguntas de alergias, embarazo ni tratamiento
const QUIZ = [
  { k: 'quien', h: '¿Para quién es la rutina?', o: [['m', 'Mujer'], ['h', 'Hombre']] },
  { k: 'tipo', h: '¿Cómo es tu piel?', o: [['Grasa', 'Grasa', 'Brilla en toda la cara'], ['Seca', 'Seca', 'Se siente tirante'], ['Mixta', 'Mixta', 'Brilla en frente y nariz'], ['Sensible', 'Sensible', 'Se irrita o enrojece']] },
  { k: 'edad', h: '¿Qué edad tienes?', o: [['20 a 29', '20 a 29'], ['30 a 39', '30 a 39'], ['40 o más', '40 o más']] },
  { k: 'pre', h: '¿Qué te preocupa?', s: 'Elige al menos una. Con cada una se completa tu rutina.', varias: true, o: PRE.map(x => [x, x]) },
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
const NUEVO = () => ({ quien: 'm', tipo: null, edad: null, pre: new Set(), al: new Set(), emb: null, ok: false, conRetinol: false }); // ok = aceptó el uso de sus datos de salud
const e = { r: NUEVO(), paso: 0, listo: false, modo: 'escaneo', zona: -1, capa: -1, gama: SUGERIDA, vista: 'rutina', marca: '', catPaso: '', canasta: [], caja: 'lista', compra: {} };
let cara = null;

// lo elegido se queda en este navegador
// canasta: renglones { k, n, id } para un producto suelto y { k, n, g, ids, q } para una rutina (g = gama, q = para quién es)
const guarda = () => { try { localStorage.setItem('rutina2', JSON.stringify({ r: { ...e.r, pre: [...e.r.pre], al: [...e.r.al] }, listo: e.listo, gama: e.gama, gm: GAMAS[e.gama].n, l: e.canasta })); } catch {} };
const sirve = id => PROD[id] && !PROD[id].alto, tope = n => Math.min(9, Math.max(1, Math.round(n) || 1));
const DE = location.hash.slice(1).match(/^([mh])(?:-(grasa|seca|mixta|sensible))?$/), ACAT = location.hash === '#catalogo'; // llega desde la portada
try {
  const g = JSON.parse(localStorage.getItem('rutina2'));
  if (g?.listo) { e.r = { ...NUEVO(), ...g.r, conRetinol: g.r.conRetinol === true, pre: new Set(g.r.pre), al: new Set(g.r.al) }; e.listo = !!(g.r.tipo && g.r.edad); const i = GAMAS.findIndex(x => x.n === (g.gm || ['Plata', 'Oro', 'Platino', 'Diamante'][g.gama])); e.gama = i < 0 ? SUGERIDA : Math.max(PRIMERA, i); }
  if (g?.l) e.canasta = g.l.map(x => x.ids ? { ...x, n: tope(x.n), ids: x.ids.filter(sirve) } : { ...x, n: tope(x.n) }).filter(x => x.ids ? x.ids.length : sirve(x.id));
  else if (g?.c) { // canastas guardadas antes de poder llevar varias rutinas
    const c = g.c.filter(([id]) => sirve(id)), gs = [...new Set(c.map(x => x[1]).filter(Boolean))];
    e.canasta = [...gs.map(n => ({ n: 1, g: n, ids: c.filter(x => x[1] === n).map(x => x[0]), q: '' })), ...c.filter(x => !x[1]).map(([id]) => ({ n: 1, id }))];
  }
  e.canasta.forEach((x, i) => { x.k = i + 1; });
} catch {}
const clave = () => Math.max(0, ...e.canasta.map(x => x.k)) + 1, idsDe = x => x.ids || [x.id];
const suelto = id => e.canasta.find(x => x.id === id), unicos = () => [...new Set(e.canasta.flatMap(idsDe))];
const lista = l => l.flatMap(x => Array(x.n).fill(idsDe(x)).flat().map(id => PROD[id])), piezas = () => lista(e.canasta);

if (DE) { e.r = NUEVO(); e.r.quien = DE[1]; e.tocado = true; e.listo = false; e.paso = 1; if (DE[2]) { e.r.tipo = DE[2][0].toUpperCase() + DE[2].slice(1); e.paso = 2; } }
if (ACAT) { e.listo = true; e.vista = 'catalogo'; }
if (DE || ACAT) try { history.replaceState(null, '', location.pathname + location.search); } catch {}
if (!SALUD) { e.r.al = new Set(); e.r.emb = null; }
const alergias = () => [...e.r.al].filter(x => ALERGIAS[x]);
const datos = () => ({ quien: e.r.quien, sinRetinol: !e.r.conRetinol, tipo: e.r.tipo || 'Mixta', edad: e.r.edad || '20 a 29', pre: e.r.pre, al: alergias() });
const rutina = (g = e.gama) => armaRutina(datos(), g);
const contesto = () => !!(e.r.tipo && e.r.edad);
// para quién es la rutina: solo lo que la persona contestó
const perfil = () => [e.r.quien === 'h' ? 'Hombre' : 'Mujer', e.r.tipo && `piel ${e.r.tipo.toLowerCase()}`, e.r.edad && (e.r.edad === '40 o más' ? '40 años o más' : `${e.r.edad} años`)].filter(Boolean).join(', ');
// un precio de ESTIMADOS (precios.js) siempre se anuncia como estimado; el que falte se dice en vez de inventar una cifra
const precio = p => p.precio === null ? '<i>Por WhatsApp</i>' : pesos(p.precio);
const estimado = l => l.some(p => p.precio !== null && !(p.id in OFICIALES)), aprox = l => estimado(l) ? '<i>Estimado</i> ' : '';
const faltan = l => l.filter(p => p.precio === null).length;
const suma = l => l.reduce((a, p) => a + (p.precio || 0), 0);
const total = (l, mas = 0) => { const f = faltan(l), s = suma(l) + mas; return !f ? pesos(s) : f === l.length ? '<i>Precio por WhatsApp</i>' : `${pesos(s)} más ${f} por confirmar`; };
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
    <div class="nav">${e.paso ? '<button type="button" class="lig" data-n="-1">Regresar</button>' : '<span></span>'}${q.varias ? `<button type="button" class="pri" data-n="1" ${no || !v.size ? 'disabled' : ''}>CONTINUAR</button>` : ''}</div>`;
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
  const yo = perfil(), idsR = hay.map(p => p.id).join(), todo = hay.length > 0 && e.canasta.some(x => x.ids && x.g === G.n && x.ids.join() === idsR && (!x.q || x.q === yo));
  $('perfil').textContent = `${yo}.`;
  const z = e.modo === 'zonas' && e.zona >= 0 ? ZONAS[e.zona] : null;
  $('pre').innerHTML = `<legend>${z ? `En ${z[0].toLowerCase()} noto` : 'Me preocupa'}</legend><div class="op">${(z ? z[2] : PRE).map(x => `<button type="button" data-p="${x}" aria-pressed="${e.r.pre.has(x)}">${x}</button>`).join('')}</div>`;
  // en celular la lista queda lejos de la cara: el modo Capas pone los productos justo debajo
  if (movil.matches && e.modo === 'capas' && hay.length) $('pre').innerHTML = `<legend>Toca un producto para verlo en la piel</legend><div class="op mues">${R.map((r, i) => r.p ? `<button type="button" data-k="${i}" aria-pressed="${e.capa === i}" aria-label="${r.p.nombre}">${imagen(r.p)}</button>` : '').join('')}</div>`;
  $('aviso').hidden = alto;
  $('aviso').innerHTML = al.length ? `<strong>Sin ${al.map(x => ALERGIAS[x].toLowerCase()).join(', ')}.</strong> Revisamos los ingredientes publicados de cada producto. La doctora lo confirma antes de entregarte tu rutina.`
    : '<strong>Antes de comprar, habla con la doctora</strong> si has tenido alergias, estás en embarazo o lactancia, o llevas un tratamiento médico.';
  $('gamas').innerHTML = GAMAS.map((x, i) => `<button type="button" role="radio" data-g="${i}" aria-checked="${i === e.gama}" tabindex="${i === e.gama ? 0 : -1}">${i === SUGERIDA ? '<small>Sugerida</small>' : ''}<strong>${x.n}</strong><span>${(l => faltan(l) ? `${l.length} pasos` : total(l))(rutina(i).filter(r => r.p).map(r => r.p))}</span></button>`).slice(PRIMERA).join('');
  // con algunas alergias dos gamas pueden quedar con los mismos productos: se dice tal cual
  const ids = i => rutina(i).map(r => r.p?.id).join(), igual = GAMAS.findIndex((x, i) => i >= PRIMERA && i < e.gama && ids(i) === ids(e.gama));
  // sin preocupaciones no hay paquete: todo en $0 hasta que marque la primera
  $('gtxt').textContent = !hay.length ? 'Marca lo que te preocupa y armamos tu rutina. Cada una suma al total.' : igual < 0 ? `${G.t} Marcas: ${new Intl.ListFormat('es').format(new Set(hay.map(p => p.marca)))}.` : `Con tus alergias queda igual que la Rutina ${GAMAS[igual].n}.`;
  $('lista').innerHTML = R.map((r, i) => r.p ? `<li class="${e.modo === 'capas' && e.capa === i ? 'act' : ''}"><button type="button" class="ver" data-i="${i}" aria-label="Ver ${r.p.nombre} sobre la piel">${imagen(r.p)}<span><small>${PASOS[r.paso]}</small><strong>${r.p.nombre}</strong><small>${ficha(r.p)}</small>${motivo(r)}</span></button><b>${precio(r.p)}</b></li>`
    : `<li class="sin"><span><small>${PASOS[r.paso]}</small><strong>Lo elige la doctora contigo</strong><small>No tenemos un producto con ingredientes confirmados que evite todas tus alergias.</small></span></li>`).join('');
  $('tot').innerHTML = `<span>Rutina ${G.n}<u>, ${cuantos(hay.length)}</u></span><b>${aprox(hay)}${total(hay)}</b>`;
  // el retinol nunca sale de entrada: se ofrece cuando le serviría a esta rutina, con el aviso a la vista
  const op2 = armaRutina({ ...datos(), sinRetinol: e.r.conRetinol }, e.gama).filter(r => r.p).map(r => r.p), cambian = op2.map(p => p.id).join() !== idsR, trae = hay.filter(conRet);
  $('ret').hidden = alto || !hay.length || !cambian;
  $('ret').className = trae.length ? 'ret si' : 'ret';
  const cual = (trae.length ? hay : op2).some(p => CON_RETINOL.includes(p.id)) ? 'con retinol' : 'con un activo tipo retinol';
  $('ret').innerHTML = trae.length ? `<p><strong>Elegiste la opción ${cual}.</strong> No la uses en embarazo o lactancia. Va solo de noche, y de día siempre con protector solar.</p><button type="button" class="lig" data-ret>Regresar a la opción sin retinol</button>`
    : `<h2>¿Quieres la opción ${cual}?</h2><p>Lleva ${new Intl.ListFormat('es').format(op2.filter(conRet).map(p => p.nombre))}. Tu rutina quedaría en ${total(op2)}.</p><p class="emb"><strong>No es para embarazo o lactancia.</strong> Si tienes duda, pregúntale antes a la doctora.</p><button type="button" class="sec" data-ret>ELEGIR ESTA OPCIÓN</button>`;
  $('pest').hidden = alto || !estimado(hay);
  const op = opcionales(datos(), hay.map(p => p.id)); $('extra').hidden = alto || !hay.length || !op.length;
  $('ops').innerHTML = op.map(({ p, por }) => { const si = !!suelto(p.id); return `<li>${imagen(p)}<span><strong>${p.nombre}</strong><small>${ficha(p)}</small><em>${por}</em></span><b>${precio(p)}</b><button type="button" class="mas" data-o="${p.id}" aria-pressed="${si}" aria-label="${si ? 'Quitar' : 'Agregar'} ${p.nombre}">${si ? 'Quitar' : 'Agregar'}</button></li>`; }).join('');
  $('todo').textContent = todo ? 'VER MI CANASTA' : 'AGREGAR A MI CANASTA'; $('todo').disabled = !hay.length;
  // si ya lleva una rutina, esta se suma aparte (la mía y la de mi esposo); también puede tomar su lugar
  const otra = reemplaza(); $('cam').hidden = todo || !otra || !hay.length;
  if (otra) $('cam').innerHTML = `Ya llevas la Rutina ${otra.g}${otra.q ? ` (${otra.q.split(',').slice(0, 2).join(',').toLowerCase()})` : ''}. Esta se suma aparte. <button type="button" class="lig" data-cambia>Mejor cambiarla por esta</button>`;
  $('wr').hidden = !hay.length; $('wr').href = hay.length ? wa([{ n: 1, g: G.n, ids: hay.map(p => p.id), q: yo }], falta) : '#';
}
const conRet = p => CON_RETINOL.includes(p.id) || p.id === 'svr-sebiaclear-serum';
// la rutina que se cambiaría: la última de la misma persona o, si no hay, la última
const reemplaza = () => { const l = e.canasta.filter(x => x.ids); return l.findLast(x => x.q === perfil()) || l.findLast(x => x.q.startsWith(e.r.quien === 'h' ? 'Hombre' : 'Mujer')) || l.at(-1); };
const monto = l => faltan(l) === l.length ? 'precio por confirmar' : total(l) + (estimado(l) ? ' (estimado)' : '');
// con cobro en línea, apartar por WhatsApp es para recoger en la clínica; sin cobro, WhatsApp ofrece las dos entregas
// pedido completo para WhatsApp: gama, para quién, productos con cantidad y precio, envío y total. Nada que la persona no haya contestado.
function wa(l, falta) {
  const ps = lista(l), L = ['Hola, me gustaría apartar este pedido:'], una = p => `${p.nombre} (${ficha(p)})`, rs = l.filter(x => x.ids), ss = l.filter(x => x.id);
  for (const x of rs) L.push('', `*${x.n > 1 ? `${x.n} x ` : ''}Rutina ${x.g}*: ${monto(lista([x]))}`, ...(x.q ? [`Para: ${x.q.toLowerCase()}`] : []), ...(x.n > 1 ? [`Cada una (${monto(lista([{ ...x, n: 1 }])).replace(' (estimado)', '')}) lleva:`] : []), ...x.ids.map(id => `• ${una(PROD[id])}, ${PROD[id].precio === null ? 'precio por confirmar' : pesos(PROD[id].precio)}`));
  if (ss.length) L.push('', '*Productos sueltos*', ...ss.map(x => `• ${x.n > 1 ? `${x.n} x ` : ''}${una(PROD[x.id])}, ${monto(lista([x])).replace(' (estimado)', '')}`));
  if (falta) L.push('• Un paso que me falta elegir por mis alergias');
  L.push('', EN_LINEA ? 'Entrega: lo recojo en la clínica' : 'Entrega: me interesa saber mis opciones, envío a domicilio o recoger en la clínica', `*Total${EN_LINEA ? '' : ' sin envío'}: ${faltan(ps) === ps.length ? 'por confirmar' : total(ps)}${estimado(ps) ? ' (estimado)' : ''}*`);
  const al = alergias().map(x => ALERGIAS[x].toLowerCase()).join(', '), salud = `${al ? `Alergias: ${al}.` : e.r.al.has('ns') ? 'No sé si tengo alergias.' : ''}${freno() ? ' Estoy en embarazo, lactancia o tratamiento médico y quiero confirmarlo antes con la doctora.' : ''}`.trim();
  if (salud) L.push('', salud);
  L.push('', EN_LINEA ? '¿Me confirman precio, disponibilidad y cuándo puedo recogerlo?' : '¿Me confirman precio, disponibilidad y entrega?');
  return `https://wa.me/${WA}?text=${encodeURIComponent(L.join('\n').replaceAll('<i>', '').replaceAll('</i>', ''))}`;
}
$('pre').onclick = v => { const k = v.target.closest('[data-k]'); if (k) { const x = $('pre').querySelector('.op').scrollLeft; aplica(+k.dataset.k); $('pre').querySelector('.op').scrollLeft = x; return; }
  const b = v.target.closest('[data-p]'); if (!b) return; const x = b.dataset.p; e.r.pre.has(x) ? e.r.pre.delete(x) : e.r.pre.add(x); e.capa = -1; cara?.capa(null); const sx = $('pre').querySelector('.op').scrollLeft; guarda(); pintaRut(); pintaCara(); $('pre').querySelector('.op').scrollLeft = sx; document.querySelector(`[data-p="${x}"]`)?.focus({ preventScroll: true }); };
const gama = i => { e.gama = i; e.capa = -1; guarda(); pintaRut(); document.querySelector(`[data-g="${i}"]`).focus({ preventScroll: true }); };
$('gamas').onclick = v => { const b = v.target.closest('button'); b && gama(+b.dataset.g); };
$('gamas').onkeydown = v => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[v.key]; if (d) { v.preventDefault(); gama(PRIMERA + (e.gama - PRIMERA + d + GAMAS.length - PRIMERA) % (GAMAS.length - PRIMERA)); } };
$('lista').onclick = v => { const b = v.target.closest('.ver'); if (b) { if (e.modo !== 'capas') modo('capas'); aplica(+b.dataset.i); document.querySelector(`.ver[data-i="${b.dataset.i}"]`)?.focus({ preventScroll: true }); if (movil.matches) scrollTo({ top: 0, behavior: 'smooth' }); } };
$('ret').onclick = v => { if (!v.target.closest('[data-ret]')) return; e.r.conRetinol = !e.r.conRetinol; e.capa = -1; cara?.capa(null); guarda(); pintaRut(); $('ret').querySelector('button')?.focus({ preventScroll: true }); };
const agrega = (id, img) => { if (suelto(id)) e.canasta = e.canasta.filter(x => x.id !== id); else { e.canasta.push({ k: clave(), n: 1, id }); vuela(PROD[id], img); } cambia(); };
$('ops').onclick = v => { const b = v.target.closest('[data-o]'); if (!b) return; agrega(b.dataset.o, b.closest('li').querySelector('img')); document.querySelector(`[data-o="${b.dataset.o}"]`)?.focus({ preventScroll: true }); };
function meteRutina(lugar) {
  const ps = rutina().filter(r => r.p).map(r => r.p), x = { k: clave(), n: 1, g: GAMAS[e.gama].n, ids: ps.map(p => p.id), q: perfil() };
  if (lugar) e.canasta[e.canasta.indexOf(lugar)] = x; else { const i = e.canasta.findLastIndex(y => y.ids); e.canasta.splice(i + 1, 0, x); } // las rutinas van juntas, arriba de los sueltos
  cambia(); ps.forEach((p, i) => setTimeout(() => vuela(p, document.querySelector(`.ver[data-i="${i}"] img`)), i * 170));
}
$('todo').onclick = () => $('todo').textContent === 'VER MI CANASTA' ? abre() : meteRutina();
$('cam').onclick = v => { if (v.target.closest('[data-cambia]')) { meteRutina(reemplaza()); $('todo').focus({ preventScroll: true }); } };
$('otra').onclick = () => { e.r.conRetinol = false; e.listo = false; e.paso = 0; e.tocado = true; modo('escaneo'); pinta(); $('qh').focus({ preventScroll: true }); };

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
    const si = !!suelto(p.id), en = !si && unicos().includes(p.id);
    return `<li><div class="im">${foto(p)}</div><small>${p.marca}</small><strong>${p.nombre}</strong><small>${[p.tam, p.tipos.length === 4 ? 'Todo tipo de piel' : p.tipos.length ? `Piel ${p.tipos.join(', ').toLowerCase()}` : ''].filter(Boolean).join('. ')}</small>${p.nota ? `<small>${p.nota}</small>` : ''}${choca(p, al) ? `<em>${conAlergia(p)}</em>` : ''}${en ? '<em>Ya viene en tu rutina</em>' : ''}${conRet(p) ? '<em>No usar en embarazo o lactancia</em>' : ''}<b>${p.precio === null ? '<i>Precio por WhatsApp</i>' : pesos(p.precio) + (estimado([p]) ? ' <i>estimado</i>' : '')}</b>${p.alto ? `<a class="mas" href="https://wa.me/${WA}?text=${encodeURIComponent(`Hola, ¿me dan información de ${p.nombre} (${ficha(p)})?`)}" target="_blank" rel="noopener">${p.alto}</a>` : `<button type="button" class="mas" data-a="${p.id}" aria-pressed="${si}" aria-label="${si ? 'Quitar' : 'Agregar'} ${p.nombre}">${si ? 'Quitar' : en ? 'Agregar otro' : 'Agregar'}</button>`}</li>`;
  }).join('') || '<li class="vac">No hay productos con esos filtros.</li>';
}
$('fm').onclick = v => { const b = v.target.closest('button'); if (b) { e.marca = b.dataset.m; pintaCat(); document.querySelector(`[data-m="${e.marca}"]`)?.focus({ preventScroll: true }); } };
$('fp').onclick = v => { const b = v.target.closest('button'); if (b) { e.catPaso = b.dataset.s; pintaCat(); document.querySelector(`[data-s="${e.catPaso}"]`)?.focus({ preventScroll: true }); } };
$('prods').onclick = v => {
  const b = v.target.closest('[data-a]'); if (!b) return; const id = b.dataset.a;
  agrega(id, b.closest('li').querySelector('img')); document.querySelector(`[data-a="${id}"]`)?.focus({ preventScroll: true });
};

// ---------- canasta ----------
// bolsa tipo boutique con el logo (la eligió Hexa, 30 dic 2026). BOLSA: papel, costado, interior, tinta del logo
const BOLSA = ['#96405A', '#7A3148', '#5A2F3D', '#FFFDF9'], ORO = '#B89B6A';
const LETRAS = "M160.8 74V34.8H176.3Q182.6 34.8 187.3 37.3Q192 39.8 194.6 44.3Q197.2 48.7 197.2 54.4Q197.2 60.1 194.6 64.5Q192 69 187.3 71.5Q182.6 74 176.3 74ZM163.7 71.4H176.1Q181.7 71.4 185.8 69.2Q189.8 67.1 192.1 63.2Q194.3 59.4 194.3 54.4Q194.3 49.4 192.1 45.6Q189.8 41.7 185.8 39.6Q181.7 37.4 176.1 37.4H163.7Z M206.6 74V34.8H220.7Q228 34.8 232.2 38.3Q236.4 41.8 236.4 48Q236.4 52.1 234.5 55.1Q232.6 58 229.1 59.6Q225.6 61.2 220.7 61.2H208.2L209.5 59.8V74ZM233.8 74 223.6 59.8H226.9L237 74ZM209.5 60 208.2 58.6H220.7Q227 58.6 230.2 55.8Q233.5 53 233.5 48Q233.5 42.9 230.2 40.1Q227 37.4 220.7 37.4H208.2L209.5 36Z M239.9 74 257.9 34.8H260.7L278.8 74H275.7L258.7 36.6H259.9L242.9 74ZM246.5 63 247.4 60.6H270.9L271.8 63Z M284.2 74.2Q283.2 74.2 282.5 73.5Q281.8 72.8 281.8 71.8Q281.8 70.8 282.5 70.1Q283.2 69.4 284.2 69.4Q285.1 69.4 285.8 70.1Q286.5 70.8 286.5 71.8Q286.5 72.8 285.8 73.5Q285.1 74.2 284.2 74.2Z M312.8 74.5Q308.3 74.5 304.5 73Q300.7 71.5 297.9 68.8Q295.1 66.1 293.5 62.4Q291.9 58.8 291.9 54.4Q291.9 50 293.5 46.4Q295.1 42.7 297.9 40Q300.7 37.3 304.6 35.8Q308.4 34.3 312.9 34.3Q317.6 34.3 321.5 35.9Q325.3 37.4 328 40.4L324.5 43.9Q322.1 41.5 319.3 40.4Q316.5 39.3 313.2 39.3Q309.8 39.3 306.9 40.5Q304.1 41.6 302 43.6Q299.8 45.6 298.7 48.4Q297.6 51.1 297.6 54.4Q297.6 57.6 298.7 60.4Q299.8 63.1 302 65.2Q304.1 67.2 306.9 68.3Q309.7 69.5 313.1 69.5Q316.2 69.5 319.1 68.5Q322 67.5 324.5 65.2L327.7 69.5Q324.8 71.9 320.9 73.2Q316.9 74.5 312.8 74.5ZM327.7 69.5 322.3 68.7V54.2H327.7Z M337.9 74V34.8H365.5V39.6H343.4V69.2H366.3V74ZM343 56.5V51.7H363.1V56.5ZM347.5 31.6 355.1 24.3H362L352.6 31.6Z M374.9 74V34.8H379.5L405.4 67H403V34.8H408.6V74H404L378.1 41.8H380.5V74Z M419.9 74V34.8H447.5V39.6H425.4V69.2H448.3V74ZM425 56.5V51.7H445.1V56.5Z M468.3 74.5Q463.8 74.5 459.7 73.1Q455.6 71.7 453.3 69.5L455.4 65.2Q457.6 67.1 461.1 68.4Q464.5 69.7 468.3 69.7Q471.7 69.7 473.8 68.9Q476 68.1 477 66.7Q478 65.4 478 63.7Q478 61.6 476.7 60.4Q475.4 59.1 473.3 58.4Q471.2 57.7 468.6 57.1Q466.1 56.5 463.6 55.8Q461 55 458.9 53.8Q456.8 52.7 455.5 50.7Q454.2 48.7 454.2 45.6Q454.2 42.5 455.8 40Q457.4 37.4 460.8 35.9Q464.1 34.3 469.3 34.3Q472.7 34.3 476.1 35.3Q479.4 36.2 481.9 37.8L480 42.3Q477.5 40.6 474.7 39.9Q471.9 39.1 469.2 39.1Q466 39.1 463.8 40Q461.7 40.8 460.7 42.2Q459.8 43.6 459.8 45.3Q459.8 47.4 461 48.6Q462.3 49.9 464.4 50.6Q466.5 51.3 469.1 51.9Q471.6 52.5 474.2 53.2Q476.7 54 478.8 55.1Q480.9 56.3 482.2 58.2Q483.5 60.2 483.5 63.3Q483.5 66.3 481.9 68.8Q480.2 71.4 476.8 72.9Q473.5 74.5 468.3 74.5Z M491.2 74V34.8H496.7V74Z M519.4 74.5Q515 74.5 510.9 73.1Q506.8 71.7 504.4 69.5L506.5 65.2Q508.7 67.1 512.2 68.4Q515.7 69.7 519.4 69.7Q522.8 69.7 525 68.9Q527.1 68.1 528.1 66.7Q529.1 65.4 529.1 63.7Q529.1 61.6 527.8 60.4Q526.5 59.1 524.4 58.4Q522.3 57.7 519.8 57.1Q517.2 56.5 514.7 55.8Q512.2 55 510.1 53.8Q508 52.7 506.7 50.7Q505.4 48.7 505.4 45.6Q505.4 42.5 507 40Q508.6 37.4 511.9 35.9Q515.3 34.3 520.4 34.3Q523.8 34.3 527.2 35.3Q530.6 36.2 533 37.8L531.2 42.3Q528.6 40.6 525.8 39.9Q523 39.1 520.4 39.1Q517.1 39.1 515 40Q512.8 40.8 511.9 42.2Q510.9 43.6 510.9 45.3Q510.9 47.4 512.2 48.6Q513.5 49.9 515.6 50.6Q517.7 51.3 520.2 51.9Q522.8 52.5 525.3 53.2Q527.8 54 529.9 55.1Q532 56.3 533.3 58.2Q534.6 60.2 534.6 63.3Q534.6 66.3 533 68.8Q531.4 71.4 528 72.9Q524.6 74.5 519.4 74.5Z M543.2 74V34.8H558.7Q565 34.8 569.7 37.3Q574.4 39.8 577 44.3Q579.6 48.7 579.6 54.4Q579.6 60.1 577 64.5Q574.4 69 569.7 71.5Q565 74 558.7 74ZM546.1 71.4H558.6Q564.1 71.4 568.2 69.2Q572.3 67.1 574.5 63.2Q576.7 59.4 576.7 54.4Q576.7 49.4 574.5 45.6Q572.3 41.7 568.2 39.6Q564.1 37.4 558.6 37.4H546.1Z M604.4 74.3Q597.1 74.3 592.9 70Q588.7 65.8 588.7 57.4V34.8H591.5V57.3Q591.5 64.6 594.9 68.1Q598.3 71.7 604.4 71.7Q610.5 71.7 613.9 68.1Q617.2 64.6 617.2 57.3V34.8H620.1V57.4Q620.1 65.8 615.9 70Q611.7 74.3 604.4 74.3Z M632.9 74V34.8H647Q654.4 34.8 658.6 38.3Q662.8 41.8 662.8 48Q662.8 52.1 660.9 55.1Q659 58 655.4 59.6Q651.9 61.2 647 61.2H634.5L635.8 59.8V74ZM660.1 74 650 59.8H653.2L663.4 74ZM635.8 60 634.5 58.6H647Q653.3 58.6 656.6 55.8Q659.9 53 659.9 48Q659.9 42.9 656.6 40.1Q653.3 37.4 647 37.4H634.5L635.8 36Z M666.2 74 684.2 34.8H687.1L705.1 74H702L685 36.6H686.2L669.2 74ZM672.8 63 673.7 60.6H697.2L698.2 63ZM682.5 31.6 690.2 25H694.3L685.5 31.6Z M711.7 74V34.8H714.1L742.1 70.5H740.8V34.8H743.6V74H741.3L713.3 38.3H714.6V74Z";
const LUGAR = [[90, 24, 0], [50, 32, -6], [128, 32, 6], [70, 8, -3], [110, 8, 3], [42, 36, -5], [137, 36, 5], [50, 14, -5], [128, 14, 5]];
function canasta(nuevo) {
  const ids = unicos(), piez = piezas().length, ver = ids.slice(-LUGAR.length), mas = ids.length - ver.length, [papel, costado, dentro, tinta] = BOLSA;
  const cosas = ver.map((id, i) => [i, `<g transform="translate(${LUGAR[i][0]} ${LUGAR[i][1]}) rotate(${LUGAR[i][2]} 30 90)"><g class="${id === nuevo ? 'cae' : ''}">${envase(PROD[id])}</g></g>`]).sort((a, b) => LUGAR[a[0]][1] - LUGAR[b[0]][1]).map(x => x[1]).join('');
  const asa = (y, o) => `<path d="M88 ${y}C88 ${y - 118} 152 ${y - 118} 152 ${y}" fill="none" stroke="${ORO}" stroke-width="3.600" stroke-linecap="round" opacity="${o}"/>`;
  return `<svg viewBox="0 0 240 200" role="img" aria-label="Canasta con ${cuantos(piez)}">
    <path d="M46 78H194L202 90H38Z" fill="${dentro}"/>${asa(82, .55)}
    ${ids.length ? '<path d="M44 92L56 66L74 80L92 62L112 78L130 61L150 79L170 64L184 78L196 92Z" fill="#F7E6EA"/><path d="M44 92L56 66L68 92ZM92 62L104 92L112 78ZM130 61L140 92L150 79ZM170 64L176 92L184 78Z" fill="#E9D6D0"/>' : ''}
    <svg x="-30" y="-80" width="300" height="174" viewBox="-30 -80 300 174" style="width:300px;height:174px;overflow:hidden">${cosas}</svg>
    <path d="M38 90H202L196 198H44Z" fill="${papel}"/><path d="M182 90H202L196 198H178Z" fill="${costado}" opacity=".55"/><path d="M38 90H202L201.600 97H38.400Z" fill="#000" opacity=".07"/>
    <path d="M46 104H174L170.500 190H50.500Z" fill="none" stroke="${ORO}" stroke-width="1"/>
    ${asa(100, 1)}<circle cx="88" cy="100" r="3.400" fill="${ORO}"/><circle cx="152" cy="100" r="3.400" fill="${ORO}"/>
    <g transform="translate(${mas > 0 ? '90 112) scale(.36' : '86 114) scale(.42'})" fill="none" stroke="${tinta}" stroke-width="4"><circle cx="60" cy="60" r="58.400"/><path d="M60 1.600V50.400M1.600 60H61.600M60 58.400V118.400"/></g>
    <path transform="translate(${111 - 457 * .19} ${mas > 0 ? 152 : 163}) scale(.19)" d="${LETRAS}" fill="${tinta}"/>
    ${mas > 0 ? `<text x="111" y="183" text-anchor="middle" font-size="14" font-weight="500" fill="${tinta}" font-family="Montserrat,sans-serif">y ${mas} más</text>` : ''}</svg>`;
}
// envío: solo cuenta en la compra en línea
const envio = ps => { const s = suma(ps), gratis = s >= ENVIO_GRATIS; return { costo: gratis ? 0 : ENVIO_TARIFA, gratis, faltan: ENVIO_GRATIS - s }; }; // solo en la compra en línea
let antes = new Set(unicos());
const EQUIS = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg>';
e.ver = new Map();
const seVe = x => e.ver.get(x.k) ?? e.canasta.filter(y => y.ids).length < 2; // con una sola rutina se ve abierta; con varias, cerradas
function renglon(x) {
  const q = x.ids ? `Rutina ${x.g}` : PROD[x.id].nombre, ps = lista([x]), b = `<b>${faltan(ps) === ps.length ? '<i>Por WhatsApp</i>' : total(ps)}</b>`;
  const cant = `<span class="cant" role="group" aria-label="Cantidad de ${q}"><button type="button" data-n="-1" data-k="${x.k}" aria-label="Quitar uno" ${x.n < 2 ? 'disabled' : ''}>&minus;</button><span aria-live="polite">${x.n}</span><button type="button" data-n="1" data-k="${x.k}" aria-label="Agregar uno" ${x.n > 8 ? 'disabled' : ''}>+</button></span>`;
  const fuera = `<button type="button" class="x" data-x="${x.k}" aria-label="Quitar ${q}">${EQUIS}</button>`, al = p => choca(p, alergias()) ? `<em>${conAlergia(p)}</em>` : '';
  if (!x.ids) { const p = PROD[x.id]; return `<li>${imagen(p)}<span><strong>${p.nombre}</strong><small>${ficha(p)}</small>${al(p)}${cant}</span>${b}${fuera}</li>`; }
  const v = seVe(x);
  return `<li class="gru"><span><strong>${q}</strong>${x.q ? `<small>${x.q}</small>` : ''}<span class="fil2">${cant}<button type="button" class="lig" data-ver="${x.k}" aria-expanded="${v}">${v ? 'Ocultar' : 'Ver'} ${cuantos(x.ids.length)}</button></span></span>${b}${fuera}</li>`
    + (v ? x.ids.map(id => { const p = PROD[id]; return `<li class="den">${imagen(p)}<span><strong>${p.nombre}</strong><small>${ficha(p)}</small>${conRet(p) ? '<em>No usar en embarazo o lactancia</em>' : ''}${al(p)}</span><b>${precio(p)}</b><button type="button" class="x" data-x="${x.k}" data-id="${id}" aria-label="Quitar ${p.nombre} de la rutina">${EQUIS}</button></li>`; }).join('') : '');
}
function pintaCan() {
  const ids = unicos(), nuevo = ids.find(x => !antes.has(x)), ps = piezas(), t = total(ps), corto = faltan(ps) ? cuantos(ps.length) : t; antes = new Set(ids);
  const c = canasta(nuevo); $('mini').innerHTML = c + `<span>${ids.length ? corto : 'Vacía'}</span>`;
  $('mini').classList.toggle('vacia', !ids.length); $('mini').setAttribute('aria-label', `Abrir mi canasta, ${cuantos(ps.length)}`);
  $('cuenta').textContent = `Mi canasta (${ps.length})`;
  const D = $('dentro'); $('caja').classList.toggle('ancha', e.caja === 'compra' && ids.length > 0);
  if (e.caja === 'guia') { pintaGuia(D); return; }
  if (e.caja === 'regreso') { pintaRegreso(D); return; }
  if (!ids.length) { e.caja = 'lista'; D.innerHTML = `<h2 tabindex="-1">Tu canasta está vacía</h2><div class="gr">${c}</div><p>Agrega tu rutina completa o elige productos del catálogo.</p><button type="button" class="pri" data-c="catalogo">VER EL CATÁLOGO</button>${e.previa ? '<button type="button" class="lig" data-c="recupera">Recuperar mis productos</button>' : ''}`; return; }
  if (e.caja === 'compra') { pintaCompra(D, ps); return; }
  if (e.caja === 'sinpago') { D.innerHTML = `<h2 tabindex="-1">${PRUEBA ? 'Hasta aquí llega la vista previa' : 'El pago en línea estará listo pronto'}</h2><p>${PRUEBA ? 'Al presionar pagar se abriría Mercado Pago. Todavía no está conectado: no se cobró nada, no se hizo ningún pedido y tus datos no se guardaron ni se enviaron. También puedes apartarlo por WhatsApp y recogerlo en la clínica.' : 'Por ahora puedes apartar tu pedido por WhatsApp y recogerlo en la clínica.'}</p><a class="pri" href="${wa(e.canasta, false)}" target="_blank" rel="noopener">APARTAR POR WHATSAPP</a><button type="button" class="lig" data-c="${PRUEBA ? 'compra' : 'lista'}">${PRUEBA ? 'Regresar a mis datos' : 'Regresar a mi canasta'}</button>${PRUEBA ? '<div class="gav"><p>Así se verían los tres finales después de Mercado Pago:</p><p><button type="button" class="lig" data-fin="aprobado">Pago aprobado</button> <button type="button" class="lig" data-fin="pendiente">Pago pendiente</button> <button type="button" class="lig" data-fin="rechazado">Pago rechazado</button></p></div>' : ''}`; return; }
  // no se cobra en línea si falta un precio, si hay que ver antes a la doctora o, ya con cobro real, si el precio es estimado
  const sin = !EN_LINEA || freno() || faltan(ps) > 0 || (!!PAGO && estimado(ps)), pie = `<p class="total" role="status"><span>Total</span><b>${aprox(ps)}${total(ps)}</b></p>`;
  D.innerHTML = `<div class="enc"><h2 tabindex="-1">Mi canasta</h2><button type="button" class="lig" data-c="vacia">Vaciar canasta</button></div><div class="gr">${c}</div><ul class="can">${e.canasta.map(renglon).join('')}</ul><button type="button" class="lig" data-c="guia">${abierta || !conCorreo() ? 'Ver cómo se usan mis productos' : 'Recibir cómo se usan mis productos'}</button><p class="nota">Los precios son estimados. Te confirmamos precio y disponibilidad.</p><div class="pie"><p class="nota">Escríbenos antes de comprar si tienes alergias, estás en embarazo o lactancia, o llevas un tratamiento médico.</p>${pie}<div class="dosb">${sin ? '' : '<button type="button" class="pri" data-c="compra"><span>COMPRAR EN LÍNEA</span><small>Envío a domicilio</small></button>'}<a class="${sin ? 'pri' : 'sec'}" href="${wa(e.canasta, false)}" target="_blank" rel="noopener"><span>APARTAR POR WHATSAPP</span><small>${EN_LINEA ? 'Recoges en la clínica' : 'Con envío o para recoger en la clínica'}</small></a></div>${faltan(ps) && !freno() ? '<p class="nota">Llevas un producto sin precio publicado. Te lo confirmamos por WhatsApp.</p>' : ''}</div>`;
}

// ---------- compra en línea ----------
// Lo que la persona escribe vive solo en e.compra, en memoria: no va a localStorage ni sale de la página mientras PAGO esté vacío.
const ESTADOS = ['Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua', 'Ciudad de México', 'Coahuila', 'Colima', 'Durango', 'Estado de México', 'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'Michoacán', 'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas'];
const CORREO = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/, cel = v => v.replace(/\D/g, '').replace(/^52(1)?(?=\d{10}$)/, '');
// clave: [etiqueta, atributos, revisa, mensaje]
const DATOS = {
  nombre: ['Nombre y apellidos', 'autocomplete="name" maxlength="90"', v => /\S+\s+\S+/.test(v), 'Escribe tu nombre y al menos un apellido.'],
  tel: ['WhatsApp', 'type="tel" inputmode="tel" autocomplete="tel-national" maxlength="20"', v => cel(v).length === 10, 'Escribe los 10 dígitos de tu número.'],
  correo: ['Correo', 'type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="254"', v => CORREO.test(v), 'Revisa tu correo. Debe verse como nombre@correo.com.']
};
const DOMI = {
  calle: ['Calle', 'autocomplete="address-line1" maxlength="90"', v => v.length > 1, 'Escribe tu calle.'],
  ext: ['Número exterior', 'maxlength="12"', v => v.length > 0, 'Escribe el número. Si no tiene, pon S/N.', 'm'],
  int: ['Interior (opcional)', 'maxlength="12"', () => true, '', 'm'],
  cp: ['Código postal', 'inputmode="numeric" autocomplete="postal-code" maxlength="5"', v => /^\d{5}$/.test(v), 'Son 5 dígitos.', 'm'],
  col: ['Colonia', 'autocomplete="address-level3" maxlength="70"', v => v.length > 1, 'Escribe tu colonia.', 'm'],
  ciudad: ['Ciudad o municipio', 'autocomplete="address-level2" maxlength="70"', v => v.length > 1, 'Escribe tu ciudad o municipio.', 'm'],
  estado: ['Estado', '', v => ESTADOS.includes(v), 'Elige tu estado.', 'm'],
  refe: ['Referencias (opcional)', 'maxlength="140"', () => true, '']
};
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const campo = ([k, [n, at, , , m]]) => `<div class="cam ${m ? 'med' : ''}"><label for="c-${k}">${n}</label>${k === 'estado' ? `<select id="c-estado" autocomplete="address-level1" aria-describedby="x-estado"><option value="">Elige</option>${ESTADOS.map(x => `<option ${e.compra.estado === x ? 'selected' : ''}>${x}</option>`).join('')}</select>` : `<input id="c-${k}" ${at} value="${esc(e.compra[k])}" aria-describedby="x-${k}">`}<p class="fer" id="x-${k}"></p></div>`;
const palomita = (k, t) => `<label class="fch"><input type="checkbox" id="c-${k}" ${e.compra[k] ? 'checked' : ''} aria-describedby="x-${k}"><span>${t}</span></label><p class="fer" id="x-${k}"></p>`;
const resumen = ps => { const en = envio(ps); return `<ul class="res2">${e.canasta.map(x => `<li><span>${x.n > 1 ? `${x.n} x ` : ''}${x.ids ? `Rutina ${x.g}` : PROD[x.id].nombre}<small>${x.ids ? [x.q, cuantos(x.ids.length)].filter(Boolean).join(', ') : ficha(PROD[x.id])}</small></span><b>${total(lista([x]))}</b></li>`).join('')}</ul>
  <dl><div><dt>Productos</dt><dd>${total(ps)}</dd></div><div><dt>Envío a domicilio</dt><dd>${en.gratis ? 'Gratis' : pesos(en.costo)}</dd></div></dl>${en.gratis ? '' : `<p class="nota">Si agregas ${pesos(en.faltan)} más en productos, el envío es gratis. <button type="button" class="lig" data-c="catalogo">Ver productos</button></p>`}<p class="total" role="status"><span>Total</span><b>${aprox(ps)}${total(ps, en.costo)}</b></p>`; };
function pintaCompra(D, ps) {
  const ret = ps.some(conRet);
  D.innerHTML = `<div class="enc"><h2 tabindex="-1">Finaliza tu compra</h2></div><button type="button" class="lig atras" data-c="lista">Regresar a mi canasta</button>
    ${PRUEBA ? '<div class="gav"><p><strong>Vista previa.</strong> Falta conectar Mercado Pago. Aquí no se cobra, y lo que escribas no se guarda ni se envía.</p></div>' : ''}
    <form id="fcom" novalidate><div class="datos">
      <section><h3>Tus datos</h3><div class="cams">${Object.entries(DATOS).map(campo).join('')}</div></section>
      <section><h3>Dirección de envío</h3><p class="nota">${PRUEBA ? '<mark>Falta definir el tiempo de entrega.</mark>' : 'Te escribimos por WhatsApp cuando tu pedido salga.'}</p><div class="cams">${Object.entries(DOMI).map(campo).join('')}</div></section>
    </div><aside><h3>Tu pedido</h3><div id="cres">${resumen(ps)}</div>
      <div class="acs">${ret ? palomita('ret', 'Entiendo que mi pedido lleva retinol o un activo similar, y que no se usa en embarazo o lactancia.') : ''}
      ${palomita('term', 'Acepto los <button type="button" class="lig" data-l="term">términos y condiciones de compra</button>')}
      ${palomita('priv', 'Ya leí el <button type="button" class="lig" data-l="priv">aviso de privacidad</button>')}</div>
      <button class="pri" id="paga">PAGAR CON MERCADO PAGO</button><p class="fer" id="x-paga" role="alert"></p>
      <p class="nota">Pagas en la página segura de Mercado Pago. Nosotros no vemos ni guardamos los datos de tu tarjeta.</p></aside></form>`;
}
const marca = (k, t) => { const c = $('c-' + k); $('x-' + k).textContent = t; t ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid'); return !t; };
const revisa = k => { const [, , ok, m] = DATOS[k] || DOMI[k]; return marca(k, ok((e.compra[k] || '').trim()) ? '' : m); };
async function paga() {
  const mal = [...Object.keys(DATOS), ...Object.keys(DOMI)].filter(k => !revisa(k));
  for (const [k, t] of [['ret', 'Marca esta casilla para continuar, o quita el producto de tu canasta.'], ['term', 'Falta aceptar los términos.'], ['priv', 'Falta confirmar que leíste el aviso.']]) if ($('c-' + k) && !marca(k, e.compra[k] ? '' : t)) mal.push(k);
  if (mal.length) { $('c-' + mal[0]).focus(); return; }
  if (!PAGO) { e.caja = 'sinpago'; pintaCan(); $('caja').scrollTop = 0; document.querySelector('#dentro h2').focus({ preventScroll: true }); return; }
  // Con PAGO: se mandan los productos y cantidades, nunca el precio; la función lo toma de su propia lista y regresa la dirección de Mercado Pago.
  const B = $('paga'), limpio = o => Object.fromEntries(Object.keys(o).map(k => [k, (e.compra[k] || '').trim()]));
  B.disabled = true; B.textContent = 'ABRIENDO MERCADO PAGO'; $('x-paga').textContent = '';
  try {
    const r = await fetch(PAGO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ renglones: e.canasta.map(x => ({ n: x.n, ids: idsDe(x), rutina: x.g || '' })), total: suma(piezas()) + envio(piezas()).costo, contacto: { ...limpio(DATOS), tel: cel(e.compra.tel) }, direccion: limpio(DOMI) }), signal: AbortSignal.timeout(20000) });
    const { url } = r.ok ? await r.json() : {}; if (!/^https:\/\/www\.mercadopago\.com(\.mx)?\//.test(url || '')) throw 0;
    location.href = url;
  } catch { if (!$('paga')) return; B.disabled = false; B.textContent = 'PAGAR CON MERCADO PAGO'; $('x-paga').textContent = 'No pudimos abrir el pago y no se cobró nada. Intenta de nuevo, o aparta por WhatsApp y recoge en la clínica.'; }
}
// Regreso de Mercado Pago. La dirección no comprueba el pago (cualquiera puede escribirla): lo confirma la clínica con el aviso que recibe la función.
const FINES = {
  aprobado: ['Gracias por tu compra', 'Mercado Pago nos avisa de tu pago y te escribimos por WhatsApp para confirmar tu pedido.'],
  pendiente: ['Tu pago está en proceso', 'Si elegiste pagar en efectivo o por transferencia, completa el pago con las indicaciones de Mercado Pago. Preparamos tu pedido cuando se acredite.'],
  rechazado: ['No se completó el pago', 'Tu pedido no se hizo. Tus productos siguen en tu canasta: puedes intentar con otra forma de pago, o apartar por WhatsApp y recoger en la clínica.']
};
function pintaRegreso(D) {
  const [t, p] = FINES[e.fin], mal = e.fin === 'rechazado';
  D.innerHTML = `<h2 tabindex="-1">${t}</h2>${PRUEBA ? '<p class="ej">Ejemplo de la vista previa. No hubo ningún pago.</p>' : ''}<p>${p}</p>${mal ? '<button type="button" class="pri" data-c="lista">VER MI CANASTA</button>' : `<button type="button" class="pri" data-c="guia2">VER CÓMO SE USAN MIS PRODUCTOS</button>`}<a class="lig" href="https://wa.me/${WA}" target="_blank" rel="noopener">Tengo una duda</a>${PRUEBA ? '<button type="button" class="lig" data-c="sinpago">Regresar</button>' : ''}`;
}
function regreso(f) { e.fin = f; e.guia = unicos(); if (f === 'aprobado' && !PRUEBA) { e.canasta = []; guarda(); } e.caja = 'regreso'; pintaCan(); $('caja').open || $('caja').showModal(); $('caja').scrollTop = 0; document.querySelector('#dentro h2').focus({ preventScroll: true }); }
function cambia() { if (e.canasta.length) e.previa = null; guarda(); pintaCan(); if (e.listo) { pintaRut(); if (e.vista === 'catalogo') pintaCat(); } }
function abre() { e.caja = 'lista'; pintaCan(); $('caja').open || $('caja').showModal(); $('caja').scrollTop = 0; }
$('cuenta').onclick = $('mini').onclick = abre;
$('cierra').onclick = () => $('caja').close();
$('caja').onclick = v => { if (v.target === $('caja')) $('caja').close(); };
$('dentro').onclick = v => {
  const x = v.target.closest('[data-x]'), c = v.target.closest('[data-c]')?.dataset.c, m = v.target.closest('[data-n]'), ve = v.target.closest('[data-ver]'), f = v.target.closest('[data-fin]');
  if (f) { regreso(f.dataset.fin); return; }
  if (m) { const y = e.canasta.find(z => z.k === +m.dataset.k); y.n = tope(y.n + +m.dataset.n); cambia(); const q = s => document.querySelector(`#dentro [data-k="${y.k}"][data-n="${s}"]`); (q(m.dataset.n).disabled ? q(-m.dataset.n) : q(m.dataset.n)).focus({ preventScroll: true }); return; }
  if (ve) { const k = +ve.dataset.ver; e.ver.set(k, !seVe(e.canasta.find(z => z.k === k))); pintaCan(); document.querySelector(`#dentro [data-ver="${k}"]`).focus({ preventScroll: true }); return; }
  if (x) {
    const i = $$('#dentro [data-x]').indexOf(x), y = e.canasta.find(z => z.k === +x.dataset.x);
    if (x.dataset.id) y.ids = y.ids.filter(id => id !== x.dataset.id);
    if (!x.dataset.id || !y.ids.length) e.canasta = e.canasta.filter(z => z !== y);
    cambia(); ($$('#dentro [data-x]')[i] || $$('#dentro [data-x]').pop() || document.querySelector('#dentro .pri')).focus({ preventScroll: true }); return;
  }
  // al apartar se abre WhatsApp en otra pestaña y aquí queda la guía
  if (v.target.closest('.pie a[href*="wa.me/5"]') && e.caja === 'lista') { const l = unicos(); setTimeout(() => abreGuia(l, 'aparta'), 300); return; }
  if (clicGuia(v)) return;
  if (!c) return;
  if (c === 'cierra') { $('caja').close(); return; }
  if (c === 'guia') { abreGuia(unicos()); return; }
  if (c === 'guia2') { abreGuia(e.guia, 'compra'); return; }
  // vaciar se puede deshacer mientras no agregue otra cosa
  if (c === 'vacia') { const p = e.canasta; e.canasta = []; e.previa = p; cambia(); $('caja').scrollTop = 0; document.querySelector('#dentro h2').focus({ preventScroll: true }); return; }
  if (c === 'recupera') { e.canasta = e.previa; cambia(); document.querySelector('#dentro h2').focus({ preventScroll: true }); return; }
  if (c === 'cierra') { $('caja').close(); return; }
  if (c === 'catalogo') { $('caja').close(); if (e.listo) vista('catalogo'); else { e.listo = true; e.vista = 'catalogo'; pinta(); } return; }
  // sin forma de cobrar en la web publicada, se avisa antes de pedir datos
  e.caja = c === 'compra' && !PAGO && !PRUEBA ? 'sinpago' : c; pintaCan();
  $('caja').scrollTop = 0; document.querySelector('#dentro h2').focus({ preventScroll: true });
};
// se guarda en memoria mientras escribe; el error se quita al corregirlo
$('dentro').addEventListener('input', v => { if (!v.target.id.startsWith('c-')) return; const k = v.target.id.slice(2); e.compra[k] = v.target.type === 'checkbox' ? v.target.checked : v.target.value; if (v.target.hasAttribute('aria-invalid')) DATOS[k] || DOMI[k] ? revisa(k) : marca(k, ''); });
$('dentro').addEventListener('focusout', v => { const k = v.target.id?.slice(2); if (v.target.id?.startsWith('c-') && (DATOS[k] || DOMI[k]) && e.compra[k]) revisa(k); });
$('dentro').addEventListener('submit', v => { if (v.target.id === 'fcom') { v.preventDefault(); paga(); } });
// ---------- guía de uso ----------
// El modo de uso se entrega a cambio del correo. Lo de seguridad queda siempre a la vista, y el pedido nunca espera al correo.
// Se abre si ya lo dejó en este navegador (solo se guarda que sí, no el correo), si llegó con el enlace de su guía, o si el envío falló.
let abierta = false; try { abierta = localStorage.getItem('guia1') === '1'; } catch {}
const verGuia = () => abierta || !conCorreo() || e.de === 'liga' || e.de === 'compra';
const conCorreo = () => !!ENVIO || PRUEBA, ligaGuia = l => `${LIGA}#guia=${l.join(',')}`;
function abreGuia(l, de = '') { e.guia = l; e.de = de; e.envio = ''; e.caja = 'guia'; pintaCan(); $('caja').open || $('caja').showModal(); $('caja').scrollTop = 0; document.querySelector('#dentro h2').focus({ preventScroll: true }); }
const seguridad = g => { const c = g.ps.filter(x => x.cuida); return `<section class="gp seg"><h3>Antes de usarlos</h3>${g.avisos.length ? `<div class="gav">${g.avisos.map(x => `<p>${x}</p>`).join('')}</div>` : ''}<ul class="gc">${c.map(x => `<li><strong>${x.p.nombre}.</strong> ${x.cuida}</li>`).join('')}${CUIDADOS.map(x => `<li>${x}</li>`).join('')}</ul></section><p class="nota">${NOTA_GUIA}</p>`; };
const htmlGuia = g => (g.avisos.length ? `<div class="gav">${g.avisos.map(x => `<p>${x}</p>`).join('')}</div>` : '') + g.partes.map(([n, xs, pasos]) => `<section class="gp"><h3>${n}</h3><${pasos ? 'ol' : 'ul'}>${xs.map((x, i) => `<li>${imagen(x.p).replace(' loading="lazy"', '')}<span><small>${pasos ? `Paso ${i + 1}. ` : ''}${x.p.marca}</small><strong>${x.p.nombre}</strong>${x.frec ? `<em>${x.frec}</em>` : ''}${x.uso ? `<span>${x.uso}</span>` : ''}${x.cuida ? `<small>${x.cuida}</small>` : ''}</span></li>`).join('')}</${pasos ? 'ol' : 'ul'}></section>`).join('')
  + `<section class="gp"><h3>Antes de empezar</h3><ul class="gc">${CUIDADOS.map(x => `<li>${x}</li>`).join('')}</ul></section><p class="nota">${NOTA_GUIA}</p>`;
function pintaGuia(D) {
  const g = armaGuia(e.guia), sin = e.guia.length - g.ps.length, hay = e.canasta.length;
  const abre = { aparta: 'Tu pedido se abrió en WhatsApp: envía ese mensaje para apartarlo. Mientras te confirmamos, aquí está cómo se usan tus productos.', compra: 'Así se usan los productos que elegiste, en el orden en que van.', liga: 'Así se usan tus productos, en el orden en que van.' }[e.de] || 'Así se usan los productos de tu canasta, en el orden en que van.';
  if (!g.ps.length) { D.innerHTML = `<h2 tabindex="-1">Tu guía</h2><p>No encontramos esos productos. Escríbenos y te ayudamos.</p><a class="pri" href="https://wa.me/${WA}" target="_blank" rel="noopener">ESCRIBIR POR WHATSAPP</a>`; return; }
  const doctora = freno() && e.de !== 'liga' ? '<div class="gav"><p><strong>Confirma primero con la doctora.</strong> Nos dijiste que estás en embarazo, lactancia o tratamiento médico.</p></div>' : '';
  if (!verGuia()) {
    D.innerHTML = `<h2 tabindex="-1">Cómo usar tus productos</h2><p>${e.de === 'aparta' ? 'Tu pedido se abrió en WhatsApp: envía ese mensaje para apartarlo. ' : ''}Déjanos tu correo y te mandamos tu guía: el orden, qué va de mañana y de noche, y cada cuánto usar cada producto.</p>${doctora}
      <form id="fcor" class="fcor" novalidate>${formCorreo()}</form>${seguridad(g)}<button type="button" class="lig" data-c="${hay ? 'lista' : 'cierra'}">${hay ? 'Ahora no, regresar a mi canasta' : 'Ahora no'}</button>`; return;
  }
  D.innerHTML = `<h2 tabindex="-1">Tu guía de uso</h2><p>${abre}</p>
    ${doctora}
    ${conCorreo() ? `<form id="fcor" class="fcor" novalidate>${formCorreo()}</form>` : ''}
    <div id="hoja">${htmlGuia(g)}${sin ? '<p class="nota">Falta un producto que la doctora te explica en persona.</p>' : ''}</div>
    <div class="pie"><a class="sec" id="gwa" href="https://wa.me/?text=${encodeURIComponent(textoGuia(e.guia, PRUEBA ? '' : ligaGuia(e.guia)))}" target="_blank" rel="noopener">COMPARTIR ESTA GUÍA</a><div class="gb"><button type="button" class="lig" data-g="pdf">Guardar en PDF</button><button type="button" class="lig" data-g="copia">Copiar enlace</button>${hay && e.de !== 'liga' ? '<button type="button" class="lig" data-c="lista">Regresar</button>' : ''}</div><p class="nota" id="gst" role="status"></p></div>`;
}
function formCorreo() {
  if (e.envio === 'ok') return '<h3 tabindex="-1" id="fok">Tu guía va en camino</h3><p>Si no la ves en unos minutos, revisa tu carpeta de correo no deseado.</p>';
  if (e.envio === 'prueba') return '<h3 tabindex="-1" id="fok">Vista previa: no se envió nada</h3><p>Falta conectar el servicio de envío. Así llegaría el correo:</p><div id="fver" tabindex="0" role="region" aria-label="Vista previa del correo"></div><button type="button" class="lig" data-g="otro">Regresar al formulario</button>';
  if (e.envio === 'falla') return '<h3 tabindex="-1" id="fok">No pudimos enviarla a tu correo</h3><p>Aquí la tienes completa. Guárdala en PDF o copia el enlace para volver a verla.</p><button type="button" class="lig" data-g="otro">Intentar de nuevo</button>';
  return `<h3>Recíbela en tu correo</h3><label for="cor">Tu correo</label><input id="cor" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="254" required aria-describedby="fer fpr"><p id="fer" class="fer" role="alert"></p>
    <label class="fch"><input type="checkbox" id="leido" required><span>Ya leí el <button type="button" class="lig" data-l="priv">aviso de privacidad</button></span></label>
    <label class="fch"><input type="checkbox" id="prom"><span>También quiero recibir novedades y promociones (opcional)</span></label><input class="tr" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="pri" id="fen" disabled>ENVIAR MI GUÍA</button><p class="nota" id="fpr">Marca que ya leíste el aviso de privacidad para enviar tu guía.</p>`;
}
// sin la casilla del aviso de privacidad no se puede enviar
$('dentro').addEventListener('change', v => { if (v.target.id === 'leido') $('fen').disabled = !v.target.checked; });
$('dentro').addEventListener('submit', async v => {
  if (v.target.id !== 'fcor') return; v.preventDefault();
  const c = $('cor'), correo = c.value.trim(), mal = t => { $('fer').textContent = t; };
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/.test(correo)) { c.setAttribute('aria-invalid', 'true'); mal('Revisa tu correo. Debe verse como nombre@correo.com.'); c.focus(); return; }
  c.removeAttribute('aria-invalid'); mal('');
  if (!$('leido').checked) { mal('Marca que ya leíste el aviso de privacidad.'); $('leido').focus(); return; }
  const cambiaA = s => { e.envio = s; abierta = true; if (s === 'ok') try { localStorage.setItem('guia1', '1'); } catch {} pintaCan(); $('caja').scrollTop = 0; $('fok').focus({ preventScroll: true }); };
  if (!ENVIO) { if (!PRUEBA) return; cambiaA('prueba'); const b = new URL('skincare/img/f/', location.href).href; const h = new DOMParser().parseFromString(correoGuia(e.guia, b), 'text/html').body; h.querySelectorAll('a').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; }); $('fver').attachShadow({ mode: 'open' }).append(...h.childNodes); return; }
  const b = $('fen'), l = e.guia; b.disabled = true; b.textContent = 'ENVIANDO';
  try {
    const r = await fetch(ENVIO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ correo, ids: l, promos: $('prom').checked, web: v.target.elements.web.value }), signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw r.status; if (e.guia === l && $('fcor')) cambiaA('ok'); else { abierta = true; try { localStorage.setItem('guia1', '1'); } catch {} }
  } catch { if (e.guia === l && $('fen')) cambiaA('falla'); // ya dejó su correo: la ve en pantalla aunque el envío falle o se llene el día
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
document.addEventListener('click', v => { const b = v.target.closest('[data-l]'); if (!b) return; for (const [i, k] of [['priv', 'priv'], ['respo', 'resp'], ['term', 'term']]) if ($(i)) $(i).hidden = b.dataset.l !== k; $('legal').showModal(); $('legal').scrollTop = 0; });
$('cl').onclick = () => $('legal').close();
$('legal').onclick = v => { if (v.target === $('legal')) $('legal').close(); };
$('borra').onclick = () => { try { localStorage.removeItem('rutina2'); localStorage.removeItem('rutina1'); localStorage.removeItem('guia1'); } catch {} location.reload(); };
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

function vista(v) { if (v === 'rutina' && !contesto()) { e.vista = v; $('otra').click(); return; } e.vista = v; pinta(); if (innerWidth < 900) scrollTo(0, 0); $('panel').scrollTop = 0; }
$('vistas').onclick = v => { const b = v.target.closest('button'); if (b) { vista(b.dataset.v); b.focus({ preventScroll: true }); } };
function pinta() {
  const c = e.listo && e.vista === 'catalogo'; document.body.className = `${!e.listo ? 'preg' : c ? 'cat' : 'rut'} ${e.modo}`;
  $('quiz').hidden = e.listo; $('vistas').hidden = !e.listo; $('rutina').hidden = !e.listo || c; $('catalogo').hidden = !c;
  $$('#vistas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === e.vista));
  if (!e.listo) pintaQuiz(); else if (c) pintaCat(); else pintaRut();
  lugar();
}

// la canasta siempre a la vista: en celular va en el encabezado; en computadora, sobre la cara o flotando en el catálogo
function lugar() {
  const m = $('mini'), en = movil.matches ? document.querySelector('header') : document.body.classList.contains('cat') ? document.body : $('escena');
  if (m.parentNode !== en) en === document.body ? $('panel').before(m) : en.append(m);
}
movil.addEventListener('change', pinta);
const cv = $('cv'), pos = v => { const r = cv.getBoundingClientRect(); return [(v.clientX - r.left) / r.width, (v.clientY - r.top) / r.height]; };
const mueve = v => { if (!cara) return; const [x, y] = pos(v), l = e.modo === 'lupa'; if (l) cara.lente(x, y); cara.mira(...(l ? [.5 + (x - .5) * .3, .5 + (y - .5) * .3] : [x, y])); };
$('escena').addEventListener('pointermove', mueve); cv.addEventListener('pointerdown', mueve);
$('foto').src = `skincare/img/${e.r.quien}/base.jpg`; modo('escaneo'); pinta(); pintaCan();
// rutina#guia=id,id abre la guía de esos productos sin tocar la canasta (la clínica lo manda a quien compra en persona)
const porLiga = () => { const f = location.hash.match(/^#pago-(aprobado|pendiente|rechazado)$/); if (f && (PAGO || PRUEBA)) regreso(f[1]); const m = location.hash.match(/^#guia=([a-z0-9,-]+)$/); if (m) abreGuia(m[1].split(',').slice(0, 40), 'liga'); };
addEventListener('hashchange', porLiga); porLiga();
const inicial = e.r.quien;
Cara(cv, inicial).then(c => {
  cara = c; window.cara = c; cv.classList.add('on');
  c.cuadro(proy => { if ($('puntos').hidden) return; const W = cv.clientWidth, H = cv.clientHeight; $$('#puntos button').forEach((b, i) => { const [x, y] = proy(...ZONAS[i][1][e.r.quien]); b.style.transform = `translate(${x * W}px,${y * H}px)`; }); });
  if (e.r.quien !== inicial) persona(e.r.quien); else pintaCara();
}).catch(() => { $('gd').textContent = 'Tu navegador no puede mostrar la cara en 3D. La rutina sí funciona.'; });
}
