// Los 76 productos del inventario de la clínica (29 dic 2026). Los precios de venta van en precios.js.
// alergenos: grupos encontrados en la lista de ingredientes publicada (consultada el 29 dic 2026).
//   null = no encontramos la lista completa: si la persona marca una alergia, el producto no entra en su rutina.
// Antes de vender hay que confirmar cada lista contra el empaque.
const ALERGIAS = {
  F: 'Fragancias', S: 'Aspirina o salicilatos', C: 'Conservadores', U: 'Filtros solares', N: 'Almendra, argán o karité',
  B: 'Cera de abeja o propóleo', K: 'Betaína de coco', J: 'Soya', V: 'Niacinamida'
};
const PASOS = { limpia: 'Limpia', trata: 'Trata', dia: 'Trata de día', noche: 'Trata de noche', zona: 'Solo en la zona', ojos: 'Cuida la mirada', hidrata: 'Hidrata', calma: 'Calma', labios: 'Cuida tus labios', protege: 'Protege', labial: 'Protege tus labios', manos: 'Cuida tus manos', cuerpo: 'Protege tu cuerpo' };
const T = { g: 'Grasa', m: 'Mixta', s: 'Seca', n: 'Sensible' }, P = { b: 'Brillo', r: 'Resequedad', j: 'Rojeces', m: 'Manchas', l: 'Líneas' };
// id, marca, nombre, tamaño, paso o categoría, tipos de piel, preocupaciones, alergenos, nota,
// alto (si tiene texto, no se puede agregar ni recomendar).
const PRODUCTOS = [
  ["anubismed-retinol-1", "Anubismed", "Retinol Cream 1.0", "30 ml", "trata", "", "l", null, "Retinol al 1%: platícalo antes con la doctora. No usar en embarazo o lactancia.", null],
  ["acm-novophane-energizante", "ACM", "Novophane Shampoo energizante", "200 ml", "cabello", "", "", null, null, null],
  ["apivita-bee-radiant-ojos", "Apivita", "Bee Radiant Contorno de ojos antiedad y antifatiga", "15 ml", "ojos", "gms", "", null, null, null],
  ["cantabria-biretix-cleanser", "Cantabria Labs", "Biretix Cleanser Gel limpiador purificante", "", "limpia", "gm", "b", "FCBK", null, null],
  ["cantabria-heliocare-body-glow", "Cantabria Labs", "Heliocare 360 Body Glow Protector solar", "100 ml", "cuerpo", "", "", null, null, null],
  ["ducray-melascreen-manos", "Ducray", "Melascreen Cuidado global manos FPS 50+", "50 ml", "cuerpo", "", "", null, null, null],
  ["hd-acnipure-gel-focal", "HD Cosmetic Efficiency", "Acnipure Gel focal", "15 ml", "trata", "g", "b", null, "Se aplica solo en la imperfección.", null],
  ["hd-epilift-ojos", "HD Cosmetic Efficiency", "Epilift Emulsión contorno de ojos", "20 ml", "ojos", "gmsn", "l", null, null, null],
  ["hd-magic-color-day-oil-free", "HD Cosmetic Efficiency", "Magic Color Day Crema hidratante oil free FPS 30", "40 ml", "hidrata", "gm", "b", null, null, null],
  ["lrp-effaclar-duo-m", "La Roche-Posay", "Effaclar Duo+M", "40 ml", "hidrata", "gm", "bj", "FSV", null, null],
  ["lrp-effaclar-serum", "La Roche-Posay", "Effaclar Sérum ultra concentrado", "30 ml", "trata", "gm", "bl", "FSV", "De noche. La primera semana, una noche sí y una no.", null],
  ["lazartigue-boost-gummies", "Lazartigue", "Boost Gummies caída y crecimiento", "60 gomitas", "suplementos", "", "", null, "Suplemento: consúltalo antes con la doctora.", null],
  ["lazartigue-shampoo-solido", "Lazartigue", "Shampoo sólido nutritivo", "75 g", "cabello", "", "", null, null, null],
  ["panalab-removere-10", "Panalab", "Removere Pirfenidona crema 8%", "10 g", "consulta", "", "", null, null, "Pregunta antes a la doctora"],
  ["sensilis-pure-age-perfection", "Sensilis", "Pure Age Perfection Fluid Maquillaje antiimperfecciones", "30 ml", "maquillaje", "", "", null, "Tono por confirmar", null],
  ["sensilis-upgrade-makeup", "Sensilis", "Upgrade Make-Up Maquillaje efecto lifting", "30 ml", "maquillaje", "", "", null, "Tono por confirmar", null],
  ["svr-clairial-cc-medium", "SVR", "Clairial CC Crème Medium FPS 50+", "40 ml", "protege", "gmsn", "m", "SCU", "Tono medio. Dinos el tuyo por WhatsApp y te confirmamos.", null],
  ["svr-hydraliane-legere", "SVR", "Hydraliane Crema ligera", "50 ml", "hidrata", "msn", "r", "FN", null, null],
  ["svr-sensifine-aqua-gel", "SVR", "Sensifine Aqua-Gel", "40 ml", "hidrata", "gmn", "rj", "", null, null],
  ["svr-sensifine-balsamo", "SVR", "Sensifine Bálsamo desmaquillante", "", "limpia", "sn", "rj", "N", null, null],
  ["svr-sun-secure-mousse", "SVR", "Sun Secure Mousse autobronceadora", "150 ml", "cuerpo", "", "", null, null, null],
  ["svr-topialyse-probiocure", "SVR", "Topialyse Probiocure Nourrish", "30 cápsulas", "suplementos", "", "", null, "Suplemento: consúltalo antes con la doctora.", null],
  ["svr-xerial-30-pies", "SVR", "Xerial 30 Crema de pies", "50 ml", "cuerpo", "", "", null, null, null],
  ["tricovit-shampoo-anticaida", "Tricovit", "Shampoo anticaída", "250 ml", "cabello", "", "", null, null, null],
  ["filorga-ncef-ritual", "Filorga", "Ritual multicorrector supremo NCEF (NCEF-Shot, NCEF-Reverse y mini vela)", "Set 15 ml + 15 ml", "trata", "gmsn", "l", null, null, null],
  ["filorga-time-flash", "Filorga", "Time-Flash Base alisadora express", "30 ml", "maquillaje", "", "", null, null, null],
  ["filorga-mousse", "Filorga", "Mousse desmaquillante", "150 ml", "limpia", "gmsn", "", "FCK", null, null],
  ["martiderm-acniover-nocturno", "MartiDerm", "Acniover Renovador nocturno", "40 ml", "trata", "gm", "m", "SCVN", "Úsalo de noche.", null],
  ["martiderm-acniover-serum", "MartiDerm", "Acniover Serum", "30 ml", "trata", "gm", "b", "FCV", null, null],
  ["martiderm-eye-correct", "MartiDerm", "Platinum Eye Correct día y noche", "2 x 10 ml", "ojos", "gmsn", "l", null, null, null],
  ["martiderm-lip-supreme", "MartiDerm", "Platinum Lip Supreme Balm", "4.5 ml", "labios", "", "", null, null, null],
  ["gencell-elixir-fresh", "Gencell", "Elixir Fresh Espuma facial limpiadora", "120 ml", "limpia", "", "", null, null, null],
  ["gencell-elixir-primer", "Gencell", "Elixir Primer", "", "trata", "", "", null, null, null],
  ["glutanex-snow-white", "Glutanex", "Snow White Cream", "50 ml", "hidrata", "gms", "m", "FUV", null, null],
  ["segle-espuma", "Segle", "Espuma limpiadora", "150 ml", "limpia", "gmsn", "", "FCK", null, null],
  ["segle-firming-peptides-pro", "Segle", "Firming Peptides Pro", "60 cápsulas", "suplementos", "", "", null, "Suplemento: consúltalo antes con la doctora.", null],
  ["segle-clear-skin-pro", "Segle", "Clear Skin Pro", "60 cápsulas", "suplementos", "", "", null, "Suplemento: consúltalo antes con la doctora.", null],
  ["segle-sun-body", "Segle", "Sun Body Cream Gel SPF 50+", "200 ml", "cuerpo", "", "", null, null, null],
  ["segle-vitamin-d-urban", "Segle", "Vitamin D Urban SPF 30 Sérum", "30 ml", "protege", "gmsn", "", "FSCU", "Sérum con FPS 30.", null],
  ["segle-glicolmix", "Segle", "Glicolmix Exfoliante Sérum", "30 ml", "trata", "gms", "m", "F", "Solo 1 o 2 noches por semana. No usar en piel sensible o irritada.", null],
  ["segle-clear-skin-r", "Segle", "Clear Skin R Cream Gel", "30 ml", "trata", "gms", "m", "FCV", "Con retinol, de noche. No usar en embarazo o lactancia.", null],
  ["segle-flash-serum", "Segle", "Flash Serum Contorno de ojos y labios", "15 ml", "ojos", "gmsn", "l", "FCN", null, null],
  ["segle-pure-retinol", "Segle", "Pure Retinol Sérum", "30 ml", "trata", "gms", "l", "FCV", "Con retinol, de noche. No usar en embarazo o lactancia.", null],
  ["segle-collagen-nad-serum", "Segle", "Collagen NAD+ Sérum", "30 ml", "trata", "gmsn", "rl", "FCV", null, null],
  ["segle-collagen-nad-crema", "Segle", "Collagen NAD+ Crema", "50 ml", "hidrata", "gmsn", "l", "FCNV", null, null],
  ["segle-repair-toffee-kiss", "Segle", "Repair Lip Balm Toffee Kiss", "10 ml", "labios", "", "", null, null, null],
  ["segle-repair-centella-peach", "Segle", "Ultra Repair Lip Balm Centella Peach", "10 ml", "labios", "", "", null, null, null],
  ["segle-sun-lip-berry-sorbet", "Segle", "Sun Lip Balm SPF 50+ Berry Sorbet", "7 ml", "labios", "", "", null, null, null],
  ["segle-sun-lip-cookie-glaze", "Segle", "Sun Lip Balm SPF 50+ Cookie Glaze", "7 ml", "labios", "", "", null, null, null],
  ["segle-blush-coral-crush", "Segle", "Sun Blush Stick SPF 50+ Coral Crush", "", "maquillaje", "", "", null, null, null],
  ["segle-blush-bare-nude", "Segle", "Sun Blush Stick SPF 50+ Bare Nude", "", "maquillaje", "", "", null, null, null],
  ["envera-despigmentante-medium", "Envera", "Protector solar facial con color FPS 50+ despigmentante Medium", "50 ml", "protege", "gms", "m", "FSCUV", "Tono medio. Dinos el tuyo por WhatsApp y te confirmamos.", null],
  ["envera-pieles-grasas-light", "Envera", "Protector solar facial con color FPS 50+ pieles grasas Light", "50 ml", "protege", "gm", "b", "FSCUV", null, null],
  ["envera-barra-contorneador", "Envera", "Protector solar facial en barra FPS 50+ Contorneador", "13 g", "protege", "", "", null, null, null],
  ["svr-spirial-extreme", "SVR", "Spirial Extreme", "20 ml", "cuerpo", "", "", null, null, null],
  ["svr-spirial-roll-on", "SVR", "Spirial Roll-on", "50 ml", "cuerpo", "", "", null, null, null],
  ["svr-spirial-spray", "SVR", "Spirial Spray antitranspirante", "75 ml", "cuerpo", "", "", null, null, null],
  ["svr-sebiaclear-cicapeel", "SVR", "Sebiaclear Cicapeel", "15 ml", "trata", "gm", "b", "FS", "Se aplica solo en la imperfección.", null],
  ["svr-sebiaclear-serum", "SVR", "Sebiaclear Serum", "30 ml", "trata", "gm", "bj", "FSV", "De noche.", null],
  ["svr-sebiaclear-gel", "SVR", "Sebiaclear Gel Moussant", "200 ml", "limpia", "gm", "b", "FSCK", null, null],
  ["svr-cicavit-sos", "SVR", "Cicavit+ SOS Grattage Spray", "40 ml", "cuerpo", "", "", null, null, null],
  ["svr-sun-secure-aqua-fluide", "SVR", "Sun Secure Aqua Fluide SPF 50+", "50 ml", "protege", "gmsn", "", "FUV", null, null],
  ["svr-sun-secure-photo-age", "SVR", "Sun Secure Fluide Photo-Age SPF 50+", "40 ml", "protege", "gmsn", "ml", "UV", null, null],
  ["svr-sun-secure-lait-crepitant", "SVR", "Sun Secure Lait Crépitant SPF 50+", "200 ml", "cuerpo", "", "", null, null, null],
  ["avene-spray-50", "Avène", "Spray SPF 50+", "200 ml", "cuerpo", "", "", null, null, null],
  ["avene-fluido-despigmentante-medio", "Avène", "Fluido solar despigmentante FPS 50+ tono medio", "40 g", "protege", "gmn", "m", null, "Tono medio. Dinos el tuyo por WhatsApp y te confirmamos.", null],
  ["avene-hyaluron-b3-ojos", "Avène", "Hyaluron Activ B3 Cuidado de ojos", "15 ml", "ojos", "gmsn", "l", "CV", null, null],
  ["colorescience-sheer-matte", "Colorescience", "Sunforgettable Sheer Matte SPF 30 Brocha", "4.3 g", "protege", "gn", "", null, null, null],
  ["colorescience-face-shield-glow", "Colorescience", "Sunforgettable Face Shield Glow SPF 50", "55 ml", "protege", "gmsn", "", "SCUV", null, null],
  ["colorescience-face-shield-flex", "Colorescience", "Sunforgettable Face Shield Flex SPF 50", "55 ml", "protege", "gmsn", "", "SCUV", "Con color. El tono lo elegimos contigo.", null],
  ["colorescience-color-balm", "Colorescience", "Sunforgettable Color Balm SPF 50", "9 g", "maquillaje", "", "", null, "Tono por confirmar", null],
  ["colorescience-lip-shine", "Colorescience", "Lip Shine SPF 35", "4 ml", "labios", "", "", null, "Tono por confirmar", null],
  ["darrow-actine-colors-2", "Darrow", "Actine Colors FPS 50+ tono 2 medio", "40 g", "protege", "gm", "b", "CUJ", "Tono medio. Dinos el tuyo por WhatsApp y te confirmamos.", null],
  ["darrow-actine-one-colors-1", "Darrow", "Actine One Colors FPS 50 tono 1", "40 g", "protege", "gm", "", null, null, null],
  ["darrow-actine-vitamina-c", "Darrow", "Actine Vitamina C Sérum", "30 g", "trata", "gm", "bm", "FCV", null, null],
  ["tizo-3", "TiZO", "TiZO3 Primer Sunscreen con color SPF 40", "50 g", "protege", "gmsn", "", "U", "Con color. Confirma con nosotros si va con tu tono.", null]
].map(([id, marca, nombre, tam, paso, t, p, al, nota, alto]) => ({
  id, marca, nombre, tam, paso, tipos: [...t].map(x => T[x]), pre: [...p].map(x => P[x]), al: al === null ? null : [...al], nota, alto, precio: PRECIOS[id] ?? null
}));
const PROD = Object.fromEntries(PRODUCTOS.map(p => [p.id, p]));
const GAMAS = [
  { n: 'Bronce', t: 'Para empezar: limpiar y proteger, más lo que pide tu piel.' }, // falta que la doctora la valide
  { n: 'Plata', t: 'Lo esencial: limpiar, hidratar y proteger, más lo que pide tu piel.' },
  { n: 'Oro', t: 'Agrega un sérum para lo que más te preocupa.' },
  { n: 'Platino', t: 'Suma contorno de ojos y labial con FPS 50.' },
  { n: 'Diamante', t: 'La más completa: suma protector para el cuerpo y, cuando tu piel lo necesita, tratamiento de noche.' }
];
const SUGERIDA = 2;

