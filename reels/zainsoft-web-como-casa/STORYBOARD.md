# Storyboard: «Dominio, hosting y web, explicados con una casa»

1080x1920 · 30 fps · ~38 s · fondo **claro crema `#F5EFE6`**. Todo generado en código (Remotion). Los tiempos son
estimados y se atan a las palabras de la voz cuando llegue el MP3. Logo: ícono original, «Zain» negro, «Soft» naranja.

**Mundo único:** una sola escena ilustrada (vista frontal, estilo plano con sombras suaves, como los objetos de
«3 señales»): un **terreno** en el centro-abajo, la **casa** encima, un **cartel de calle** a la izquierda y un
**buzón** a la derecha. La cámara se acerca a cada pieza cuando se nombra y se aleja al final. Rótulo fijo arriba
(y ≈ 300) con el número de la parte: **1/4 · dominio**, **2/4 · hosting**, etc.

| # | t | Voz | Visual (sin rostros) | Movimiento / transición | Bit | Sonido |
|---|---|---|---|---|---|---|
| 1 Gancho | 0–4,5 | «Dominio, hosting, mail… ¿te suena a chino? Pensalo como una casa.» | Las palabras **dominio**, **hosting** y **mail** caen de a una en tipografía grande y se «desarman» en signos raros (garabatos tipo jeroglífico) en «chino». En «casa», la **casa completa** aparece armada de golpe sobre su terreno, con cartel y buzón (el resultado, primero), y enseguida se desarma en piezas que quedan flotando | palabras con rebote; la casa entra con un pop y las piezas se separan hacia arriba | aparece con cara de «¿qué?» y signos de pregunta; en «casa» chasquea los dedos | tic ×3, glitch suave en «chino», pop |
| 2 Dominio · 1/4 | 4,5–9,5 | «El dominio es la dirección: lo que la gente escribe para llegar a vos.» | Rótulo **1/4 · dominio**. Zoom al **cartel de calle**: se escribe solo `tunegocio.com` letra por letra, como en la barra del navegador. Una flechita sale del cartel y señala hacia donde va a estar la casa | zoom in al cartel; escritura sincronizada con «escribe» | apunta al cartel | tecleo, ding al terminar |
| 3 Hosting · 2/4 | 9,5–15 | «El hosting es el terreno: donde tu web está parada y prendida todo el día.» | Rótulo **2/4 · hosting**. El **terreno** (que estaba gris y chato) se enciende: pasto verde, una base firme y un **enchufe/cable** que lo conecta a un poste con lucecita prendida. Un pequeño sol y luna que se alternan en el cielo («todo el día») | zoom out leve al terreno; el sol y la luna cruzan rápido | se para sobre el terreno y salta para probarlo | golpe suave, zumbido eléctrico corto |
| 4 Web · 3/4 | 15–19,5 | «La web es la casa: lo que tus clientes ven y recorren.» | Rótulo **3/4 · web**. Las piezas flotantes bajan y **arman la casa** sobre el terreno (paredes, techo, puerta, ventanas). La fachada tiene forma de **ventana de navegador** (tres puntitos arriba) y en las ventanas se ven bloques de una web: menú, fotos, botón | piezas que caen con rebote, de abajo hacia arriba | abre la puerta y saluda desde adentro | 4 golpes cortos, uno por pieza |
| 5 Mail · 4/4 | 19,5–25,5 | «Y el mail con tu dominio es el buzón: te escriben a tu nombre, no a un Gmail cualquiera.» | Rótulo **4/4 · mail**. Zoom al **buzón**: llega un **sobre** con `hola@tunegocio.com` y entra al buzón; al lado, un sobre gris genérico (sin logo) con `minegocio1987@…` se tacha y se va | zoom in al buzón; el sobre entra volando | levanta la banderita del buzón | whoosh + clic del buzón |
| 6 Remate | 25,5–32 | «Sin dirección no te encuentran, y sin terreno no hay casa. Nosotros nos encargamos de todo.» | Plano general de la casa completa. En «sin dirección» el cartel se apaga y la casa queda gris un instante; en «sin terreno» la casa tiembla. En «nos encargamos de todo», las cuatro piezas se encienden juntas con un **tilde** cada una (dirección ✓ terreno ✓ casa ✓ buzón ✓) | zoom out a plano general; leve sacudida; destello final | se cruza de brazos, satisfecho | dos golpes graves + destello |
| 7 CTA | 32–38 | «Guardalo para cuando armes tu web, y escribinos por DM.» | Ícono de **guardar** (marcador) que se llena en «guardalo». Logo ZainSoft (ícono original, «Zain» negro), píldora **«Escribinos por DM»** y **@zainsoft_** en franja visible (y ≈ 1250–1450). La casa queda chica arriba, completa como al principio (bucle) | entradas con rebote | señala el ícono de guardar y saluda | destello en el logo |

Ritmo: un evento cada 2–3 s (palabras, casa armada, desarme, cartel, terreno, sol/luna, casa por piezas, sobre,
apagón, tildes, logo).

## Subtítulos
Hando Bold, minúscula, máx. 4 palabras, **con volumen 3D** (colores de fondo claro de `docs/estilo-visual-reels.md`;
ya se usaron en crema en «3 señales») en y ≈ 1280–1390, sin tapar el rótulo ni la casa. Claves: «dominio»,
«hosting», «web», «mail» en `NARANJA`; «dirección», «terreno», «casa», «buzón» en `VERDE_C`; «chino» en `ROJO`.

## Paleta y tipografía
- Fondo `#F5EFE6`, tinta `#14151A`, naranja ZainSoft `#F2602E`, más los verdes y rojos de fondo claro de
  `docs/estilo-visual-reels.md`. Casa en tonos cálidos suaves para no competir con el naranja de marca.
- Hando (subtítulos y rótulos). Dominio y mail en monoespaciada (como se escriben en la barra del navegador).

## Cuidados
- Sin rostros: Bit es la mascota; la casa no tiene personas en las ventanas.
- Sin marcas en pantalla: el sobre «viejo» es genérico, sin logo de Gmail. `tunegocio.com` y `hola@tunegocio.com`
  son ejemplos inventados.
- Sin cifras, precios ni plazos.
- Zona segura: rótulo en y ≥ 250; CTA por encima de y 1670; nada a menos de 120 px de los costados.

## Assets
| Asset | Quién | Estado |
|---|---|---|
| `audio/voz.mp3` | Usuario (ElevenLabs, voz de Bit) | pendiente: el texto exacto está en `GUION.md` |
| Música suave de fondo | Producción: Pixabay (licencia libre), anotada en `CREDITOS.md`. Antes de usarla, el usuario confirma que no tiene Content ID | pendiente |
| Casa, terreno, cartel, buzón, sobres, Bit | Generado en código (Bit: los PNG de la serie) | — |
| Efectos de sonido | `sonidos/` del repo | — |

## Preguntas abiertas
- Ninguna bloqueante.

**Duración total estimada: ~38 s.**
