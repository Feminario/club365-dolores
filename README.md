# ¿Qué te duele? · Club 365 · Feminario

Herramienta para las **llamadas de venta de Club 365**. La clienta cuenta qué le duele con su plata, tú tocas ese dolor y la página le muestra, con sus propios números, lo que está en juego frente a lo que invierte en el Club.

Es un sitio estático (HTML, CSS y JavaScript), sin servidor ni base de datos. Funciona en GitHub Pages.

---

## Cómo se usa en la llamada

1. Comparte pantalla con la página abierta.
2. Toca el dolor que más se parezca a lo que cuenta la clienta. Hay 8:
   - Mi plata está quieta y no sé invertir
   - Las deudas no me dejan respirar
   - Llega fin de mes y no sé en qué se me fue
   - Ahorro y siempre aparece un imprevisto
   - Tengo metas, pero nunca las cumplo
   - Me preocupa mi pensión y mi futuro
   - No tengo tiempo para organizar mis finanzas
   - Me da miedo y siento que no es para mí
3. Mueve los controles con los números que te va diciendo: cuánto ahorra, cuánto debe, su meta…
4. La tarjeta oscura muestra **lo que está en juego** y lo compara con el precio del Club, por ejemplo: "Lo que está en juego es 2,1 veces lo que inviertes en el Club".
5. Abajo salen los módulos del Club que resuelven ese dolor, un testimonio y el precio con las cuotas.

**Botones de arriba:**
- **COP / USD:** cambia la moneda. Úsalo con clientas de otros países.
- **🎧 Modo llamada:** muestra una pregunta, una frase puente y una frase de cierre para cada dolor. ⚠️ Si compartes pantalla, la clienta también lo ve; actívalo solo cuando no estés compartiendo.
- **⚙️:** supuestos de la simulación (TRM, rentabilidad de referencia, tasa de la tarjeta, inflación). Lo que cambies aquí dura mientras la página esté abierta.

Tip: puedes abrir un dolor directo con el link, por ejemplo `.../#deudas`, `.../#invertir`, `.../#miedo`.

---

## Cómo cambiar precios, cuotas, links o tasas

Todo está en **`config.js`**. No hay que tocar nada más.

```js
precioUSD: 777,         // precio que se muestra
precioAntesUSD: 897,    // precio tachado (pon null para quitarlo)
cuotas: [ { n: 3, valorUSD: 275 }, { n: 6, valorUSD: 145 }, { n: 12, valorUSD: 80 } ],
linkPago: "",           // link para separar el cupo → aparece un botón naranja
linkWhatsApp: "",       // link de WhatsApp → aparece un segundo botón
trm: 4000, inflacion: 5, rentabilidad: 9, tasaTarjeta: 28, tasaAhorro: 1
```


ina; no lo quites. La página tiene `noindex`, así que no aparece en Google, pero cualquiera con el link la puede abrir.
