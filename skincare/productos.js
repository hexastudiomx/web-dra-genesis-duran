// Los 76 productos del inventario de la clínica (29 dic 2026). Los precios de venta van en precios.js.
// alergenos: grupos encontrados en la lista de ingredientes publicada (consultada el 29 dic 2026).
//   null = no encontramos la lista completa: si la persona marca una alergia, el producto no entra en su rutina.
// Antes de vender hay que confirmar cada lista contra el empaque.
const ALERGIAS = {
  F: 'Fragancias', S: 'Aspirina o salicilatos', C: 'Conservadores', U: 'Filtros solares', N: 'Almendra, argán o karité',
  B: 'Cera de abeja o propóleo', K: 'Betaína de coco', J: 'Soya', V: 'Niacinamida'
};
const PASOS = { limpia: 'Limpia', trata: 'Trata', ojos: 'Cuida la mirada', hidrata: 'Hidrata', protege: 'Protege' };
const T = { g: 'Grasa', m: 'Mixta', s: 'Seca', n: 'Sensible' }, P = { b: 'Brillo', r: 'Resequedad', j: 'Rojeces', m: 'Manchas', l: 'Líneas' };
// id, marca, nombre, tamaño, paso o categoría, gamas en las que entra (0 Plata a 3 Diamante), tipos de piel, preocupaciones, alergenos, nota,
// alto (si tiene texto, no se puede agregar ni recomendar).
// Sin gama: solo catálogo. Los protectores con un tono fijo quedan ahí, porque la rutina no pregunta el tono de piel.
const PRODUCTOS = [
  ["anubismed-retinol-1", "Anubismed", "Retinol Cream 1.0", "30 ml", "trata", "", "", "l", null, "Retinol al 1%: platícalo antes con la doctora. No usar en embarazo o lactancia.", null],
  ["acm-novophane-energizante", "ACM", "Novophane Shampoo energizante", "200 ml", "cabello", "", "", "", null, null, null],
  ["apivita-bee-radiant-ojos", "Apivita", "Bee Radiant Contorno de ojos antiedad y antifatiga", "15 ml", "ojos", "1", "gms", "", null, null, null],
  ["cantabria-biretix-cleanser", "Cantabria Labs", "Biretix Cleanser Gel limpiador purificante", "", "limpia", "0", "gm", "b", "FCBK", null, null],
  ["cantabria-heliocare-body-glow", "Cantabria Labs", "Heliocare 360 Body Glow Protector solar", "100 ml", "cuerpo", "", "", "", null, null, null],
  ["ducray-melascreen-manos", "Ducray", "Melascreen Cuidado global manos FPS 50+", "50 ml", "cuerpo", "", "", "", null, null, null],
  ["hd-acnipure-gel-focal", "HD Cosmetic Efficiency", "Acnipure Gel focal", "15 ml", "trata", "", "g", "b", null, "Se aplica solo en la imperfección.", null],
  ["hd-epilift-ojos", "HD Cosmetic Efficiency", "Epilift Emulsión contorno de ojos", "20 ml", "ojos", "2", "gmsn", "", null, null, null],
  ["hd-magic-color-day-oil-free", "HD Cosmetic Efficiency", "Magic Color Day Crema hidratante oil free FPS 30", "40 ml", "hidrata", "2", "gm", "b", null, null, null],
  ["lrp-effaclar-duo-m", "La Roche-Posay", "Effaclar Duo+M", "40 ml", "hidrata", "1", "gm", "bj", "FSV", null, null],
  ["lrp-effaclar-serum", "La Roche-Posay", "Effaclar Sérum ultra concentrado", "30 ml", "trata", "1", "gm", "bl", "FSV", null, null],
  ["lazartigue-boost-gummies", "Lazartigue", "Boost Gummies caída y crecimiento", "60 gomitas", "suplementos", "", "", "", null, "Suplemento: consúltalo antes con la doctora.", null],
  ["lazartigue-shampoo-solido", "Lazartigue", "Shampoo sólido nutritivo", "75 g", "cabello", "", "", "", null, null, null],
  ["panalab-removere-10", "Panalab", "Removere Pirfenidona crema 8%", "10 g", "consulta", "", "", "", null, null, "Pregunta antes a la doctora"],
  ["sensilis-pure-age-perfection", "Sensilis", "Pure Age Perfection Fluid Maquillaje antiimperfecciones", "30 ml", "maquillaje", "", "", "", null, "Tono por confirmar", null],
  ["sensilis-upgrade-makeup", "Sensilis", "Upgrade Make-Up Maquillaje efecto lifting", "30 ml", "maquillaje", "", "", "", null, "Tono por confirmar", null],
  ["svr-clairial-cc-medium", "SVR", "Clairial CC Crème Medium FPS 50+", "40 ml", "protege", "", "", "m", "SCU", null, null],
  ["svr-hydraliane-legere", "SVR", "Hydraliane Crema ligera", "50 ml", "hidrata", "01", "msn", "r", "FN", null, null],
  ["svr-sensifine-aqua-gel", "SVR", "Sensifine Aqua-Gel", "40 ml", "hidrata", "01", "mn", "rj", "", null, null],
  ["svr-sensifine-balsamo", "SVR", "Sensifine Bálsamo desmaquillante", "", "limpia", "01", "sn", "rj", "N", null, null],
  ["svr-sun-secure-mousse", "SVR", "Sun Secure Mousse autobronceadora", "150 ml", "cuerpo", "", "", "", null, null, null],
  ["svr-topialyse-probiocure", "SVR", "Topialyse Probiocure Nourrish", "30 cápsulas", "suplementos", "", "", "", null, "Suplemento: consúltalo antes con la doctora.", null],
  ["svr-xerial-30-pies", "SVR", "Xerial 30 Crema de pies", "50 ml", "cuerpo", "", "", "", null, null, null],
  ["tricovit-shampoo-anticaida", "Tricovit", "Shampoo anticaída", "250 ml", "cabello", "", "", "", null, null, null],
  ["filorga-ncef-ritual", "Filorga", "Ritual multicorrector supremo NCEF (NCEF-Shot, NCEF-Reverse y mini vela)", "Set 15 ml + 15 ml", "trata", "", "", "l", null, null, "Disponibilidad por confirmar"],
  ["filorga-time-flash", "Filorga", "Time-Flash Base alisadora express", "30 ml", "maquillaje", "", "", "", null, null, null],
  ["filorga-mousse", "Filorga", "Mousse desmaquillante", "150 ml", "limpia", "2", "gmsn", "", "FCK", null, null],
  ["martiderm-acniover-nocturno", "MartiDerm", "Acniover Renovador nocturno", "40 ml", "trata", "2", "gm", "m", "SCVN", "Úsalo de noche.", null],
  ["martiderm-acniover-serum", "MartiDerm", "Acniover Serum", "30 ml", "trata", "2", "gm", "b", "FCV", null, null],
  ["martiderm-eye-correct", "MartiDerm", "Platinum Eye Correct día y noche", "2 x 10 ml", "ojos", "2", "gmsn", "l", null, null, null],
  ["martiderm-lip-supreme", "MartiDerm", "Platinum Lip Supreme Balm", "4.5 ml", "labios", "", "", "", null, null, null],
  ["gencell-elixir-fresh", "Gencell", "Elixir Fresh Espuma facial limpiadora", "120 ml", "limpia", "", "", "", null, null, null],
  ["gencell-elixir-primer", "Gencell", "Elixir Primer", "", "maquillaje", "", "", "", null, null, null],
  ["glutanex-snow-white", "Glutanex", "Snow White Cream", "50 ml", "hidrata", "2", "gms", "m", "FUV", null, null],
  ["segle-espuma", "Segle", "Espuma limpiadora", "150 ml", "limpia", "3", "gmsn", "", "FCK", null, null],
  ["segle-firming-peptides-pro", "Segle", "Firming Peptides Pro", "60 cápsulas", "suplementos", "", "", "", null, "Suplemento: consúltalo antes con la doctora.", null],
  ["segle-clear-skin-pro", "Segle", "Clear Skin Pro", "60 cápsulas", "suplementos", "", "", "", null, "Suplemento: consúltalo antes con la doctora.", null],
  ["segle-sun-body", "Segle", "Sun Body Cream Gel SPF 50+", "200 ml", "cuerpo", "", "", "", null, null, null],
  ["segle-vitamin-d-urban", "Segle", "Vitamin D Urban SPF 30 Sérum", "30 ml", "protege", "", "gmsn", "", "FSCU", "Sérum con FPS 30.", null],
  ["segle-glicolmix", "Segle", "Glicolmix Exfoliante Sérum", "30 ml", "trata", "3", "gm", "m", "F", "Exfoliante: no usar en piel sensible.", null],
  ["segle-clear-skin-r", "Segle", "Clear Skin R Cream Gel", "30 ml", "trata", "3", "gm", "bm", "FCV", "Úsalo de noche. No usar en embarazo o lactancia.", null],
  ["segle-flash-serum", "Segle", "Flash Serum Contorno de ojos y labios", "15 ml", "ojos", "3", "gmsn", "l", "FCN", null, null],
  ["segle-pure-retinol", "Segle", "Pure Retinol Sérum", "30 ml", "trata", "3", "gms", "l", "FCV", "Úsalo de noche. No usar en embarazo o lactancia.", null],
  ["segle-collagen-nad-serum", "Segle", "Collagen NAD+ Sérum", "30 ml", "trata", "3", "gmsn", "r", "FCV", null, null],
  ["segle-collagen-nad-crema", "Segle", "Collagen NAD+ Crema", "50 ml", "hidrata", "3", "gmsn", "l", "FCNV", null, null],
  ["segle-repair-toffee-kiss", "Segle", "Repair Lip Balm Toffee Kiss", "10 ml", "labios", "", "", "", null, null, null],
  ["segle-repair-centella-peach", "Segle", "Ultra Repair Lip Balm Centella Peach", "10 ml", "labios", "", "", "", null, null, null],
  ["segle-sun-lip-berry-sorbet", "Segle", "Sun Lip Balm SPF 50+ Berry Sorbet", "7 ml", "labios", "", "", "", null, null, null],
  ["segle-sun-lip-cookie-glaze", "Segle", "Sun Lip Balm SPF 50+ Cookie Glaze", "7 ml", "labios", "", "", "", null, null, null],
  ["segle-blush-coral-crush", "Segle", "Sun Blush Stick SPF 50+ Coral Crush", "", "maquillaje", "", "", "", null, null, null],
  ["segle-blush-bare-nude", "Segle", "Sun Blush Stick SPF 50+ Bare Nude", "", "maquillaje", "", "", "", null, null, null],
  ["envera-despigmentante-medium", "Envera", "Protector solar facial con color FPS 50+ despigmentante Medium", "50 ml", "protege", "", "", "m", "FSCUV", null, null],
  ["envera-pieles-grasas-light", "Envera", "Protector solar facial con color FPS 50+ pieles grasas Light", "50 ml", "protege", "", "g", "b", "FSCUV", null, null],
  ["envera-barra-contorneador", "Envera", "Protector solar facial en barra FPS 50+ Contorneador", "13 g", "protege", "", "", "", null, null, null],
  ["svr-spirial-extreme", "SVR", "Spirial Extreme", "20 ml", "cuerpo", "", "", "", null, null, null],
  ["svr-spirial-roll-on", "SVR", "Spirial Roll-on", "50 ml", "cuerpo", "", "", "", null, null, null],
  ["svr-spirial-spray", "SVR", "Spirial Spray antitranspirante", "75 ml", "cuerpo", "", "", "", null, null, null],
  ["svr-sebiaclear-cicapeel", "SVR", "Sebiaclear Cicapeel", "15 ml", "trata", "", "g", "b", "FS", "Se aplica solo en la imperfección.", null],
  ["svr-sebiaclear-serum", "SVR", "Sebiaclear Serum", "30 ml", "trata", "1", "gm", "b", "FSV", null, null],
  ["svr-sebiaclear-gel", "SVR", "Sebiaclear Gel Moussant", "200 ml", "limpia", "1", "gm", "b", "FSCK", null, null],
  ["svr-cicavit-sos", "SVR", "Cicavit+ SOS Grattage Spray", "40 ml", "cuerpo", "", "", "", null, null, null],
  ["svr-sun-secure-aqua-fluide", "SVR", "Sun Secure Aqua Fluide SPF 50+", "50 ml", "protege", "0", "gmsn", "", "FUV", null, null],
  ["svr-sun-secure-photo-age", "SVR", "Sun Secure Fluide Photo-Age SPF 50+", "40 ml", "protege", "1", "gmsn", "l", "UV", null, null],
  ["svr-sun-secure-lait-crepitant", "SVR", "Sun Secure Lait Crépitant SPF 50+", "200 ml", "cuerpo", "", "", "", null, null, null],
  ["avene-spray-50", "Avène", "Spray SPF 50+", "200 ml", "cuerpo", "", "", "", null, null, null],
  ["avene-fluido-despigmentante-medio", "Avène", "Fluido solar despigmentante FPS 50+ tono medio", "40 g", "protege", "", "", "m", null, null, null],
  ["avene-hyaluron-b3-ojos", "Avène", "Hyaluron Activ B3 Cuidado de ojos", "15 ml", "ojos", "1", "gmsn", "l", "CV", null, null],
  ["colorescience-sheer-matte", "Colorescience", "Sunforgettable Sheer Matte SPF 30 Brocha", "4.3 g", "protege", "", "", "", null, null, null],
  ["colorescience-face-shield-glow", "Colorescience", "Sunforgettable Face Shield Glow SPF 50", "55 ml", "protege", "3", "gmsn", "", "SCUV", null, null],
  ["colorescience-face-shield-flex", "Colorescience", "Sunforgettable Face Shield Flex SPF 50", "55 ml", "protege", "", "gmsn", "", "SCUV", "Tono por confirmar", null],
  ["colorescience-color-balm", "Colorescience", "Sunforgettable Color Balm SPF 50", "9 g", "maquillaje", "", "", "", null, "Tono por confirmar", null],
  ["colorescience-lip-shine", "Colorescience", "Lip Shine SPF 35", "4 ml", "labios", "", "", "", null, "Tono por confirmar", null],
  ["darrow-actine-colors-2", "Darrow", "Actine Colors FPS 50+ tono 2 medio", "40 g", "protege", "", "gm", "b", "CUJ", null, null],
  ["darrow-actine-one-colors-1", "Darrow", "Actine One Colors FPS 50 tono 1", "40 g", "protege", "", "", "", null, null, null],
  ["darrow-actine-vitamina-c", "Darrow", "Actine Vitamina C Sérum", "30 g", "trata", "1", "gm", "m", "FCV", null, null],
  ["tizo-3", "TiZO", "TiZO3 Primer Sunscreen con color SPF 40", "50 g", "protege", "2", "gmsn", "", "U", null, null]
].map(([id, marca, nombre, tam, paso, gamas, t, p, al, nota, alto]) => ({
  id, marca, nombre, tam, paso, gamas: [...gamas].map(Number), tipos: [...t].map(x => T[x]), pre: [...p].map(x => P[x]), al: al === null ? null : [...al], nota, alto, precio: PRECIOS[id] ?? null
}));
const PROD = Object.fromEntries(PRODUCTOS.map(p => [p.id, p]));
// El orden de las gamas es una propuesta por el nivel de precio al público de cada marca; se ajusta con los precios reales.
const GAMAS = [
  { n: 'Plata', t: '3 pasos: limpiar, hidratar y proteger.', pasos: 3 },
  { n: 'Oro', t: 'Agrega un sérum para lo que más te preocupa.', pasos: 4 },
  { n: 'Platino', t: 'Los mismos pasos que Oro, con otra selección de marcas.', pasos: 4 },
  { n: 'Diamante', t: 'Los mismos pasos que Oro, con Segle como marca principal.', pasos: 4 }
];
const SUGERIDA = 1;

