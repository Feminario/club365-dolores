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

Para editarlo en GitHub: abre `config.js` → lápiz ✏️ → cambia el número → **Commit changes**. En 1 o 2 minutos la página se actualiza.

Los textos de cada dolor (frases, módulos, guion de llamada) están en `app.js`, dentro de `DOLORES`.

---

## Publicarlo en TU GitHub (sin usar código)

1. Entra a github.com → botón **+** (arriba a la derecha) → **New repository**.
2. Nombre: `club365-dolores` · Visibilidad: **Public** · **Create repository**.
3. En el repositorio vacío, haz clic en **uploading an existing file**.
4. Descomprime el `.zip` y **arrastra todo el contenido** (`index.html`, `styles.css`, `app.js`, `config.js`, `README.md` y la carpeta `assets`) → **Commit changes**.
5. Ve a **Settings → Pages**. En *Branch* elige `main` y carpeta `/ (root)` → **Save**.
6. Espera 1 o 2 minutos. Tu link queda así:
   `https://TU-USUARIO.github.io/club365-dolores/`

> Si arrastras la carpeta desde el computador y no se sube `assets`, entra a la carpeta y arrastra los archivos dentro de `assets/` desde **Add file → Upload files**, escribiendo `assets/` al inicio del nombre.

---

## Pasarlo a la cuenta de Feminario

**Opción A · Transferir el repositorio (recomendada)**
Así se conserva todo el historial.
1. Pídele a Andre o a Tina que te den permiso para **crear repositorios** en la organización `feminario` (o que te agreguen como *owner*).
2. En tu repositorio: **Settings → General →** baja hasta *Danger Zone* → **Transfer ownership**.
3. Escribe `feminario` como nuevo dueño y confirma.
4. En el repositorio ya transferido: **Settings → Pages →** `main` / `root` → **Save**.
5. El link nuevo queda así:
   `https://feminario.github.io/club365-dolores/`
   (GitHub redirige el link viejo por un tiempo, pero compartan el nuevo).

**Opción B · Subirlo de cero en la cuenta de Feminario**
Alguien con acceso a la cuenta de Feminario repite los pasos de "Publicarlo en TU GitHub" desde la organización: **New repository**, Owner `feminario`, y sube el mismo `.zip`.

---

## Nota importante

Las simulaciones son **ilustrativas**: usan supuestos de referencia, no prometen rentabilidades y no son asesoría financiera personalizada. Así lo dice el pie de página; no lo quites. La página tiene `noindex`, así que no aparece en Google, pero cualquiera con el link la puede abrir.
