/* =========================================================
   Feminario · Club 365 — "¿Qué te duele?"
   CONFIGURACIÓN EDITABLE
   Todo lo que cambie con el tiempo (precio, cuotas, links,
   supuestos de las simulaciones) se edita SOLO aquí.
   ========================================================= */
window.CONFIG = {
  club: {
    nombre: "Club 365",
    cohorte: "Tercera cohorte · Ene – Dic 2027",
    precioUSD: 777,                 // precio que se muestra en la llamada
    precioAntesUSD: 897,            // precio tachado (etapa actual del pitch). Pon null para ocultarlo
    cuotas: [                       // opciones de pago en cuotas
      { n: 3, valorUSD: 275 },
      { n: 6, valorUSD: 145 },
      { n: 12, valorUSD: 80 }
    ],
    linkPago: "",                   // link para separar el cupo (si está vacío, el botón se oculta)
    linkWhatsApp: ""                // link de WhatsApp del equipo (opcional)
  },

  /* Supuestos por defecto de las simulaciones.
     La vendedora los puede ajustar en la llamada (botón ⚙️),
     pero aquí quedan los valores con los que abre la página. */
  supuestos: {
    trm: 4000,                      // pesos colombianos por 1 USD
    inflacion: 5,                   // % anual
    rentabilidad: 9,                // % efectivo anual de referencia para una inversión diversificada
    tasaTarjeta: 28,                // % efectivo anual de referencia de una tarjeta de crédito
    tasaAhorro: 1                   // % efectivo anual de una cuenta de ahorros tradicional
  },

  testimonios: {
    ana:   { texto: "Me siento tan entusiasmada y empoderada. No es la inversión más grande del mundo, pero para mí es un gran paso.", autora: "Ana María", sobre: "Sobre su primera inversión" },
    nicol: { texto: "Mi cita financiera sería un momento solo para mí: una mini charla financiera conmigo misma, pero con ayuda.", autora: "Nicol", sobre: "Sobre su cita de autocuidado financiero" },
    may:   { texto: "Aprendí que necesito un propósito claro para mis metas. Mi relación con el dinero también nace desde la pasión.", autora: "May", sobre: "Sobre definir sus metas" },
    karen: { texto: "Me siento orgullosa de haber dado el paso y confiar en mí. Gracias por este espacio seguro.", autora: "Karen", sobre: "Sobre unirse a la comunidad" }
  }
};