const choca = (p, al) => al.length > 0 && (p.al === null || p.al.some(x => al.includes(x)));
// Reglas de ejemplo: la doctora tiene que definir las reales.
// Si la gama no tiene un producto para esa piel, se toma el de la gama más cercana y se dice de cuál viene.
function armaRutina({ tipo, edad, pre, al }, g) {
  const pasos = GAMAS[g].pasos === 3 ? ['limpia', 'hidrata', 'protege']
    : ['limpia', 'trata', ...(edad === '40 o más' || pre.has('Líneas') ? ['ojos'] : []), 'hidrata', 'protege'];
  const puntos = p => p.pre.reduce((s, x) => s + (pre.has(x) ? (x === 'Rojeces' ? 3 : x === 'Brillo' ? 1 : 2) : 0), 0);
  const mejor = l => l.reduce((a, p) => !a || puntos(p) > puntos(a) ? p : a, null);
  const orden = [g, ...GAMAS.map((_, i) => i).filter(i => i !== g).sort((a, b) => Math.abs(a - g) - Math.abs(b - g) || a - b)];
  return pasos.map(paso => {
    const de = i => PRODUCTOS.filter(p => p.paso === paso && !p.alto && p.gamas.includes(i) && p.tipos.includes(tipo));
    const ideal = mejor(orden.map(de).find(l => l.length) || []);
    let p = null, dg = g; for (const i of orden) { p = mejor(de(i).filter(x => !choca(x, al))); if (p) { dg = i; break; } }
    return { paso, p, cambio: !!p && p !== ideal, otra: p && dg !== g ? GAMAS[dg].n : '' };
  });
}

// img/p = recorte sin fondo (rutina y canastita); img/f = foto de catálogo
const imagen = p => `<img src="skincare/img/p/${p.id}.webp" alt="" loading="lazy">`;
const foto = p => `<img src="skincare/img/f/${p.id}.jpg" alt="${p.nombre} de ${p.marca}" width="440" height="440" loading="lazy">`;
const envase = p => `<image href="skincare/img/p/${p.id}.webp" x="0" y="0" width="60" height="100" preserveAspectRatio="xMidYMax meet"/>`;
