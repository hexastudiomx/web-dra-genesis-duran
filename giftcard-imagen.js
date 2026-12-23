/* Dibuja la giftcard (diseño 3, línea fina) como imagen PNG.
   La usan la web (vista previa que comparte el cliente) y giftcard-oficial.html (la que manda la clínica).
   GDGiftcard.draw({monto:1000, para:'', de:'', modo:'previa'|'oficial', vigencia:'18 jun 2027', folio:'GIFT-0001'}) -> Promise<canvas> */
(function () {
  var W = 1712, H = 1080, R = 40;
  var VINO = '#5A2F3D', DUST = '#EBC5CE', IVORY = '#FFFDF9';
  var logoP = null;

  function loadLogo() {
    if (logoP) return logoP;
    logoP = new Promise(function (ok) {
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = function () { ok(null); };
      im.src = 'img/logo-horizontal-tinta.svg?v=2';
    });
    return logoP;
  }
  function fonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(['200 100px Montserrat', '400 40px Montserrat', '500 40px Montserrat'].map(function (f) {
      return document.fonts.load(f);
    })).catch(function () {});
  }
  function fmt(n) { return '$' + Number(n).toLocaleString('en-US'); }
  function spaced(ctx, txt, x, y, track) {
    for (var i = 0; i < txt.length; i++) { ctx.fillText(txt[i], x, y); x += ctx.measureText(txt[i]).width + track; }
  }
  function fit(ctx, txt, max) {
    if (ctx.measureText(txt).width <= max) return txt;
    while (txt.length > 1 && ctx.measureText(txt + '…').width > max) txt = txt.slice(0, -1);
    return txt.trim() + '…';
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function draw(o) {
    o = o || {};
    return Promise.all([loadLogo(), fonts()]).then(function (res) {
      var logo = res[0];
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d');

      // Fondo vino con degradado y luz abajo a la derecha
      roundRect(x, 0, 0, W, H, R); x.save(); x.clip();
      var g = x.createLinearGradient(0, 0, W * 0.45, H * 1.2);
      g.addColorStop(0, VINO); g.addColorStop(1, '#4C2733');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      var rg = x.createRadialGradient(W, H, 0, W, H, W * 0.8);
      rg.addColorStop(0, 'rgba(112,64,79,.9)'); rg.addColorStop(1, 'rgba(112,64,79,0)');
      x.fillStyle = rg; x.fillRect(0, 0, W, H);

      // Isotipo grande en línea fina
      var cx = W * 0.915, cy = H * 0.532, r = W * 0.366;
      x.strokeStyle = DUST; x.globalAlpha = 0.55; x.lineWidth = 3.2; x.lineJoin = 'miter';
      x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
      x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx, cy); x.moveTo(cx - r, cy); x.lineTo(cx, cy); x.lineTo(cx, cy + r); x.stroke();
      x.globalAlpha = 1;

      var L = W * 0.065;
      // Logo en blanco
      if (logo) {
        var lh = W * 0.084, lw = lh * (logo.naturalWidth / logo.naturalHeight || 4.6);
        var off = document.createElement('canvas'); off.width = Math.ceil(lw); off.height = Math.ceil(lh);
        var ox = off.getContext('2d'); ox.drawImage(logo, 0, 0, lw, lh);
        ox.globalCompositeOperation = 'source-in'; ox.fillStyle = IVORY; ox.fillRect(0, 0, lw, lh);
        x.globalAlpha = 0.95; x.drawImage(off, L, H * 0.091); x.globalAlpha = 1;
      }

      x.textBaseline = 'alphabetic';
      // GIFTCARD
      x.fillStyle = DUST; x.font = '500 ' + Math.round(W * 0.021) + 'px Montserrat, Arial, sans-serif';
      spaced(x, 'GIFTCARD', L, H * 0.35, W * 0.011);
      // Monto
      x.fillStyle = IVORY; x.font = '200 ' + Math.round(W * 0.12) + 'px Montserrat, Arial, sans-serif';
      x.fillText(o.monto ? fmt(o.monto) : 'Desde $500', L, H * 0.538);
      // Vigencia o aviso de activación
      x.fillStyle = DUST; x.font = '400 ' + Math.round(W * 0.028) + 'px Montserrat, Arial, sans-serif';
      if (o.modo === 'oficial') {
        x.fillText('Válida hasta el ' + (o.vigencia || ''), L, H * 0.638);
        x.font = '500 ' + Math.round(W * 0.019) + 'px Montserrat, Arial, sans-serif';
        spaced(x, 'FOLIO ' + (o.folio || ''), L, H * 0.695, W * 0.008);
      } else {
        x.fillText('Se activa al confirmar tu pago', L, H * 0.638);
      }
      // Para / De
      var rows = [];
      if (o.para) rows.push(['PARA', o.para]);
      if (o.de) rows.push(['DE', o.de]);
      var y0 = rows.length === 2 ? H * 0.826 : H * 0.897;
      if (!rows.length) {
        x.fillStyle = IVORY; x.font = '400 ' + Math.round(W * 0.026) + 'px Montserrat, Arial, sans-serif';
        x.fillText('Un regalo para ti', L, H * 0.897);
      }
      rows.forEach(function (rw, i) {
        var y = y0 + i * H * 0.071;
        x.fillStyle = DUST; x.font = '500 ' + Math.round(W * 0.019) + 'px Montserrat, Arial, sans-serif';
        spaced(x, rw[0], L, y, W * 0.009);
        x.fillStyle = IVORY; x.font = '400 ' + Math.round(W * 0.028) + 'px Montserrat, Arial, sans-serif';
        x.fillText(fit(x, rw[1], W * 0.5), W * 0.185, y);
      });
      x.restore();
      return c;
    });
  }

  function toBlob(c) {
    return new Promise(function (ok) { c.toBlob(ok, 'image/png'); });
  }
  // Comparte la imagen (celular) o la descarga (computadora)
  function shareOrDownload(c, name, text) {
    return toBlob(c).then(function (b) {
      var f = new File([b], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        return navigator.share({ files: [f], text: text || '' }).then(function () { return 'share'; }).catch(function () { return 'cancel'; });
      }
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      return 'download';
    });
  }
  window.GDGiftcard = { draw: draw, shareOrDownload: shareOrDownload };
})();
