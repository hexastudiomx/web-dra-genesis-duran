// Cara 3D: malla con profundidad + piel que cambia (WebGL2, sin librerías).
// Uso: const cara = await Cara(canvas); cara.piel({...}); cara.modo('lupa') ...
const VS = `#version 300 es
in vec2 p; out vec2 uv; out float prof;
uniform sampler2D forma; uniform vec2 giro, esc, centro; uniform float hondo;
void main(){
  uv = p; prof = textureLod(forma, p, 0.).r;
  vec3 q = vec3((p.x-.5)*.8, .5-p.y, (prof-.62)*hondo);
  // los bordes de la foto se extienden (el fragment shader los rellena) para que nunca se vea el corte
  uv.x += p.x<=0. ? -.875 : p.x>=1. ? .875 : 0.;
  q.x += p.x<=0. ? -.7 : p.x>=1. ? .7 : 0.; q.y += p.y<=0. ? .5 : p.y>=1. ? -.4 : 0.;
  vec3 piv = vec3(0., .02, -.06); q -= piv;
  float cy=cos(giro.x), sy=sin(giro.x), cx=cos(giro.y), sx=sin(giro.y);
  q = vec3(q.x*cy+q.z*sy, q.y, -q.x*sy+q.z*cy);
  q = vec3(q.x, q.y*cx-q.z*sx, q.y*sx+q.z*cx) + piv;
  float w = 1. - q.z/2.2;
  gl_Position = vec4((q.xy-centro)*esc, -q.z*.4*w, w);
}`;
const FS = `#version 300 es
precision highp float;
in vec2 uv; in float prof; out vec4 o;
uniform sampler2D base, seca, grasa, piel, forma, z1, z2;
uniform sampler2D lisa1, lisa2, lisa3, poros; // la lupa usa fotos sin grano y una textura de poros propia
uniform vec4 a0, a1;            // resequedad, brillo, rojez, manchas (antes y después)
uniform vec2 linea;             // líneas de expresión (antes y después)
uniform float barrido, luzB;    // escaneo
uniform vec3 luz; uniform vec2 giro;
uniform vec3 zonaA; uniform vec2 zonaB; uniform float t;
uniform vec4 lente;             // centro en la foto, radio en pixeles, aumento
uniform float lodP; uniform vec2 lenteP;            // centro en pixeles
uniform vec4 capa;              // gel, espuma, crema, velo
uniform float avance;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
// burbujas: x luz dentro de cada una, y borde
vec2 burbuja(vec2 p){ vec2 i=floor(p), f=fract(p), o=vec2(0.);
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), k=i+g; float r=.22+.36*h(k+5.);
    vec2 d=g+vec2(h(k),h(k+19.))*.8+.1-f; float m=length(d)/r;
    o=max(o, vec2(smoothstep(.55,0.,length(d/r+vec2(-.3,.35))), smoothstep(.62,.92,m)*smoothstep(1.12,.95,m))); }
  return o; }
void main(){
  vec2 u = uv; float fu = max(max(-u.x,u.x-1.),0.); // fuera de la foto: se refleja una franja y el hombro sigue bajando
  if(fu > 0.){ float fr = .1-abs(mod(fu,.2)-.1); u = vec2(u.x<0. ? fr : 1.-fr, u.y-.31*(min(fu,.8)+fr)); }
  vec2 uf = u; float enL = 0., dl = 9.;
  if(lente.z > 0.){ dl = length(gl_FragCoord.xy-lenteP)/lente.z;
    if(dl < 1.){ enL = 1.; u = lente.xy + (uf-lente.xy)/lente.w*(1.+.12*pow(dl,4.)); } }
  vec3 b = enL>.5 ? textureLod(lisa1,u,0.).rgb : texture(base,u).rgb, z = texture(z2,u).rgb, zz = texture(z1,u).rgb;
  float sk = z.b;
  float corte = u.y + (prof-.6)*.10;
  float r = smoothstep(barrido+.012, barrido-.012, corte);
  vec4 a = mix(a0,a1,r); float li = mix(linea.x,linea.y,r);
  vec3 bs = enL>.5 ? textureLod(lisa2,u,0.).rgb : texture(seca,u).rgb, bg = enL>.5 ? textureLod(lisa3,u,0.).rgb : texture(grasa,u).rgb;
  vec3 c = b + (bs-b)*a.x*1.15 + (bg-b)*a.y;
  vec3 f = texture(piel,u).rgb;
  c *= 1. - a.z*f.r*vec3(.05,.40,.42);
  c *= 1. - a.w*f.g*vec3(.27,.45,.62);
  vec2 e = vec2(1./1080.,1./1350.);
  float gx = texture(piel,u+vec2(e.x,0)).b-texture(piel,u-vec2(e.x,0)).b;
  float gy = texture(piel,u+vec2(0,e.y)).b-texture(piel,u-vec2(0,e.y)).b;
  c *= 1. - li*f.b*vec3(.2,.30,.34);
  c *= 1. - clamp((gy*.8+gx*.45)*li,-.07,.22);
  // poros: detalle fino de la foto, más marcado dentro de la lente
  float l1 = dot(b,vec3(.33)), l2 = dot(textureLod(base,u,2.6).rgb,vec3(.33)), det = l1-l2;
  vec3 po = vec3(0.);
  if(enL>.5){ det = 0.; vec2 q = u*vec2(1080.,1350.)/150.;
    vec3 p1 = textureLod(poros,q,lodP).rgb, p2 = textureLod(poros,mat2(.8,.6,-.6,.8)*q*.73+.37,lodP).rgb; float mz = smoothstep(.35,.65,n(u*vec2(9.,11.)));
    po = mix(p1,p2,mz); po.xy -= .5; po *= sk*(1.-texture(piel,u).b*li)*(.75+.35*a.y+.2*a.x);
    c *= 1. - po.z*vec3(.15,.23,.24); }
  c += det*sk*.25;
  // luz que sigue al cursor
  vec2 nn = texture(forma,u).gb*2.-1.;
  vec3 N = normalize(vec3(nn, sqrt(max(.04,1.-dot(nn,nn)))));
  float cy=cos(giro.x), sy=sin(giro.x);
  vec3 R = normalize(vec3(N.x*cy+N.z*sy, N.y - giro.y*N.z, -N.x*sy+N.z*cy));
  R = normalize(R+vec3(po.xy*.56,0.));
  vec3 L = normalize(luz), L0 = normalize(vec3(-.25,.35,1.));
  float fg = smoothstep(.12,.3,prof);
  c *= 1. + fg*max(smoothstep(0.,.14,length(nn)),enL)*.42*clamp(dot(R,L)-dot(N,L0),-.55,.45);
  // brillo vivo
  vec3 H = normalize(L+vec3(0,0,1)); vec3 P = normalize(R+vec3(det*2.2, det*1.6, 0.));
  float s = max(dot(P,H),0.); vec3 zs = textureLod(z1,u,5.).rgb, zt = textureLod(z2,u,5.).rgb; float T = clamp(zs.r*1.1+zs.b*2.+zt.g*.9+zt.r*.5,0.,1.);
  float sp = pow(s,26.)*.34+pow(s,120.)*.6;
  c += sk*sp*a.y*T*vec3(.34,.31,.28);
  // capas de producto: cubren desde el centro hacia afuera
  float dc = length((u-vec2(.5,.47))*vec2(1.5,1.)) + (n(u*14.)-.5)*.05;
  float cu = smoothstep(avance, avance-.05, dc)*sk; float bo = cu*smoothstep(avance-.09, avance-.01, dc);
  if(capa.y > .01){ // espuma: velo de espesor suave con burbujas de dos tamaños
    float gr = n(u*vec2(9,11))*.55 + n(u*vec2(21,26)+7.)*.3 + n(u*vec2(48,60)+3.)*.15;
    vec2 b1 = burbuja(u*vec2(120,150)), b2 = burbuja(u*vec2(215,269)+40.);
    float esp = smoothstep(.22,.62,gr);
    vec3 fo = vec3(.965,.945,.93) + (b1.x*.06+b2.x*.05) - (b1.y*.05+b2.y*.04);
    c = mix(c, fo, cu*capa.y*clamp(.40+.44*esp+.08*b1.x,0.,.86)); }
  c = mix(c, vec3(1.,.96,.93), cu*capa.z*(.34+.12*n(u*vec2(40,9))));
  c = mix(c, c*1.06+vec3(.035,.022,.012), cu*capa.w);
  c += cu*(capa.x*(pow(s,16.)*.26+sp*.42) + capa.w*pow(s,12.)*.14 + capa.z*pow(s,20.)*.12);
  c += bo*max(max(capa.x,capa.y),max(capa.z,capa.w))*.10;
  // zona elegida: contorno fino y un toque de luz
  float zo = dot(zz,zonaA)+dot(z.rg,zonaB);
  float ed = smoothstep(.30,.42,zo)*smoothstep(.62,.48,zo);
  c += vec3(1.,.93,.86)*(ed*.36*(.8+.2*sin(t*2.6)) + smoothstep(.4,1.,zo)*.05);
  // línea de escaneo
  float q = abs(corte-barrido);
  float malla = smoothstep(.93,1.,sin(u.x*340.))+smoothstep(.93,1.,sin(corte*430.));
  c += luzB*fg*(vec3(1.,.9,.84)*exp(-q*q*26000.)*.75 + vec3(1.,.78,.72)*exp(-max(0.,barrido-corte)*22.)*step(corte,barrido)*(.10+malla*.10)*(sk*.8+.2));
  if(lente.z>0.){ float px=fwidth(dl); c = mix(c, vec3(.984,.969,.949), smoothstep(1.+px*4.,1.+px*3.,dl)*smoothstep(1.-px,1.,dl)); c *= 1.-.28*smoothstep(1.16,1.,dl)*step(1.+px*3.,dl); }
  o = vec4(c,1.);
}`;

