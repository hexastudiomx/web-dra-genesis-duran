// Guía de uso: cuándo y cómo se usa cada producto. La usan la página y el correo (correo/envio.js).
// Fuente: fichas del 29 dic 2026 (páginas de las marcas). Pendiente de validar con la doctora.
// id: [momento, orden, frecuencia, cómo se usa, cuidados]
//   momento: d = mañana, n = noche, dn = ambas, z = solo en la zona, l = labios, c = cuerpo, k = cabello, s = suplemento
//   La cantidad aparece solo cuando la marca la publica.
const E_ = 'Sigue el modo de uso del empaque.', SOL = 'Usa protector solar de día.', EMB = 'No usar en embarazo o lactancia.';
const C2 = 'Reaplica cada 2 horas si estás al sol.', M30 = 'Aplícalo 30 minutos antes de salir al sol. ' + C2, M15 = 'Aplícalo 15 minutos antes de salir al sol. ' + C2;
const SUP = 'Consúltalo antes con la doctora.';
const GUIA = {
  'cantabria-biretix-cleanser': ['dn', 10, '', 'Masajea de 1 a 2 minutos y enjuaga.', 'Contiene propóleo.'],
  'svr-sensifine-balsamo': ['dn', 8, '', 'Aplícalo sobre la piel seca, agrega agua y enjuaga.', ''],
  'svr-sebiaclear-gel': ['dn', 10, '', 'Haz espuma, masajea y enjuaga.', 'Contiene ácido salicílico y fragancia.'],
  'filorga-mousse': ['dn', 9, '', 'Aplícala sobre la piel húmeda y enjuaga bien.', 'Contiene fragancia.'],
  'segle-espuma': ['dn', 10, '', 'Aplícala sobre la piel húmeda y enjuaga.', 'Contiene fragancia.'],
  'gencell-elixir-fresh': ['dn', 10, '', E_, 'Contiene colágeno marino. Pregunta antes si eres alérgico al pescado.'],
  'lrp-effaclar-serum': ['n', 20, 'La primera semana, una noche sí y una no. Después, diario.', 'Aplícalo en el rostro, lejos de los ojos.', SOL],
  'svr-sebiaclear-serum': ['n', 20, '', 'Aplícalo después de limpiar.', SOL],
  'darrow-actine-vitamina-c': ['d', 20, '', 'Aplícalo después de limpiar y termina con protector solar.', ''],
  'martiderm-acniover-nocturno': ['n', 21, '', 'Aplícalo después de limpiar.', SOL],
  'martiderm-acniover-serum': ['dn', 20, '', 'Aplícalo después de limpiar.', ''],
  'segle-glicolmix': ['n', 22, '1 o 2 noches por semana. En piel seca, cada 7 a 10 días.', 'Aplícalo después de limpiar.', 'No lo uses en piel irritada, con heridas o con brote de rosácea. ' + SOL],
  'segle-clear-skin-r': ['n', 23, 'Empieza con 2 noches por semana.', 'Aplícalo después de limpiar, lejos de los ojos.', 'Contiene retinol. ' + EMB + ' ' + SOL],
  'segle-pure-retinol': ['n', 23, '2 noches por semana las primeras dos semanas. Después, sube poco a poco.', 'Aplícalo después de limpiar, lejos de los ojos.', 'Contiene retinol. ' + EMB + ' ' + SOL],
  'anubismed-retinol-1': ['n', 23, 'La frecuencia te la indica la doctora.', 'Se usa solo de noche.', 'Contiene retinol al 1%. Platícalo con la doctora antes de empezar. ' + EMB + ' ' + SOL],
  'segle-collagen-nad-serum': ['dn', 20, '', 'Aplícalo después de limpiar.', 'Contiene derivado de huevo y fragancia.'],
  'filorga-ncef-ritual': ['dn', 24, '', 'Primero el concentrado NCEF-Shot y después la crema NCEF-Reverse.', ''],
  'hd-acnipure-gel-focal': ['z', 25, 'Mañana y noche.', 'Aplícalo solo en la imperfección.', 'Contiene alcohol y fragancia.'],
  'svr-sebiaclear-cicapeel': ['z', 25, '2 o más veces al día.', 'Aplícalo solo en la imperfección, lejos de los ojos.', 'Contiene ácido salicílico.'],
  'apivita-bee-radiant-ojos': ['dn', 30, '', 'Aplícalo alrededor de los ojos con toques suaves.', 'Contiene propóleo y karité.'],
  'avene-hyaluron-b3-ojos': ['dn', 30, '', 'Aplícalo alrededor de los ojos con toques suaves.', ''],
  'hd-epilift-ojos': ['dn', 30, '', 'Usa la cantidad de un grano de arroz y espera 2 minutos sin gesticular.', 'Contiene fragancia.'],
  'martiderm-eye-correct': ['dn', 30, '', 'Son dos tubos: uno para el día y otro para la noche.', ''],
  'segle-flash-serum': ['dn', 18, '', 'Aplícalo en ojos y labios antes del sérum.', 'Contiene karité y fragancia.'],
  'lrp-effaclar-duo-m': ['dn', 40, '', 'Aplícalo en el rostro, lejos de los ojos.', ''],
  'hd-magic-color-day-oil-free': ['d', 40, '', 'Aplícala solo de día.', 'Contiene fragancia y filtros solares.'],
  'svr-hydraliane-legere': ['dn', 40, '', 'Aplícala en el rostro después de los pasos anteriores.', 'Contiene almendra y fragancia.'],
  'svr-sensifine-aqua-gel': ['dn', 40, '', 'Aplícalo en el rostro después de los pasos anteriores.', ''],
  'glutanex-snow-white': ['d', 40, '', 'Aplícala en el rostro después de los pasos anteriores.', 'Suspéndela si te irrita.'],
  'segle-collagen-nad-crema': ['dn', 40, '', 'Aplícala en el rostro después de los pasos anteriores.', 'Contiene derivado de huevo, karité y fragancia.'],
  'svr-sun-secure-aqua-fluide': ['d', 50, '', 'Agítalo. ' + M30, 'Contiene fragancia.'],
  'svr-sun-secure-photo-age': ['d', 50, '', M30, ''],
  'tizo-3': ['d', 50, '', M15, 'No lo uses en piel lesionada.'],
  'colorescience-face-shield-glow': ['d', 50, '', 'Agítalo. ' + M15, 'En embarazo, consulta antes.'],
  'colorescience-face-shield-flex': ['d', 50, '', M15, 'En embarazo, consulta antes.'],
  'svr-clairial-cc-medium': ['d', 50, '', 'Aplícala cada mañana. ' + C2, ''],
  'segle-vitamin-d-urban': ['d', 50, '', 'Usa dos líneas de producto del largo de tus dedos. ' + M30, 'Contiene alcohol y fragancia.'],
  'envera-despigmentante-medium': ['d', 50, '', E_ + ' ' + C2, 'Contiene fragancia.'],
  'envera-pieles-grasas-light': ['d', 50, '', 'Aplícalo 30 minutos antes de salir al sol y reaplica cada 3 horas.', 'Contiene ácido salicílico.'],
  'avene-fluido-despigmentante-medio': ['d', 50, '', 'Usa dos líneas de producto del largo de tus dedos. ' + C2, ''],
  'darrow-actine-colors-2': ['d', 50, '', C2, 'Contiene soya y alcohol.'],
  'darrow-actine-one-colors-1': ['d', 50, '', C2, ''],
  'envera-barra-contorneador': ['d', 55, 'Cada 2 horas.', 'Aplícala encima de tu protector solar.', ''],
  'colorescience-sheer-matte': ['d', 56, 'Cada 2 horas, para retocar.', 'Pasa la brocha varias veces durante 60 segundos.', 'En embarazo, consulta antes.'],
  'filorga-time-flash': ['d', 57, '', 'Aplícala después de tu rutina y antes del maquillaje.', ''],
  'gencell-elixir-primer': ['e', 90, '', E_, ''],
  'sensilis-pure-age-perfection': ['d', 60, '', 'Extiéndela del centro del rostro hacia afuera.', ''],
  'sensilis-upgrade-makeup': ['d', 60, '', 'Extiéndela en el rostro y sella con polvo.', 'Contiene soya.'],
  'segle-blush-coral-crush': ['d', 62, '', 'Aplícalo en mejillas, labios o párpados, encima de tu protector.', ''],
  'segle-blush-bare-nude': ['d', 62, '', 'Aplícalo en mejillas, labios o párpados, encima de tu protector.', ''],
  'colorescience-color-balm': ['d', 62, 'Reaplica cada 2 horas.', 'Aplícalo en mejillas, ojos o labios.', 'En embarazo, consulta antes.'],
  'martiderm-lip-supreme': ['l', 70, 'Mañana y noche.', 'Aplícalo en labios y contorno.', ''],
  'segle-repair-toffee-kiss': ['l', 70, 'Las veces que lo necesites.', 'Aplícalo en los labios.', 'Contiene lanolina y karité.'],
  'segle-repair-centella-peach': ['l', 70, 'De noche o antes del maquillaje.', 'Aplícalo en los labios.', 'Contiene lanolina, karité y cítricos.'],
  'segle-sun-lip-berry-sorbet': ['l', 71, 'Las veces que lo necesites.', 'Aplícalo en los labios.', 'Contiene karité.'],
  'segle-sun-lip-cookie-glaze': ['l', 71, 'Las veces que lo necesites.', 'Aplícalo en los labios.', 'Contiene sésamo y karité.'],
  'colorescience-lip-shine': ['l', 71, 'Reaplica durante el día.', 'Aplícalo en los labios.', ''],
  'cantabria-heliocare-body-glow': ['c', 80, 'Reaplica cada 2 horas.', 'Agítalo y aplícalo en el cuerpo.', 'Puede manchar trajes de baño.'],
  'ducray-melascreen-manos': ['c', 80, 'Reaplica seguido.', 'Aplícala en las manos.', ''],
  'svr-sun-secure-mousse': ['c', 81, '', 'Exfolia tu piel 24 horas antes. Extiéndela y lávate las manos.', 'No protege del sol.'],
  'svr-xerial-30-pies': ['c', 81, 'Mañana o noche.', 'Aplícala en los pies.', 'Si tienes diabetes, consulta antes con la doctora.'],
  'segle-sun-body': ['c', 80, '', 'Aplícala en el cuerpo 30 minutos antes de salir al sol. ' + C2, 'Contiene fragancia.'],
  'svr-spirial-extreme': ['c', 82, '3 días seguidos. Después, 2 o 3 veces por semana.', 'Aplícalo en la zona con sudor.', 'En adolescentes, consulta antes.'],
  'svr-spirial-roll-on': ['c', 82, 'Diario.', 'Aplícalo en las axilas.', ''],
  'svr-spirial-spray': ['c', 82, 'Diario.', 'Aplícalo en axilas, manos o pies.', ''],
  'svr-cicavit-sos': ['c', 83, '', 'Rocía a 15 cm de la piel, sin masajear.', ''],
  'svr-sun-secure-lait-crepitant': ['c', 80, '', 'Aplícala en el cuerpo 30 minutos antes de salir al sol. ' + C2, 'Contiene fragancia.'],
  'avene-spray-50': ['c', 80, 'Reaplica seguido.', 'Aplícalo en rostro y cuerpo.', 'Contiene fragancia.'],
  'acm-novophane-energizante': ['k', 85, 'Diario.', 'Déjalo actuar unos minutos y enjuaga.', ''],
  'lazartigue-shampoo-solido': ['k', 85, '', 'Haz espuma en tus manos. Seca la barra después de usarla.', ''],
  'tricovit-shampoo-anticaida': ['k', 85, '', E_, ''],
  'lazartigue-boost-gummies': ['s', 95, '2 gomitas al día, mínimo 3 meses.', '', SUP],
  'svr-topialyse-probiocure': ['s', 95, '1 cápsula al día.', 'Tómala antes de comer.', SUP],
  'segle-firming-peptides-pro': ['s', 95, '2 cápsulas al día, mínimo 3 meses.', '', SUP + ' ' + EMB + ' Contiene huevo. Puede interferir con medicamentos para la tiroides.'],
  'segle-clear-skin-pro': ['s', 95, '2 cápsulas al día, mínimo 3 meses.', '', SUP + ' Solo adultos. ' + EMB + ' No la combines con otro suplemento de cúrcuma.']
};
// retinol o ácidos: no se juntan la misma noche
const FUERTES = ['anubismed-retinol-1', 'segle-clear-skin-r', 'segle-pure-retinol', 'segle-glicolmix', 'lrp-effaclar-serum', 'martiderm-acniover-nocturno', 'svr-sebiaclear-serum'];
const PARTES = [['Mañana', 'd'], ['Noche', 'n'], ['Solo en la zona', 'z'], ['Labios', 'l'], ['Cuerpo', 'c'], ['Cabello', 'k'], ['Suplementos', 's'], ['Consulta el empaque', 'e']];
const CUIDADOS = ['Prueba cada producto primero en una zona pequeña de la piel.', 'Si te irrita, deja de usarlo y escríbenos.', 'En embarazo, lactancia o tratamiento médico, consulta a la doctora antes de empezar.'];
const NOTA_GUIA = 'Guía general según las indicaciones de cada marca. No sustituye una consulta. Si el empaque dice algo distinto, sigue el empaque.';
const lista_ = l => new Intl.ListFormat('es').format(l);