const choca = (p, al) => al.length > 0 && (p.al === null || p.al.some(x => al.includes(x)));
// ---------- reglas de la rutina ----------
// Regla de Hexa (30 dic 2026): sin preocupaciones no hay paquete ($0) y cada una que se marca sube el total. Por eso cada preocupación agrega o mejora su propio paso:
//   Brillo = limpiador y sérum. Resequedad = labios. Rojeces = calmante. Manchas = protector, vitamina C, crema o manos. Líneas = contorno, sérum y crema.
// Al cambiar un producto o un precio, correr probar-rutinas.js: revisa que las 1,860 combinaciones sigan subiendo y que las 1,488 de Plata a Diamante sean distintas.
// Límites que ganan siempre (fichas del 29 dic 2026, pendientes de validar con la doctora):
//   retinol solo si marca Líneas y tiene 30 o más, nunca en piel sensible ni con Rojeces; ácidos fuertes (Glicolmix) y vitamina C tampoco ahí; nunca dos de FUERTES en la misma rutina.
const CON_RETINOL = ['segle-pure-retinol', 'segle-clear-skin-r', 'anubismed-retinol-1'];
// solo catálogo: no entran en ninguna rutina ni sugerencia
const SOLO_CATALOGO = ['anubismed-retinol-1', 'hd-magic-color-day-oil-free', 'gencell-elixir-fresh', 'gencell-elixir-primer', 'panalab-removere-10'];
const PARA = { b: 'Para el brillo', r: 'Para la resequedad', j: 'Para las rojeces', m: 'Para las manchas', l: 'Para las líneas', e: 'Por tu edad' };
function pasosDe({ tipo, edad, pre }, gama) {
  const g = gama - 1; // -1 Bronce, 0 Plata, 1 Oro, 2 Platino, 3 Diamante
  const G = tipo === 'Grasa', M = tipo === 'Mixta', S = tipo === 'Seca', N = tipo === 'Sensible', gm = G || M;
  const [b, r, j, m, l] = ['Brillo', 'Resequedad', 'Rojeces', 'Manchas', 'Líneas'].map(x => pre.has(x)), e30 = edad !== '20 a 29', e40 = edad === '40 o más';
  const L = [], pon = (paso, por, ...ids) => L.push({ paso, por, ids }), suave = N || j;
  const NAD = 'segle-collagen-nad-serum', RET = 'segle-pure-retinol', CSR = 'segle-clear-skin-r', GLI = 'segle-glicolmix', NCEF = 'filorga-ncef-ritual', VC = 'darrow-actine-vitamina-c', MS = 'martiderm-acniover-serum', MN = 'martiderm-acniover-nocturno', SEB = 'svr-sebiaclear-serum', EFF = 'lrp-effaclar-serum';
  if (!pre.size) return L;

  if (gm) b ? pon('limpia', 'b', 'svr-sebiaclear-gel', 'cantabria-biretix-cleanser') : pon('limpia', '', G ? 'cantabria-biretix-cleanser' : 'segle-espuma');
  else b ? pon('limpia', 'b', 'filorga-mousse', 'segle-espuma') : pon('limpia', '', 'svr-sensifine-balsamo');

  // Bronce, la de entrada: limpiar y proteger, y un producto por cada preocupación. Con tan pocos productos la edad no la cambia
  if (g < 0) {
    if (l) pon('ojos', 'l', N ? 'segle-flash-serum' : 'apivita-bee-radiant-ojos');
    if (r) pon('hidrata', 'r', G || N ? 'svr-sensifine-aqua-gel' : 'svr-hydraliane-legere');
    if (j) pon('calma', 'j', 'svr-cicavit-sos');
    pon('protege', m ? 'm' : '', m ? 'svr-clairial-cc-medium' : 'svr-sun-secure-aqua-fluide');
    return L;
  }

  // manchas de día: vitamina C en piel grasa o mixta sin rojeces
  if (gm && m && !j && (e30 || g > 0)) pon('dia', 'm', VC);
  const noche = !suave && e30 && (m && l ? [CSR, NAD] : l ? [RET, NAD] : m && gm ? [GLI] : null), pn = m ? 'm' : 'l';
  if (g === 1 || g === 2) {
    if (gm && !j) noche && g === 2 ? pon('trata', pn, ...noche) : l ? pon('trata', 'l', EFF) : pon('trata', b ? 'b' : '', MS);
    else if (gm) l || m && g === 2 ? pon('trata', l ? 'l' : '', NAD) : b ? pon('trata', 'j', SEB, MS) : pon('trata', '', MS);
    else noche ? pon('trata', pn, ...noche) : pon('trata', l ? 'l' : r ? 'r' : '', NAD);
  }
  if (g === 3) {
    if (e40 && l) { pon('trata', 'l', NCEF); if (gm && b) j ? pon('noche', 'j', SEB, MS) : pon('dia', 'b', MS); }
    else if (gm && !j) {
      if (b || !m && !l) pon('trata', b ? 'b' : '', MS);
      if (noche) pon('noche', pn, ...noche); else if (l) pon('noche', 'l', EFF); else if (b || m) pon('noche', m ? 'm' : 'b', MN);
    } else if (gm) { if (b) pon('noche', 'j', SEB, MS); if (l || m) pon('dia', l ? 'l' : '', NAD); else if (!b) pon('trata', '', MS); }
    else noche ? pon('noche', pn, ...noche) : pon('trata', l ? 'l' : r ? 'r' : '', NAD);
  }
  if (G && b && j) pon('zona', 'j', 'svr-sebiaclear-cicapeel');

  const AP = 'apivita-bee-radiant-ojos', AV = 'avene-hyaluron-b3-ojos', FL = 'segle-flash-serum', EP = 'hd-epilift-ojos', EC = 'martiderm-eye-correct', po = l ? 'l' : e40 ? 'e' : '';
  if (g < 2) { if (l || e40) pon('ojos', po, N ? !l ? AV : e40 ? EP : e30 ? FL : AV : !l || !e30 ? AP : e40 ? FL : AV); }
  else pon('ojos', po, N ? e40 ? l ? EC : EP : e30 ? l ? AV : FL : l ? EP : AV : e40 ? l ? EP : FL : e30 ? l ? EC : AV : l ? EP : FL);

  const AQ = 'svr-sensifine-aqua-gel', HY = 'svr-hydraliane-legere', DU = 'lrp-effaclar-duo-m', GX = 'glutanex-snow-white', NC = 'segle-collagen-nad-crema';
  if (N) pon('hidrata', '', AQ);
  else if (gm && j) pon('hidrata', 'j', AQ);
  else if (m && e30 && !j && (S || M && g > 1 && !(g === 3 && e40 && l))) pon('hidrata', 'm', GX);
  else if (g === 3 && l && (S || !j && !(G && b))) pon('hidrata', 'l', NC);
  else pon('hidrata', G ? b ? 'b' : '' : r ? 'r' : '', G ? DU : HY);
  if (j) pon('calma', 'j', 'svr-cicavit-sos');
  if (r) pon('labios', 'r', l && g > 1 ? 'martiderm-lip-supreme' : 'segle-repair-centella-peach');

  if (m && !(e30 && g < 2 && !suave)) pon('protege', 'm', S && !e30 ? 'envera-despigmentante-medium' : l && e30 ? 'svr-sun-secure-photo-age' : 'svr-clairial-cc-medium');
  else pon('protege', m ? 'm' : l && e30 && g < 2 ? 'l' : '', !e30 ? 'svr-sun-secure-aqua-fluide' : g < 2 ? 'svr-sun-secure-photo-age' : g === 2 ? 'tizo-3' : 'colorescience-face-shield-glow');
  if (g > 1) pon('labial', '', 'segle-sun-lip-cookie-glaze');
  if (m && e30 && (suave || S && l && g === 3)) pon('manos', 'm', 'ducray-melascreen-manos');
  if (g === 3) pon('cuerpo', '', N ? 'avene-spray-50' : S ? 'segle-sun-body' : 'cantabria-heliocare-body-glow');
  return L;
}
const BASE = { limpia: 'limpia', trata: 'trata', dia: 'trata', hidrata: 'hidrata', protege: 'protege', ojos: 'ojos' }; // pasos que siempre se cubren
function armaRutina(d, g) {
  const usados = new Set(), va = id => !usados.has(id) && !(d.sinRetinol && [...CON_RETINOL, 'svr-sebiaclear-serum'].includes(id)), R = [];
  for (const { paso, por, ids } of pasosDe(d, g)) {
    // si el elegido choca con una alergia, toma otro del mismo paso que sí vaya con esa piel y sin activos fuertes
    const otros = BASE[paso] ? PRODUCTOS.filter(p => p.paso === BASE[paso] && p.tipos.includes(d.tipo) && !p.alto && !SOLO_CATALOGO.includes(p.id) && !SIN_RELEVO.includes(p.id)) : [];
    const p = [...ids.map(id => PROD[id]), ...otros].find(p => va(p.id) && !choca(p, d.al)) || null;
    if (!p && !BASE[paso]) continue; // los pasos adicionales se omiten si no hay uno apto
    if (p) usados.add(p.id);
    R.push({ paso, p, por: p && ids.includes(p.id) ? PARA[por] || '' : '', cambio: !!p && p.id !== ids[0] && choca(PROD[ids[0]], d.al) });
  }
  return R;
}
// activos fuertes o de uso especial: no entran como relevo de otro producto
const SIN_RELEVO = [...CON_RETINOL, 'segle-glicolmix', 'lrp-effaclar-serum', 'martiderm-acniover-nocturno', 'svr-sebiaclear-serum', 'svr-sebiaclear-cicapeel', 'hd-acnipure-gel-focal', 'filorga-ncef-ritual', 'colorescience-sheer-matte'];