async function Cara(cv, quien = 'm', base = 'skincare/img/') {
  const gl = cv.getContext('webgl2', { antialias: true, alpha: false });
  if (!gl) throw new Error('sin webgl2');
  const nom = ['base.jpg', 'seca.jpg', 'grasa.jpg', 'piel.jpg', 'forma.png', 'zonas1.jpg', 'zonas2.jpg', 'lisa1.jpg', 'lisa2.jpg', 'lisa3.jpg'];
  const baja = async f => { const r = await fetch(base + f); if (!r.ok) throw new Error(f); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' }); };
  // cada persona es una carpeta con los mismos mapas: m (mujer) y h (hombre)
  const caras = {}, trae = q => caras[q] ||= Promise.all(nom.map(f => baja(q + '/' + f)));
  const [im, poros] = await Promise.all([trae(quien), baja('poros.jpg')]);
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  const U = {}; for (let i = 0, k = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i < k; i++) { const a = gl.getActiveUniform(pr, i); U[a.name] = gl.getUniformLocation(pr, a.name); }
  const tex = ['base', 'seca', 'grasa', 'piel', 'forma', 'z1', 'z2', 'lisa1', 'lisa2', 'lisa3', 'poros'].map((u, i) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U[u], i);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, u === 'poros' ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return t;
  });
  const sube = (i, m) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); gl.generateMipmap(gl.TEXTURE_2D); };
  sube(10, poros);
  // mapa de profundidad en memoria, para ubicar los puntos de las zonas
  const c2 = document.createElement('canvas'); c2.width = 108; c2.height = 135;
  const x2 = c2.getContext('2d', { willReadFrequently: true });   let pd;
  const pon = im => { im.forEach((m, i) => sube(i, m)); x2.drawImage(im[4], 0, 0, 108, 135); pd = x2.getImageData(0, 0, 108, 135).data; };
  pon(im);
  const profundo = (x, y) => pd[(Math.min(134, y * 135 | 0) * 108 + Math.min(107, x * 108 | 0)) * 4] / 255;
  const NX = 180, NY = 225, v = new Float32Array((NX + 1) * (NY + 1) * 2), ix = new Uint32Array(NX * NY * 6);
  for (let y = 0, k = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) { v[k++] = x / NX; v[k++] = y / NY; }
  for (let y = 0, k = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const a = y * (NX + 1) + x, b = a + NX + 1; ix.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);

  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), HONDO = .36;
  const S = { lp: [.5, .5], g: [0, 0], gm: [0, 0], z: 1, zm: 1, c: [0, 0], cm: [0, 0], L: [-.25, .35], Lm: [-.25, .35], toque: -1e9,
    a0: [0, 0, 0, 0], a1: [0, 0, 0, 0], l: [0, 0], bar: 1.3, barT: 0, zo: [0, 0, 0, 0, 0], zom: [0, 0, 0, 0, 0],
    len: null, lr: 0, capa: [0, 0, 0, 0], capaT: 0, av: 2 };
  let W = 1, H = 1, vis = true, cb = null, last = 0, pide = 0;
  // encuadre: la foto cubre el lienzo y la cara queda al centro
  const enc = () => { const r = W / H; return Math.max(2.24, 2 * r / .8 * .9); };
  const vista = () => { const k = enc() * S.z, maxY = Math.max(0, .5 - 1.06 / k), cy0 = Math.max(-maxY, Math.min(maxY, .04));
    return { ex: k * H / W, ey: k, cx: S.c[0], cy: cy0 + S.c[1] }; };
  const proy = (x, y) => { const q = [(x - .5) * .8, .48 - y, (profundo(x, y) - .62) * HONDO + .06], [a, b] = S.g;
    const X = q[0] * Math.cos(a) + q[2] * Math.sin(a), Z = -q[0] * Math.sin(a) + q[2] * Math.cos(a), Y = q[1] * Math.cos(b) - Z * Math.sin(b), Z2 = q[1] * Math.sin(b) + Z * Math.cos(b) - .06, w = 1 - Z2 / 2.2, V = vista();
    return [((X - V.cx) * V.ex / w * .5 + .5), (.5 - (Y + .02 - V.cy) * V.ey / w * .5)]; };
  const inversa = (sx, sy) => { let x = .5, y = .5; for (let i = 0; i < 14; i++) { const p = proy(x, y), V = vista(); x += (sx - p[0]) * 2 / V.ex / .8 * .9; y += (sy - p[1]) * 2 / V.ey * .9; x = Math.max(0, Math.min(1, x)); y = Math.max(0, Math.min(1, y)); } return [x, y]; };
  const suave = x => x * x * (3 - 2 * x);
  function pinta(T) {
    pide = 0; const dt = Math.min(.05, (T - last) / 1000 || .016); last = T; const q = quieto.matches, k = q ? 1 : 1 - Math.exp(-dt * 6);
    if (!q && T - S.toque > 2200) { S.gm = [Math.sin(T / 2300) * .17 * (S.z > 1.2 ? .4 : 1), Math.sin(T / 3100) * .05]; S.Lm = [Math.sin(T / 2300 + .6) * .8, .35]; }
    for (const [a, b] of [[S.g, S.gm], [S.c, S.cm], [S.L, S.Lm], [S.zo, S.zom]]) for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * k;
    S.z += (S.zm - S.z) * k * .8; S.lr += ((S.len ? 1 : 0) - S.lr) * k;
    let bar = 1.3, lb = 0; if (S.barT) { const e = q ? 1 : (T - S.barT) / 1500; if (e >= 1) { S.barT = 0; S.a0 = S.a1.slice(); S.l[0] = S.l[1]; } else { bar = .08 + suave(e) * .75; lb = Math.sin(Math.PI * Math.min(1, e * 1.02)) ** .5 || 0; } }
    let cp = [0, 0, 0, 0], av = 2; if (S.capaT) { const e = (T - S.capaT) / 1000; av = q ? 2 : Math.min(2, .02 + e * .5); const f = e < 2.6 || q ? 1 : Math.max(.2, 1 - (e - 2.6) / 1.6); cp = S.capa.map((x, i) => x * (i === 1 && !q ? Math.max(0, 1 - Math.max(0, e - 2.8) / 1.2) : f)); }
    const V = vista(); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.835, .682, .659, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(U.giro, S.g[0], S.g[1]); gl.uniform2f(U.esc, V.ex, V.ey); gl.uniform2f(U.centro, V.cx, V.cy); gl.uniform1f(U.hondo, HONDO);
    gl.uniform4fv(U.a0, S.a0); gl.uniform4fv(U.a1, S.a1); gl.uniform2fv(U.linea, S.l); gl.uniform1f(U.barrido, bar); gl.uniform1f(U.luzB, lb);
    gl.uniform3f(U.luz, S.L[0], S.L[1], 1); gl.uniform3f(U.zonaA, S.zo[0], S.zo[1], S.zo[2]); gl.uniform2f(U.zonaB, S.zo[3], S.zo[4]); gl.uniform1f(U.t, q ? 0 : T / 1000);
    gl.uniform1f(U.lodP, Math.max(0, Math.log2(768 / 150 * 1350 * 2 / (V.ey * cv.height) / 2.3)));
    const le = S.len || S.lu || [.5, .5]; gl.uniform4f(U.lente, le[0], le[1], S.lr > .02 ? Math.min(cv.width, cv.height) * .17 * S.lr : 0, 2.3); gl.uniform2f(U.lenteP, S.lp[0] * cv.width, (1 - S.lp[1]) * cv.height); gl.uniform4fv(U.capa, cp); gl.uniform1f(U.avance, av);
    gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_INT, 0); cb && cb(proy); if (vis && !q) sig();
  }
  const sig = () => { if (!pide) pide = requestAnimationFrame(pinta); };
  const mide = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width || 1; H = r.height || 1; cv.width = W * d; cv.height = H * d; sig(); };
  const ro = new ResizeObserver(mide); ro.observe(cv); mide();
  const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; vis && sig(); }); io.observe(cv);
  quieto.addEventListener('change', sig);
  return {
    piel(a, l, animar = true) { S.a0 = S.barT ? S.a1.slice() : S.a0; S.l[0] = S.barT ? S.l[1] : S.l[0]; S.a1 = a; S.l[1] = l; if (animar) S.barT = performance.now(); else { S.a0 = a.slice(); S.l[0] = l; } sig(); },
    mira(x, y) { S.toque = performance.now(); S.gm = [(x - .5) * .46, (y - .5) * .22]; S.Lm = [(x - .5) * 2.4, (.5 - y) * 1.8 + .1]; sig(); },
    zona(i, x = .5, y = .5) { S.zom = [0, 0, 0, 0, 0]; if (i >= 0) { S.zom[i] = 1; S.zm = 1.42; S.cm = [(x - .5) * .8 * .75, (.46 - y) * .8]; } else { S.zm = 1; S.cm = [0, 0]; } sig(); },
    lente(x, y) { if (x == null) { S.lu = S.len; S.len = null; } else { S.len = inversa(x, y); S.lp = [x, y]; } sig(); },
    capa(c) { if (c) { S.capa = c; S.capaT = performance.now(); } else S.capaT = 0; sig(); },
    async persona(q) { const im = await trae(q); pon(im); sig(); },
    cuadro(f) { cb = f; sig(); }, _S: S
  };
}
