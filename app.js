/* Feminario · Club 365 — "¿Qué te duele?"  ·  lógica de la página */
(function () {
  "use strict";
  const C = window.CONFIG;
  const S = Object.assign({}, C.supuestos);          // supuestos editables en la llamada
  const state = { moneda: "COP", dolor: null, valores: {}, llamada: false };

  try { state.llamada = localStorage.getItem("f365_llamada") === "1"; } catch (e) {}

  /* ---------- utilidades ---------- */
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const mensual = (ea) => Math.pow(1 + ea / 100, 1 / 12) - 1;
  const fvAportes = (m, ea, meses) => { const i = mensual(ea); return i === 0 ? m * meses : m * (Math.pow(1 + i, meses) - 1) / i; };
  const aCOP = (v) => state.moneda === "COP" ? v : v * S.trm;          // valor en moneda actual -> COP
  const deCOP = (v) => state.moneda === "COP" ? v : v / S.trm;         // COP -> moneda actual
  const precio = () => state.moneda === "COP" ? C.club.precioUSD * S.trm : C.club.precioUSD;
  const usd = (v) => state.moneda === "COP" ? v * S.trm : v;

  function money(v, compacto) {
    const neg = v < 0; v = Math.abs(v);
    let txt;
    if (state.moneda === "COP") {
      if (compacto && v >= 1e6) txt = "$" + (v / 1e6).toLocaleString("es-CO", { maximumFractionDigits: v >= 1e8 ? 0 : 1 }) + " M";
      else txt = "$" + Math.round(v).toLocaleString("es-CO");
    } else {
      txt = "US$" + Math.round(v).toLocaleString("es-CO");
    }
    return (neg ? "−" : "") + txt;
  }
  const meses2txt = (m) => {
    if (!isFinite(m)) return "nunca";
    const a = Math.floor(m / 12), r = Math.round(m % 12);
    if (a === 0) return r + (r === 1 ? " mes" : " meses");
    if (r === 0) return a + (a === 1 ? " año" : " años");
    return a + (a === 1 ? " año" : " años") + " y " + r + (r === 1 ? " mes" : " meses");
  };

  /* ---------- simulador de deuda ---------- */
  function pagarDeuda(saldo, ea, cuota) {
    const i = mensual(ea); let meses = 0, intereses = 0;
    if (cuota <= saldo * i) return { meses: Infinity, intereses: Infinity };
    while (saldo > 0.5 && meses < 1200) {
      const int = saldo * i; intereses += int; saldo = saldo + int - cuota; meses++;
    }
    return { meses, intereses };
  }

  /* =========================================================
     LOS DOLORES
     Cada uno: botón, cita, entradas, cálculo y cómo ayuda el Club.
     Montos por defecto en COP (se convierten si eliges USD).
     ========================================================= */
  const DOLORES = [
    {
      id: "invertir", img: "assets/st-hongo.png", color: "#DFF3AF", forma: "forma-estrella-morada.png",
      boton: "Mi plata está quieta y no sé invertir",
      cita: "“Quiero invertir, pero no sé por dónde empezar ni en quién confiar.”",
      titulo: "Tu plata quieta también te está costando",
      entradas: [
        { id: "m", label: "¿Cuánto ahorras al mes?", tipo: "money", def: 500000, min: 50000, max: 5000000, step: 50000 },
        { id: "a", label: "¿Durante cuántos años?", tipo: "anos", def: 5, min: 1, max: 20, step: 1 }
      ],
      calcular(v) {
        const n = v.a * 12;
        const quieta = fvAportes(v.m, S.tasaAhorro, n);
        const invertida = fvAportes(v.m, S.rentabilidad, n);
        const gana = invertida - quieta;
        const perdidaInfl = quieta - quieta / Math.pow(1 + S.inflacion / 100, v.a / 2);
        const quiebre = anoQuiebre((a) => fvAportes(v.m, S.rentabilidad, a * 12) - fvAportes(v.m, S.tasaAhorro, a * 12));
        return {
          valor: gana,
          etiqueta: "lo que puede crecer tu plata si aprendes a invertirla",
          filas: [
            ["Ahorrando en una cuenta (" + S.tasaAhorro + "% EA)", money(quieta)],
            ["Invirtiendo con método (" + S.rentabilidad + "% EA de referencia)", money(invertida), "verde"],
            ["Poder de compra que pierde tu plata quieta por inflación", "≈ " + money(perdidaInfl), "alerta"]
          ],
          quiebre,
          serie: { nombres: ["Plata quieta", "Invirtiendo"], x: (a) => "Año " + a, a: rangoAnos(v.a).map((a) => fvAportes(v.m, S.tasaAhorro, a * 12)), b: rangoAnos(v.a).map((a) => fvAportes(v.m, S.rentabilidad, a * 12)), anos: rangoAnos(v.a) }
        };
      },
      club: ["SheInvest: de ahorradora a inversionista en 10 módulos", "Tu primera inversión, acompañada paso a paso", "Fondos de inversión, ETFs y cómo diversificar", "Emi te da ideas para invertir pensadas para ti"],
      testimonio: "ana",
      guion: {
        pregunta: "¿Qué has hecho hasta hoy con lo que ahorras? ¿Qué te ha frenado para invertir?",
        puente: "Fíjate: no es que te falte plata, es que hoy tu plata no está trabajando para ti. Eso es justo lo que aprendes en SheInvest.",
        cierre: "Si el Club se paga con lo que tu plata empieza a crecer, ¿qué te impediría empezar en enero?"
      }
    },
    {
      id: "deudas", img: "assets/st-reloj.png", color: "#F9E1FF", forma: "forma-sol.png",
      boton: "Las deudas no me dejan respirar",
      cita: "“Pago y pago la tarjeta y siento que la deuda no baja.”",
      titulo: "Los intereses se están quedando con tu plata",
      entradas: [
        { id: "d", label: "¿Cuánto debes hoy?", tipo: "money", def: 15000000, min: 500000, max: 100000000, step: 500000 },
        { id: "t", label: "Tasa de interés (% EA)", tipo: "pct", def: null, defDe: "tasaTarjeta", min: 5, max: 45, step: 0.5 },
        { id: "c", label: "¿Cuánto pagas al mes?", tipo: "money", def: 550000, min: 50000, max: 10000000, step: 50000 },
        { id: "x", label: "Abono extra al ordenar tu presupuesto", tipo: "money", def: 250000, min: 0, max: 5000000, step: 50000, ayuda: "Lo que liberas cuando sabes en qué se te va la plata" }
      ],
      calcular(v) {
        const hoy = pagarDeuda(v.d, v.t, v.c);
        const club = pagarDeuda(v.d, v.t, v.c + v.x);
        if (!isFinite(hoy.intereses)) {
          return {
            valor: isFinite(club.intereses) ? NaN : NaN, alerta: true,
            etiqueta: "con esa cuota la deuda nunca se termina de pagar",
            filas: [
              ["Intereses de este mes", money(v.d * mensual(v.t)), "alerta"],
              ["Tu cuota mensual", money(v.c)],
              isFinite(club.meses) ? ["Con el abono extra terminas en", meses2txt(club.meses), "verde"] : ["Necesitas un plan para salir de esta deuda", "Hablemos 💜", "verde"]
            ]
          };
        }
        return {
          valor: hoy.intereses - club.intereses,
          etiqueta: "lo que te ahorras en intereses con un plan para salir de deudas",
          filas: [
            ["Así como vas: terminas de pagar en", meses2txt(hoy.meses)],
            ["Intereses que le pagas al banco", money(hoy.intereses), "alerta"],
            ["Con un plan y abono extra: terminas en", meses2txt(club.meses), "verde"],
            ["Tiempo que le ganas a la deuda", meses2txt(hoy.meses - club.meses), "verde"]
          ],
          serie: serieDeuda(v.d, v.t, v.c, v.x, hoy.meses)
        };
      },
      club: ["Módulo «Qué es la deuda: mujeres y crédito»", "Módulo «Datacrédito y salir de deudas»", "Tu presupuesto para liberar plata cada mes", "Emi te recuerda tus pagos para que no se te pase ninguno"],
      testimonio: "karen",
      guion: {
        pregunta: "¿Cuántas deudas tienes hoy y cuál es la que más te pesa?",
        puente: "Lo que más duele no es la deuda, son los intereses. Con un plan, esa plata deja de irse al banco y empieza a quedarse contigo.",
        cierre: "Lo que te ahorras en intereses es más de lo que inviertes en el Club. ¿Lo hacemos juntas?"
      }
    },
    {
      id: "finmes", img: "assets/st-laptop.png", color: "#C2CBFF", forma: "forma-estrella.png",
      boton: "Llega fin de mes y no sé en qué se me fue",
      cita: "“Gano bien, pero a fin de mes no me queda nada y no entiendo por qué.”",
      titulo: "Tus gastos hormiga también suman",
      entradas: [
        { id: "i", label: "¿Cuánto te entra al mes?", tipo: "money", def: 4000000, min: 500000, max: 50000000, step: 100000 },
        { id: "p", label: "¿Qué % se te va sin darte cuenta?", tipo: "pct", def: 10, min: 3, max: 30, step: 1, ayuda: "Domicilios, suscripciones, antojos, compras de impulso…" },
        { id: "a", label: "Si lo recuperas e inviertes durante…", tipo: "anos", def: 3, min: 1, max: 15, step: 1 }
      ],
      calcular(v) {
        const fuga = v.i * v.p / 100;
        const valor = fvAportes(fuga, S.rentabilidad, v.a * 12);
        const quiebre = anoQuiebre((a) => fvAportes(fuga, S.rentabilidad, a * 12));
        return {
          valor,
          etiqueta: "lo que construyes si esa plata deja de escaparse",
          filas: [
            ["Plata que se te escapa al mes", money(fuga), "alerta"],
            ["Al año", money(fuga * 12), "alerta"],
            ["Recuperada e invertida en " + v.a + (v.a === 1 ? " año" : " años"), money(valor), "verde"]
          ],
          quiebre,
          serie: { nombres: ["Se escapa", "Recuperada e invertida"], x: (a) => "Año " + a, anos: rangoAnos(v.a), a: rangoAnos(v.a).map(() => 0), b: rangoAnos(v.a).map((a) => fvAportes(fuga, S.rentabilidad, a * 12)) }
        };
      },
      club: ["Radiografía financiera y regla 50/30/20", "Femiapp: tus gastos se registran solos, sin Excel", "Tu resumen mes a mes, explicado y claro", "12 citas financieras para que el hábito no se caiga"],
      testimonio: "nicol",
      guion: {
        pregunta: "Si te pregunto en qué se te fue la plata el mes pasado, ¿podrías decírmelo con números?",
        puente: "No es falta de disciplina: es que nadie nos enseñó a mirar nuestra plata. Con Emi lo ves sin hacer un solo Excel.",
        cierre: "Solo con lo que se te escapa al año pagas el Club y te sobra. ¿Te animas?"
      }
    },
    {
      id: "colchon", img: "assets/st-colchon.png", color: "#FFEAD2", forma: "forma-estrella-naranja.png",
      boton: "Ahorro y siempre aparece un imprevisto",
      cita: "“Empiezo a ahorrar y siempre aparece algo que me saca del plan.”",
      titulo: "Cada imprevisto en la tarjeta te sale el doble",
      entradas: [
        { id: "g", label: "¿Cuánto gastas al mes para vivir?", tipo: "money", def: 3000000, min: 500000, max: 30000000, step: 100000 },
        { id: "e", label: "¿De cuánto es un imprevisto típico?", tipo: "money", def: 3000000, min: 200000, max: 30000000, step: 100000, ayuda: "Una cita médica, el carro, el celular, una reparación…" },
        { id: "n", label: "¿Cuántos imprevistos al año?", tipo: "num", def: 2, min: 1, max: 6, step: 1 },
        { id: "a", label: "Años mirando hacia adelante", tipo: "anos", def: 3, min: 1, max: 10, step: 1 }
      ],
      calcular(v) {
        const i = mensual(S.tasaTarjeta), m = 12;
        const cuota = v.e * i / (1 - Math.pow(1 + i, -m));
        const intUno = cuota * m - v.e;
        const valor = intUno * v.n * v.a;
        return {
          valor,
          etiqueta: "lo que te ahorras en intereses al tener un colchón de emergencia",
          filas: [
            ["Un imprevisto pagado en tarjeta a 12 cuotas te cuesta en intereses", money(intUno), "alerta"],
            ["Tu colchón ideal (3 a 6 meses de gastos)", money(v.g * 3) + " – " + money(v.g * 6), "verde"],
            ["Y lo más valioso", "Dormir tranquila 💜", "verde"]
          ],
          quiebre: anoQuiebre((a) => intUno * v.n * a)
        };
      },
      club: ["Módulo «Fondo para la autonomía»", "Módulo «Ahorro con propósito»", "En 6 meses: un colchón de emergencia sólido", "Retos mensuales de ahorro con otras mujeres"],
      testimonio: "nicol",
      guion: {
        pregunta: "¿Qué pasó la última vez que tuviste un imprevisto? ¿Con qué lo pagaste?",
        puente: "Un imprevisto no te desarma cuando tienes colchón. Construirlo es lo primero que hacemos en el Club.",
        cierre: "¿Te imaginas cerrar el primer semestre con tu colchón listo?"
      }
    },
    {
      id: "metas", img: "assets/ilus-diana.png", color: "#CEA2DD", forma: "forma-destello.png",
      boton: "Tengo metas, pero nunca las cumplo",
      cita: "“Llevo años diciendo que voy a viajar, comprar casa… y no avanzo.”",
      titulo: "Tu meta puede costarte menos de tu bolsillo",
      entradas: [
        { id: "c", label: "¿Cuánto cuesta tu meta?", tipo: "money", def: 30000000, min: 1000000, max: 500000000, step: 1000000, ayuda: "La cuota inicial, el viaje, el estudio…" },
        { id: "a", label: "¿En cuántos años la quieres?", tipo: "anos", def: 4, min: 1, max: 15, step: 1 }
      ],
      calcular(v) {
        const n = v.a * 12;
        const mAhorro = v.c / fvAportes(1, S.tasaAhorro, n);
        const mInv = v.c / fvAportes(1, S.rentabilidad, n);
        const valor = (mAhorro - mInv) * n;
        return {
          valor,
          etiqueta: "lo que pones de menos de tu bolsillo si tu meta crece invirtiendo",
          filas: [
            ["Ahorrando en una cuenta necesitas al mes", money(mAhorro)],
            ["Invirtiendo con un plan necesitas al mes", money(mInv), "verde"],
            ["Diferencia cada mes", money(mAhorro - mInv), "verde"]
          ]
        };
      },
      club: ["Un plan financiero personalizado según tus metas", "Módulo «Relación con el dinero y metas»", "Emi te dice qué hacer para llegar a tu meta", "3 asesorías 1:1 con Andre y Tina para ajustar el plan"],
      testimonio: "may",
      guion: {
        pregunta: "¿Cuál es esa meta que llevas años aplazando? ¿Para cuándo la quieres?",
        puente: "Las metas no se cumplen con fuerza de voluntad, se cumplen con un número, una fecha y alguien que te acompañe.",
        cierre: "Ponle fecha conmigo: ¿empezamos a construirla en enero?"
      }
    },
    {
      id: "retiro", img: "assets/st-poder.png", color: "#DFF3AF", forma: "forma-sol.png",
      boton: "Me preocupa mi pensión y mi futuro",
      cita: "“No sé si voy a tener con qué vivir cuando me pensione.”",
      titulo: "Cada año que esperas te sale caro",
      entradas: [
        { id: "e", label: "¿Cuántos años tienes?", tipo: "num", def: 30, min: 18, max: 60, step: 1 },
        { id: "r", label: "¿A qué edad te quieres retirar?", tipo: "num", def: 60, min: 45, max: 75, step: 1 },
        { id: "m", label: "¿Cuánto podrías invertir al mes?", tipo: "money", def: 300000, min: 50000, max: 5000000, step: 50000 },
        { id: "w", label: "¿Y si esperas para empezar…?", tipo: "anos", def: 5, min: 1, max: 15, step: 1 }
      ],
      calcular(v) {
        const total = Math.max(1, v.r - v.e) * 12;
        const tarde = Math.max(0, total - v.w * 12);
        const ya = fvAportes(v.m, S.rentabilidad, total);
        const despues = fvAportes(v.m, S.rentabilidad, tarde);
        return {
          valor: ya - despues,
          etiqueta: "lo que te cuesta esperar " + v.w + (v.w === 1 ? " año" : " años") + " para empezar",
          filas: [
            ["Si empiezas hoy, a los " + v.r + " tendrías", money(ya), "verde"],
            ["Si empiezas en " + v.w + (v.w === 1 ? " año" : " años"), money(despues), "alerta"],
            ["Brecha pensional de las mujeres", "Hablemos de ella en el Club"]
          ],
          serie: (function () { const tot = Math.max(1, v.r - v.e); const pts = []; for (let k = 0; k <= tot; k += Math.max(1, Math.round(tot / 8))) pts.push(k); if (pts[pts.length - 1] !== tot) pts.push(tot);
            return { nombres: ["Si esperas " + v.w + (v.w === 1 ? " año" : " años"), "Si empiezas hoy"], x: (k) => (v.e + k) + " años", anos: pts, a: pts.map((k) => fvAportes(v.m, S.rentabilidad, Math.max(0, k - v.w) * 12)), b: pts.map((k) => fvAportes(v.m, S.rentabilidad, k * 12)) }; })()
        };
      },
      club: ["Módulo «Brecha pensional y retiro»", "Calculadora de retiro e inversiones", "SheInvest para que tu plata crezca a largo plazo", "Un plan que se ajusta contigo todo el año"],
      testimonio: "karen",
      guion: {
        pregunta: "¿Has hecho la cuenta de con cuánto vas a vivir cuando te retires?",
        puente: "El tiempo es tu mejor aliado al invertir. Cada año que esperas, el interés compuesto trabaja menos para ti.",
        cierre: "El mejor momento para empezar fue hace 5 años. El segundo mejor es este enero."
      }
    },
    {
      id: "tiempo", img: "assets/ilus-rompecabezas.png", color: "#C2CBFF", forma: "forma-molinete.png",
      boton: "No tengo tiempo para organizar mis finanzas",
      cita: "“Entre el trabajo y todo lo demás, nunca saco tiempo para sentarme con mis cuentas.”",
      titulo: "Tu tiempo también es plata",
      entradas: [
        { id: "i", label: "¿Cuánto te entra al mes?", tipo: "money", def: 4000000, min: 500000, max: 50000000, step: 100000 },
        { id: "h", label: "Horas al mes entre extractos, Excel y preocupación", tipo: "horas", def: 6, min: 1, max: 30, step: 1, ayuda: "Sí, el tiempo que pasas estresada pensando en plata también cuenta" },
        { id: "a", label: "Años mirando hacia adelante", tipo: "anos", def: 2, min: 1, max: 10, step: 1 }
      ],
      calcular(v) {
        const hora = v.i / 160;
        const valor = hora * v.h * 12 * v.a;
        return {
          valor,
          etiqueta: "lo que vale el tiempo que hoy se te va en tus cuentas",
          filas: [
            ["Lo que vale una hora tuya", money(hora)],
            ["Horas al año en extractos y Excel", (v.h * 12) + " horas", "alerta"],
            ["Con Femiapp tus gastos se registran solos", "y Emi te explica tu mes ✨", "verde"]
          ],
          quiebre: anoQuiebre((a) => hora * v.h * 12 * a)
        };
      },
      club: ["Femiapp: tus gastos se registran solos, sin Excel", "Tu resumen mes a mes, explicado y claro", "Una cita financiera al mes: un momento solo para ti", "Recordatorios de pagos para no tener que acordarte de todo"],
      testimonio: "nicol",
      guion: {
        pregunta: "¿Cuándo fue la última vez que te sentaste con calma a mirar tu plata?",
        puente: "No necesitas más horas: necesitas un sistema. Emi hace la parte aburrida y tú solo tomas decisiones.",
        cierre: "Una cita al mes contigo misma, acompañada. ¿Te la regalas para 2027?"
      }
    },
    {
      id: "miedo", img: "assets/st-sonar.png", color: "#F9E1FF", forma: "forma-estrella-morada.png",
      boton: "Me da miedo y siento que no es para mí",
      cita: "“Esto de las finanzas no es para mí, me da miedo equivocarme.”",
      titulo: "No es para expertas. Es para ti, acompañada.",
      sinCalculo: true,
      mitos: [
        ["“Para invertir necesitas mucha plata.”", "Puedes empezar con montos pequeños y crecer con el hábito."],
        ["“Invertir es como apostar.”", "Con método, diversificación y metas claras, no es suerte: es estrategia."],
        ["“Eso es para gente que sabe de números.”", "Más de 3.000 mujeres ya aprendieron con nosotras, desde cero."],
        ["“Si me equivoco, lo pierdo todo.”", "Por eso no lo haces sola: 3 asesorías 1:1 y una comunidad que te sostiene."]
      ],
      club: ["Un espacio seguro, sin juicios y entre mujeres", "3 asesorías 1:1 con Andre y Tina, economistas Forbes 30 under 30", "Comunidad de +100K mujeres en 14 países", "12 citas financieras para que nunca vayas sola"],
      testimonio: "ana",
      guion: {
        pregunta: "¿Qué es lo que más miedo te da cuando piensas en tu plata?",
        puente: "Ese miedo es normal: a las mujeres casi nunca nos enseñaron de dinero. Por eso el Club es un espacio seguro.",
        cierre: "No tienes que saber nada para empezar. Solo tienes que decidir no hacerlo sola."
      }
    }
  ];

  function rangoAnos(n) { const out = []; const paso = Math.max(1, Math.ceil(n / 10)); for (let a = 0; a <= n; a += paso) out.push(a); if (out[out.length - 1] !== n) out.push(n); return out; }
  function serieDeuda(d, ea, c, x, mesesHoy) {
    const i = mensual(ea), tot = Math.min(mesesHoy, 240), paso = Math.max(1, Math.ceil(tot / 10));
    const pts = []; for (let m = 0; m <= tot; m += paso) pts.push(m); if (pts[pts.length - 1] !== tot) pts.push(tot);
    const saldo = (cuota, m) => { let sd = d; for (let k = 0; k < m && sd > 0; k++) sd = sd * (1 + i) - cuota; return Math.max(0, sd); };
    return { nombres: ["Así como vas", "Con un plan"], x: (m) => m === 0 ? "Hoy" : (m < 12 ? m + " m" : (m / 12).toFixed(m % 12 ? 1 : 0).replace(".", ",") + " a"), anos: pts, a: pts.map((m) => saldo(c, m)), b: pts.map((m) => saldo(c + x, m)), deuda: true };
  }
  function grafico(sr) {
    if (!sr) return "";
    const W = 520, H = 190, pl = 8, pr = 8, pt = 14, pb = 26;
    const all = sr.a.concat(sr.b), max = Math.max.apply(null, all) || 1, n = sr.anos.length;
    const X = (k) => pl + (W - pl - pr) * (n === 1 ? 0 : k / (n - 1));
    const Y = (v) => pt + (H - pt - pb) * (1 - v / max);
    const linea = (arr) => arr.map((v, k) => (k ? "L" : "M") + X(k).toFixed(1) + " " + Y(v).toFixed(1)).join(" ");
    const area = (arr) => linea(arr) + ` L ${X(n - 1).toFixed(1)} ${H - pb} L ${X(0).toFixed(1)} ${H - pb} Z`;
    const cuantas = Math.min(n, 6), idx = []; for (let q = 0; q < cuantas; q++) idx.push(Math.round(q * (n - 1) / Math.max(1, cuantas - 1)));
    const etiquetas = idx.map((k) => `<text x="${X(k).toFixed(1)}" y="${H - 8}" text-anchor="${k === 0 ? "start" : k === n - 1 ? "end" : "middle"}">${sr.x(sr.anos[k])}</text>`).join("");
    const colB = sr.deuda ? "#3E7F56" : "#F59356", colA = sr.deuda ? "#B24A72" : "#8A90B8";
    return `
      <div class="graf">
        <div class="graf-ley"><span><i style="background:${colA}"></i>${sr.nombres[0]}</span><span><i style="background:${colB}"></i>${sr.nombres[1]}</span></div>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico: ${sr.nombres[0]} frente a ${sr.nombres[1]}">
          <line x1="${pl}" x2="${W - pr}" y1="${H - pb}" y2="${H - pb}" class="eje"/>
          <path d="${area(sr.b)}" fill="${colB}" opacity=".16"/>
          <path d="${linea(sr.a)}" fill="none" stroke="${colA}" stroke-width="3" stroke-dasharray="${sr.deuda ? "0" : "6 6"}" stroke-linecap="round"/>
          <path d="${linea(sr.b)}" fill="none" stroke="${colB}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="${X(n - 1)}" cy="${Y(sr.b[n - 1])}" r="6" fill="${colB}" stroke="#fff" stroke-width="3"/>
          ${etiquetas}
        </svg>
      </div>`;
  }

  function anoQuiebre(fn) {           // primer año en que lo que está en juego supera el precio del Club (en COP)
    const p = C.club.precioUSD * S.trm;
    for (let a = 1; a <= 30; a++) if (fn(a) >= (state.moneda === "COP" ? p : C.club.precioUSD)) return a;
    return null;
  }

  /* ---------- portada ---------- */
  function pintarDolores() {
    $("#dolores").innerHTML = DOLORES.map((d, k) => `
      <button type="button" class="dolor" style="--c:${d.color};--d:${k * 60}ms" data-id="${d.id}">
        <img class="dolor-forma" src="assets/${d.forma}" alt="">
        <span class="dolor-ilus"><img src="${d.img}" alt=""></span>
        <span class="dolor-txt"><small>Me duele…</small>${d.boton}</span>
        <span class="dolor-go">→</span>
      </button>`).join("");
    $$(".dolor").forEach((b) => b.addEventListener("click", () => abrir(b.dataset.id)));
  }

  /* ---------- detalle ---------- */
  function valoresIniciales(d) {
    const v = {};
    (d.entradas || []).forEach((e) => {
      let def = e.def != null ? e.def : S[e.defDe];
      if (e.tipo === "money") def = deCOP(def);
      v[e.id] = def;
    });
    return v;
  }
  function rango(e) {
    if (e.tipo !== "money") return e;
    const f = state.moneda === "COP" ? 1 : 1 / S.trm;
    const step = state.moneda === "COP" ? e.step : Math.max(5, Math.round(e.step / S.trm / 5) * 5);
    return Object.assign({}, e, { min: Math.round(e.min * f), max: Math.round(e.max * f), step });
  }

  function abrir(id) {
    const d = DOLORES.find((x) => x.id === id); if (!d) return;
    state.dolor = d;
    if (!state.valores[id] || state.valores[id]._moneda !== state.moneda) {
      state.valores[id] = valoresIniciales(d); state.valores[id]._moneda = state.moneda;
    }
    $("#inicio").hidden = true; $("#detalle").hidden = false;
    pintarDetalle();
    window.scrollTo({ top: 0, behavior: "smooth" });
    try { history.replaceState(null, "", "#" + id); } catch (e) {}
  }
  function volver() {
    state.dolor = null; $("#detalle").hidden = true; $("#inicio").hidden = false;
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
  }

  function mostrarValor(e, val) {
    if (e.tipo === "money") return money(val);
    if (e.tipo === "pct") return String(val).replace(".", ",") + "%";
    if (e.tipo === "anos") return val + (val === 1 ? " año" : " años");
    if (e.tipo === "horas") return val + (val === 1 ? " hora" : " horas");
    if (/años tienes|retirar/i.test(e.label)) return val + " años";
    return String(val);
  }
  function campo(e, val) {
    const r = rango(e);
    const mostrar = mostrarValor(e, val);
    return `
      <label class="campo">
        <span class="campo-top"><span>${e.label}</span><output data-out="${e.id}">${mostrar}</output></span>
        <input type="range" data-in="${e.id}" min="${r.min}" max="${r.max}" step="${r.step}" value="${val}">
        ${e.ayuda ? `<small>${e.ayuda}</small>` : ""}
      </label>`;
  }

  function pintarDetalle() {
    const d = state.dolor, v = state.valores[d.id], t = C.testimonios[d.testimonio];
    const g = d.guion;
    $("#detalleContenido").innerHTML = `
      <article class="ficha" style="--c:${d.color}">
        <div class="ficha-head">
          <img class="ficha-forma" src="assets/${d.forma}" alt="">
          <img class="ficha-ilus" src="${d.img}" alt="">
          <p class="eyebrow">Me duele…</p>
          <h2>${d.boton}</h2>
          <p class="cita">${d.cita}</p>
        </div>

        <div class="notas" ${state.llamada ? "" : "hidden"}>
          <p class="notas-t">🎧 Notas para la llamada <small>(solo tú las ves si no compartes pantalla con esto activo)</small></p>
          <p><b>Pregunta:</b> ${g.pregunta}</p>
          <p><b>Puente:</b> ${g.puente}</p>
          <p><b>Cierre:</b> ${g.cierre}</p>
        </div>

        ${d.sinCalculo ? pintarMitos(d) : `
        <div class="sim">
          <div class="sim-in">
            <h3>${d.titulo}</h3>
            ${d.entradas.map((e) => campo(e, v[e.id])).join("")}
            <div id="grafWrap"></div>
          </div>
          <div class="sim-out" id="simOut"></div>
        </div>`}

        <div class="club">
          <div class="club-txt">
            <p class="eyebrow">Así lo resolvemos en el Club</p>
            <ul>${d.club.map((c) => `<li>${c}</li>`).join("")}</ul>
          </div>
          <figure class="testi">
            <blockquote>“${t.texto}”</blockquote>
            <figcaption><b>${t.autora}</b> · ${t.sobre}</figcaption>
          </figure>
        </div>

        ${pintarPrecio()}
      </article>`;

    $$("[data-in]").forEach((inp) => inp.addEventListener("input", () => {
      const id = inp.dataset.in, e = d.entradas.find((x) => x.id === id);
      v[id] = parseFloat(inp.value);
      const out = $(`[data-out="${id}"]`);
      out.textContent = mostrarValor(e, v[id]);
      pintarResultado(false);
    }));
    $$(".mito").forEach((m) => m.addEventListener("click", () => m.classList.toggle("vuelta")));
    if (!d.sinCalculo) pintarResultado(true);
  }

  function pintarMitos(d) {
    return `
      <div class="mitos">
        <h3>${d.titulo}</h3>
        <p class="suave">Toca cada tarjeta 👇</p>
        <div class="mitos-grid">
          ${d.mitos.map((m) => `
            <button type="button" class="mito"><span class="cara frente"><small>MITO</small>${m[0]}</span><span class="cara atras"><small>REALIDAD</small>${m[1]}</span></button>`).join("")}
        </div>
        <div class="stats">
          <div><b>+100K</b><span>mujeres en la comunidad</span></div>
          <div><b>+3K</b><span>formadas en finanzas e inversión</span></div>
          <div><b>14</b><span>países</span></div>
          <div><b>+20K</b><span>horas de educación financiera</span></div>
        </div>
      </div>`;
  }

  let ultimoValor = 0;
  function pintarResultado(inicial) {
    const d = state.dolor, v = state.valores[d.id];
    const r = d.calcular(v);
    const p = precio();
    const out = $("#simOut");
    if (!out) return;

    if (r.alerta || !isFinite(r.valor)) {
      out.innerHTML = `
        <div class="resultado alerta">
          <p class="r-label">Ojo 👀</p>
          <p class="r-big chico">${r.etiqueta}</p>
          <ul class="filas">${r.filas.map(filaHTML).join("")}</ul>
          <p class="r-nota">Por eso necesitas un plan: aquí es donde más te sirve el Club.</p>
        </div>`;
      return;
    }

    const ratio = r.valor / p;
    const max = Math.max(r.valor, p);
    const wClub = Math.max(4, (p / max) * 100), wGana = Math.max(4, (r.valor / max) * 100);
    let veredicto;
    if (ratio >= 1.05) veredicto = `<p class="veredicto si">Lo que está en juego es <b>${ratio >= 10 ? Math.round(ratio) : ratio.toFixed(1).replace(".", ",")} veces</b> lo que inviertes en el Club ✨</p>`;
    else if (ratio >= 0.95) veredicto = `<p class="veredicto si">Solo con esto, <b>el Club prácticamente se paga solo</b> ✨</p>`;
    else if (r.quiebre) veredicto = `<p class="veredicto casi">Con estos números, a partir del <b>año ${r.quiebre}</b> lo que ganas supera lo que inviertes hoy en el Club.</p>`;
    else veredicto = `<p class="veredicto casi">Y esto es solo un dolor: el Club trabaja en todos al mismo tiempo 💜</p>`;

    out.innerHTML = `
      <div class="resultado">
        <p class="r-label">${r.etiqueta}</p>
        <p class="r-big" id="rBig">${money(inicial ? 0 : ultimoValor)}</p>
        <ul class="filas">${r.filas.map(filaHTML).join("")}</ul>
        <div class="vs">
          <div class="vs-row"><span>Lo que está en juego</span><b>${money(r.valor, true)}</b></div>
          <div class="barra"><i class="gana" style="width:${wGana}%"></i></div>
          <div class="vs-row"><span>Lo que inviertes en el Club</span><b>${money(p, true)}</b></div>
          <div class="barra"><i class="club" style="width:${wClub}%"></i></div>
        </div>
        ${veredicto}
      </div>`;
    const gw = $("#grafWrap"); if (gw) gw.innerHTML = grafico(r.serie);
    contar($("#rBig"), inicial ? 0 : ultimoValor, r.valor);
    ultimoValor = r.valor;
  }
  const filaHTML = (f) => f ? `<li class="${f[2] || ""}"><span>${f[0]}</span><b>${f[1]}</b></li>` : "";

  function contar(el, desde, hasta) {
    if (!el) return;
    const t0 = performance.now(), dur = 700;
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = money(desde + (hasta - desde) * e);
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  function pintarPrecio() {
    const c = C.club, enCOP = state.moneda === "COP";
    const p = precio(), antes = c.precioAntesUSD ? usd(c.precioAntesUSD) : null;
    const dia = p / 365;
    const cuotas = c.cuotas.map((q) => `<span><b>${q.n}</b> cuotas de ${money(usd(q.valorUSD))}</span>`).join("");
    const botones = [
      c.linkPago ? `<a class="btn naranja" href="${c.linkPago}" target="_blank" rel="noopener">Quiero separar mi cupo →</a>` : "",
      c.linkWhatsApp ? `<a class="btn borde" href="${c.linkWhatsApp}" target="_blank" rel="noopener">Hablar por WhatsApp</a>` : ""
    ].join("");
    return `
      <div class="precio">
        <img class="precio-forma" src="assets/forma-estrella-naranja.png" alt="">
        <div>
          <p class="eyebrow">${c.nombre} · ${c.cohorte}</p>
          <p class="precio-num">${antes ? `<s>${money(antes)}</s>` : ""}${money(p)}${enCOP ? ` <small>(${c.precioUSD} USD)</small>` : ""}</p>
          <p class="precio-dia">Menos de <b>${enCOP ? money(Math.ceil(dia / 100) * 100) : "US$" + (Math.ceil(dia * 10) / 10).toLocaleString("es-CO", { minimumFractionDigits: 1 })}</b> al día por un año entero acompañada</p>
          <div class="cuotas">${cuotas}</div>
        </div>
        ${botones ? `<div class="precio-btns">${botones}</div>` : ""}
      </div>`;
  }

  /* ---------- ajustes ---------- */
  const AJ = [
    { k: "trm", l: "Pesos por 1 USD (TRM)", step: 10 },
    { k: "rentabilidad", l: "Rentabilidad de referencia de una inversión (% EA)", step: 0.5 },
    { k: "tasaAhorro", l: "Rentabilidad de una cuenta de ahorros (% EA)", step: 0.5 },
    { k: "tasaTarjeta", l: "Tasa de una tarjeta de crédito (% EA)", step: 0.5 },
    { k: "inflacion", l: "Inflación anual (%)", step: 0.5 }
  ];
  function pintarAjustes() {
    $("#ajGrid").innerHTML = AJ.map((a) => `
      <label class="aj"><span>${a.l}</span><input type="number" inputmode="decimal" step="${a.step}" data-aj="${a.k}" value="${S[a.k]}"></label>`).join("");
    $$("[data-aj]").forEach((i) => i.addEventListener("input", () => {
      const n = parseFloat(i.value); if (!isFinite(n) || n < 0) return;
      S[i.dataset.aj] = n;
      if (state.dolor) pintarDetalle();
    }));
  }

  /* ---------- eventos globales ---------- */
  $$(".moneda button").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.moneda === state.moneda) return;
    const antes = state.moneda; state.moneda = b.dataset.moneda;
    $$(".moneda button").forEach((x) => x.classList.toggle("on", x === b));
    // convierte los valores de dinero ya escritos
    Object.keys(state.valores).forEach((id) => {
      const d = DOLORES.find((x) => x.id === id), v = state.valores[id];
      (d.entradas || []).forEach((e) => {
        if (e.tipo !== "money") return;
        const cop = antes === "COP" ? v[e.id] : v[e.id] * S.trm;
        const r = rango(e);
        v[e.id] = Math.min(r.max, Math.max(r.min, Math.round(deCOP(cop) / r.step) * r.step));
      });
      v._moneda = state.moneda;
    });
    ultimoValor = 0;
    if (state.dolor) pintarDetalle();
  }));

  const btnLl = $("#btnLlamada");
  function marcarLlamada() { btnLl.setAttribute("aria-pressed", state.llamada ? "true" : "false"); btnLl.classList.toggle("on", state.llamada); }
  btnLl.addEventListener("click", () => {
    state.llamada = !state.llamada; marcarLlamada();
    try { localStorage.setItem("f365_llamada", state.llamada ? "1" : "0"); } catch (e) {}
    $$(".notas").forEach((n) => (n.hidden = !state.llamada));
  });

  $("#btnAjustes").addEventListener("click", () => { pintarAjustes(); $("#ajustes").hidden = false; });
  $$("[data-cerrar]").forEach((b) => b.addEventListener("click", () => ($("#ajustes").hidden = true)));
  $("#ajustes").addEventListener("click", (e) => { if (e.target.id === "ajustes") $("#ajustes").hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("#ajustes").hidden = true; });
  $("#btnVolver").addEventListener("click", volver);

  /* ---------- arranque ---------- */
  pintarDolores(); marcarLlamada();
  const h = (location.hash || "").slice(1);
  if (h && DOLORES.some((d) => d.id === h)) abrir(h);
})();