// ---------- "También te puede servir": productos opcionales fuera del total ----------
// [id, tipos de piel, preocupaciones (basta una; vacío = no importa), edad mínima 2, 3 o 4, para quién (m, h o vacío), por qué]
const OPCIONAL = [
  ['hd-acnipure-gel-focal', 'g', 'b', 2, '', 'Para imperfecciones localizadas'], ['svr-sebiaclear-cicapeel', 'gm', 'bj', 2, '', 'Para granitos localizados'],
  ['colorescience-sheer-matte', 'gn', 'b', 2, '', 'Retoca el protector y quita brillo'], ['envera-pieles-grasas-light', 'gm', 'b', 2, '', 'Protector ultramate, tono claro'], ['darrow-actine-colors-2', 'gm', 'b', 2, '', 'Protector con color que controla grasa'], ['darrow-actine-one-colors-1', 'gm', '', 2, '', 'Protector con color, tono claro'], ['segle-vitamin-d-urban', 'gms', '', 3, '', 'Antioxidante para la ciudad'],
  ['avene-fluido-despigmentante-medio', 'gmn', 'm', 2, '', 'Protector con color para manchas'], ['colorescience-face-shield-flex', 'gmsn', '', 3, '', 'Protector mineral con color'],
  ['sensilis-pure-age-perfection', 'gm', 'b', 2, 'm', 'Base mate de alta cobertura'], ['sensilis-upgrade-makeup', 'gmsn', 'j', 2, 'm', 'Base que disimula rojeces'], ['filorga-time-flash', 'gmsn', 'l', 2, '', 'Alisa líneas y poros al momento'], ['envera-barra-contorneador', 'gmsn', '', 2, 'm', 'Contornea y protege del sol'], ['segle-blush-coral-crush', 'gms', '', 2, 'm', 'Rubor con FPS 50'], ['segle-blush-bare-nude', 'gms', '', 2, 'm', 'Rubor con FPS 50'], ['colorescience-color-balm', 'gmsn', '', 2, 'm', 'Color mineral con FPS 50'],
  ['segle-repair-toffee-kiss', 'gmsn', 'r', 2, 'm', 'Nutre labios secos, con tono'], ['segle-sun-lip-berry-sorbet', 'gmsn', '', 2, 'm', 'Labial con FPS 50 y tono frambuesa'], ['segle-sun-lip-cookie-glaze', 'gmsn', '', 2, '', 'Labial con FPS 50'], ['colorescience-lip-shine', 'gmsn', '', 2, 'm', 'Brillo hidratante con FPS 35'], ['martiderm-lip-supreme', 'gmsn', 'l', 3, '', 'Para las líneas del contorno de labios'],
  ['cantabria-heliocare-body-glow', 'gmsn', '', 2, '', 'Protector corporal con brillo'], ['segle-sun-body', 'gmsn', '', 2, '', 'Protector corporal resistente al agua'], ['avene-spray-50', 'n', '', 2, '', 'Protector corporal para piel sensible'], ['svr-sun-secure-lait-crepitant', 'gmsn', '', 2, '', 'Protector corporal en espuma'], ['svr-sun-secure-mousse', 'n', '', 2, '', 'Bronceado gradual sin sol'], ['ducray-melascreen-manos', 'gmsn', 'm', 3, '', 'Para manchas en las manos'], ['svr-xerial-30-pies', 's', '', 2, '', 'Para pies resecos'], ['svr-xerial-30-pies', 'gmn', 'r', 2, '', 'Para pies resecos'], ['svr-cicavit-sos', 'gm', 'j', 2, '', 'Calma la piel molesta'],
  ['svr-spirial-roll-on', 'n', '', 2, '', 'Desodorante para piel sensible'], ['svr-spirial-spray', 'gms', '', 2, '', 'Antitranspirante para axilas, manos y pies'], ['svr-spirial-extreme', 'gm', '', 3, '', 'Antitranspirante intensivo'],
  ['tricovit-shampoo-anticaida', 'gm', '', 3, '', 'Regula la grasa del cabello y ayuda con la caída'], ['acm-novophane-energizante', 'gmsn', '', 3, '', 'Fortalece el cabello fino'], ['lazartigue-shampoo-solido', 'sn', '', 2, '', 'Limpia e hidrata el cabello']
];
const FPS_LABIOS = ['segle-sun-lip-cookie-glaze', 'segle-sun-lip-berry-sorbet', 'colorescience-lip-shine'], FPS_CUERPO = ['cantabria-heliocare-body-glow', 'segle-sun-body', 'avene-spray-50', 'svr-sun-secure-lait-crepitant'];
// hasta tres sugerencias de categorías distintas, que cambian con las respuestas
function opcionales({ quien, tipo, edad, pre, al }, ids) {
  const e = +edad[0], t = tipo === 'Sensible' ? 'n' : tipo[0].toLowerCase(), q = Object.entries({ b: 'Brillo', r: 'Resequedad', j: 'Rojeces', m: 'Manchas', l: 'Líneas' }).filter(([, x]) => pre.has(x)).map(([k]) => k);
  const giro = [...'brjml'].reduce((s, k, i) => s + (q.includes(k) ? [3, 5, 7, 11, 13][i] : 0), e + (quien === 'h' ? 17 : 0));
  // la rutina ya lleva protector de rostro: no se sugiere otro. Tampoco otro labial o corporal con FPS si ya trae uno
  const lleva = l => l.some(x => ids.includes(x)), sobra = id => lleva(PRODUCTOS.filter(p => p.paso === 'protege').map(p => p.id)) && PROD[id].paso === 'protege' || [FPS_LABIOS, FPS_CUERPO].some(l => l.includes(id) && lleva(l));
  const L = OPCIONAL.filter(([id, ts, ps, ed, qu]) => !ids.includes(id) && !sobra(id) && ts.includes(t) && (!ps || q.some(k => ps.includes(k))) && e >= ed && (!qu || qu === quien) && !choca(PROD[id], al));
  const grupos = new Map(); for (const x of [...L.filter(x => x[2]), ...L.filter(x => !x[2])]) { const c = PROD[x[0]].paso, v = grupos.get(c) || []; if (!v.length || !!v[0][2] === !!x[2]) v.push(x); grupos.set(c, v); }
  const G = [...grupos.values()], con = G.filter(v => v[0][2]), sin = G.filter(v => !v[0][2]), gira = l => l.map((_, i) => l[(i + giro) % l.length]);
  return [...gira(con), ...gira(sin)].slice(0, 3).map(v => v[giro % v.length]).map(([id, , , , , por]) => ({ p: PROD[id], por }));
}

// img/p = recorte sin fondo (rutina y canasta); img/f = foto de catálogo
const imagen = p => `<img src="skincare/img/p/${p.id}.webp" alt="" loading="lazy">`;
const foto = p => `<img src="skincare/img/f/${p.id}.jpg" alt="${p.nombre} de ${p.marca}" width="440" height="440" loading="lazy">`;
const envase = p => `<image href="skincare/img/p/${p.id}.webp" x="0" y="0" width="60" height="100" preserveAspectRatio="xMidYMax meet"/>`;