function armaGuia(ids) {
  const ps = [...new Set(ids)].filter(id => PROD[id] && !PROD[id].alto && GUIA[id]).map(id => { const [m, orden, frec, uso, cuida] = GUIA[id]; return { p: PROD[id], m, orden, frec, uso, cuida }; }).sort((a, b) => a.orden - b.orden);
  const partes = PARTES.map(([n, k]) => [n, ps.filter(x => k === 'd' || k === 'n' ? x.m === 'd' && k === 'd' || x.m === 'n' && k === 'n' || x.m === 'dn' : x.m === k), k === 'd' || k === 'n']).filter(x => x[1].length);
  const avisos = [], nom = l => lista_(l.map(x => x.p.nombre));
  const f = ps.filter(x => FUERTES.includes(x.p.id)); if (f.length > 1) avisos.push(`No uses la misma noche ${nom(f)}. Pregúntale a la doctora cómo alternarlos.`);
  for (const [a, b, que] of [[8, 10, 'limpiador'], [40, 40, 'hidratante'], [50, 50, 'protector solar']]) { const r = ps.filter(x => x.orden >= a && x.orden <= b); if (r.length > 1) avisos.push(`Llevas más de un ${que}: ${nom(r)}. Usa solo uno a la vez.`); }
  if (f.length && !ps.some(x => x.orden === 50)) avisos.push('Tu guía incluye productos que piden protector solar de día y no llevas uno de rostro.');
  return { ps, partes, avisos };
}
function textoGuia(ids, liga) {
  const { partes, avisos } = armaGuia(ids), L = ['Guía de skincare, Dra. Génesis Durán'];
  for (const [n, xs, pasos] of partes) L.push('', n.toUpperCase(), ...xs.map((x, i) => `${pasos ? i + 1 + '.' : '•'} ${x.p.nombre} (${x.p.marca}). ${[x.frec, x.uso, x.cuida].filter(Boolean).join(' ')}`));
  if (avisos.length) L.push('', 'IMPORTANTE', ...avisos.map(x => '• ' + x));
  L.push('', 'CUIDADOS', ...CUIDADOS.map(x => '• ' + x), '', NOTA_GUIA); if (liga) L.push('', 'Ver con fotos: ' + liga);
  return L.join('\n');
}
// Correo en tablas y estilos en línea, para que se vea bien en Gmail, Outlook y Apple Mail. fotos = dirección de las imágenes.
function correoGuia(ids, fotos, liga) {
  const { partes, avisos } = armaGuia(ids), F = 'font-family:Montserrat,Segoe UI,Arial,sans-serif;color:#5A2F3D;', S = 'font-size:15px;line-height:1.5;';
  const fila = (x, i, pasos) => `<tr><td width="84" valign="top" style="padding:14px 0;border-bottom:1px solid #EBC5CE"><img src="${fotos}${x.p.id}.jpg" width="72" height="72" alt="" style="display:block;border:0;border-radius:36px 36px 2px 2px"></td><td valign="top" style="${F}${S}padding:14px 0;border-bottom:1px solid #EBC5CE"><span style="color:#70525C;font-size:14px">${pasos ? `Paso ${i + 1}. ` : ''}${x.p.marca}</span><br><b style="font-size:16px;font-weight:600">${x.p.nombre}</b>${x.frec ? `<br><span style="color:#96405A;font-weight:600">${x.frec}</span>` : ''}${x.uso ? `<br>${x.uso}` : ''}${x.cuida ? `<br><span style="color:#70525C">${x.cuida}</span>` : ''}</td></tr>`;
  return `<!DOCTYPE html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Tu guía de skincare</title></head><body style="margin:0;background:#F7E6EA"><div style="display:none;max-height:0;overflow:hidden">Tus productos en orden, de mañana y de noche.</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7E6EA"><tr><td align="center" style="padding:20px 10px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFDF9">
<tr><td style="${F}padding:26px 24px 0;font-size:15px;letter-spacing:.06em">DRA. GÉNESIS DURÁN</td></tr>
<tr><td style="${F}padding:22px 24px 6px"><h1 style="margin:0;font-size:28px;line-height:1.2;font-weight:400">Tu guía de skincare</h1><p style="${S}margin:10px 0 0;font-size:16px">Así se usan los productos que elegiste, en el orden en que van.</p></td></tr>
${avisos.length ? `<tr><td style="padding:14px 24px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="${F}${S}background:#F7E6EA;padding:14px 16px">${avisos.join('<br><br>')}</td></tr></table></td></tr>` : ''}
${partes.map(([n, xs, pasos]) => `<tr><td style="padding:26px 24px 0"><h2 style="${F}margin:0;font-size:21px;font-weight:400">${n}</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${xs.map((x, i) => fila(x, i, pasos)).join('')}</table></td></tr>`).join('')}
<tr><td style="${F}${S}padding:26px 24px 0"><h2 style="margin:0 0 8px;font-size:21px;font-weight:400">Antes de empezar</h2>${CUIDADOS.map(x => `<p style="margin:0 0 6px">${x}</p>`).join('')}</td></tr>
<tr><td style="padding:22px 24px 6px"><a href="https://wa.me/523321820616" style="display:block;background:#96405A;color:#ffffff;text-decoration:none;text-align:center;padding:17px 12px;font:600 15px Montserrat,Segoe UI,Arial,sans-serif;letter-spacing:.06em;border-radius:2px">TENGO UNA DUDA</a></td></tr>
${liga ? `<tr><td align="center" style="${F}${S}padding:8px 24px 0"><a href="${liga}" style="color:#96405A">Ver la guía en la web</a></td></tr>` : ''}
<tr><td style="${F}padding:22px 24px 28px;font-size:14px;line-height:1.5;color:#70525C">${NOTA_GUIA}<br><br>Recibes este correo porque pediste tu guía en dragenesisduran.com. Si no fuiste tú, ignóralo. <a href="https://dragenesisduran.com/#aviso-de-privacidad" style="color:#96405A">Aviso de privacidad</a><br><br>Médico cirujano. Cédula profesional 11897642. COFEPRIS 2514102002A00843.<br>Ciudad del Sol, Zapopan, Jalisco.</td></tr>
</table></td></tr></table></body></html>`;
}
