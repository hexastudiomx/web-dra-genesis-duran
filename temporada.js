/* SECCIÓN DE TEMPORADA DE INICIO
   La página elige sola la estación según la fecha y se repite cada año.

   Para cambiar algo, edita solo lo que está entre comillas:
   - desde / hasta: mes-día. "12-01" es 1 de diciembre. Una fila también puede tener sus propias fechas.
   - foto: la ruta de una imagen dentro de la carpeta img. encuadre: qué parte de la foto se ve.
   - icono: "flor", "sol", "hoja" o "copo".
   - fondo: el color del cuadro de texto.
   - **texto** se ve resaltado.
   - enlace: "#skincare", "#tienda" (giftcards), "#paquetes" o la ficha de un tratamiento.

   Para ver una estación antes de su fecha, agrega ?temporada=verano al final de la dirección de la página. */

window.TEMPORADAS = [
  {
    nombre: "primavera",
    desde: "03-01",
    hasta: "05-31",
    icono: "flor",
    fondo: "#F8E3E8",
    titulo: "Tu piel en primavera",
    texto: "Cambia el clima y cambia lo que tu piel necesita. Es momento de **renovar tu rutina** y empezar con la piel fresca.",
    foto: "img/pro/bio.jpg",
    encuadre: "28% 60%",
    filas: [
      { titulo: "Limpieza facial", texto: "Empieza la estación con la piel limpia", enlace: "#d-limpiezas" },
      { titulo: "Peelings", texto: "Una renovación suave, guiada por la doctora", enlace: "#d-peelings" },
      { titulo: "Giftcard para mamá", texto: "Consiéntela este 10 de mayo", enlace: "#tienda", desde: "04-15", hasta: "05-10" }
    ]
  },
  {
    nombre: "verano",
    desde: "06-01",
    hasta: "08-31",
    icono: "sol",
    fondo: "#FAEBDC",
    titulo: "Tu piel en verano",
    texto: "Con más sol, tu piel necesita más cuidado. Es momento de **protegerla todos los días**, incluso cuando está nublado.",
    foto: "img/pro/skinb.jpg",
    encuadre: "50% 50%",
    filas: [
      { titulo: "Bloqueadores", texto: "Te ayudamos a elegir el ideal para tu piel", enlace: "#skincare" },
      { titulo: "Skinbooster", texto: "Hidratación profunda con la doctora", enlace: "#d-skinbooster" },
      { titulo: "Limpieza facial", texto: "Retira el sudor y los restos de protector", enlace: "#d-limpiezas" }
    ]
  },
  {
    nombre: "otoño",
    desde: "09-01",
    hasta: "11-30",
    icono: "hoja",
    fondo: "#F3E2D9",
    titulo: "Tu piel en otoño",
    texto: "Después del verano, tu piel se puede ver apagada o con manchas. Es momento de **retomar su cuidado** con calma.",
    foto: "img/pro/depilacion.jpg",
    encuadre: "50% 50%",
    filas: [
      { titulo: "Tratamiento de manchas", texto: "La doctora valora tu piel y te da un plan", enlace: "#d-tratamiento-de-manchas" },
      { titulo: "Depilación láser", texto: "Con menos sol, es buen momento para empezar", enlace: "#depilacion" },
      { titulo: "Masajes", texto: "Una pausa para cerrar bien el año", enlace: "#d-masajes" }
    ]
  },
  {
    nombre: "invierno",
    desde: "12-01",
    hasta: "02-29",
    icono: "copo",
    fondo: "#EFEBF1",
    titulo: "Tu piel en invierno",
    texto: "El frío también se nota en tu piel; se puede ver opaca, áspera y sentirse tirante. Es momento de **hidratarla a fondo**.",
    foto: "img/pro/pdrn.jpg",
    encuadre: "40% 50%",
    filas: [
      { titulo: "Skincare para el frío", texto: "Limpia, hidrata y protege todos los días", enlace: "#skincare" },
      { titulo: "Skinbooster", texto: "Hidratación profunda con la doctora", enlace: "#d-skinbooster" },
      { titulo: "Giftcards para Navidad y Reyes", texto: "Regala algo que sí va a disfrutar, desde $500", enlace: "#tienda", desde: "12-01", hasta: "01-06" }
    ]
  }
];
