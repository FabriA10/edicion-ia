# Análisis de referencia — «5 TRUCOS para EDITAR UN REEL de INSTAGRAM» (Mirko Vigna)

**Fuente:** YouTube Shorts `https://www.youtube.com/shorts/-0p7A7HJajE` (Mirko Vigna, publicado 2025-02-06,
~565.000 vistas al 2026-12-06). Lo pasó Fabri como ejemplo el 2026-12-06: *"si le ves cosas buenas para los
videos guardalo"*.
**Cómo se analizó:** skill `/watch` en modo local (24 cuadros por cambio de escena + subtítulos automáticos de
YouTube), cortes con `ffmpeg select=scene` y volumen con `ebur128`. La descarga salió en 360×640, así que el texto
chico de la interfaz no se pudo leer. El video no se guarda en el repo: es de su autor y se usa para estudiar la
edición, no para publicar.

**Datos:** 55,7 s, 25 fps, persona hablando a cámara + capturas del editor (Filmora). −17,1 LUFS, pico +0,7 dBFS.

---

## 1. Estructura

| Tiempo | Bloque | Qué pasa |
|---|---|---|
| 0–1 s | **Gancho = demostración** | Un salto con transición de máscara, sin explicar nada. |
| 1–5 s | **Promesa + pago inmediato** | "Te voy a enseñar 5 trucos… y el primero lo acabás de ver ahora mismo". |
| 5–18 s | **Tip 1** | Explica el truco del gancho con capturas del editor; un **círculo rojo** marca el botón. |
| 18–21 s | **Interrupción falsa 1** | "Segundo tip… no, no, esperá, también lo acabás de ver" → el tip 2 ya había pasado. |
| 21–29 s | **Tip 2** | Transición tapando con una persona que pasa por delante. |
| 29–36 s | **Interrupción falsa 2 = antes/después** | "¿Y esto por qué no suena? Esperá, repitámoslo" → la misma toma, primero sin y después con efectos de sonido. |
| 36–41 s | **Tip 3** | "Con efecto de sonido todo suena mejor" (whoosh + flash). |
| 41–46 s | **Interrupción falsa 3** | "Esperá, ¿quién está hablando? Soy yo, la voz en off" → corte a él en su estudio. |
| 46–53 s | **Tip 4** | No hace falta salir hablando en todas las tomas; voz por debajo de las tomas de apoyo y ecualizada. |
| 53–56 s | **Tip 5 = CTA** | "El último te lo voy a enseñar… a ver si lo adivinás" + "ADIVINALO EN COMENTARIOS". Nunca lo muestra. |

**Arco:** demostrar → prometer → pagar → (romper la expectativa → pagar) × 3 → dejar una pregunta abierta.

## 2. Edición

- **Ritmo:** unos 29 cambios de plano en 55,7 s (detector con umbral 0,12) → **uno cada ~1,9 s**.
- **Rótulo fijo «TIP #N»** en amarillo, mayúscula gruesa, arriba del cuadro; en el tip 3 y el 5 suma el nombre
  del tip debajo ("EFECTOS DE SONIDO", "ADIVINALO EN COMENTARIOS").
- **Subtítulos de una palabra**, amarillos, mayúscula chica, en el tercio de abajo.
- **El tutorial se muestra, no se cuenta:** capturas de la interfaz con un círculo rojo dibujado a mano sobre el botón.
- **El color también demuestra:** blanco y negro, tinte rojo y luz azul de estudio para separar momentos.
- **Audio:** saturado (+0,7 dBFS) y bajo (−17,1 LUFS). No copiar: nuestro estándar es −14,5 LUFS y ≤ −1 dBTP.

## 3. Qué tomar para los reels de ZainSoft (sin caras)

| De la referencia | Cómo lo usamos nosotros |
|---|---|
| **El gancho es el resultado funcionando**, antes de cualquier explicación | Primer segundo: la web, el panel o el turno reservándose solo, sin texto que lo anuncie. Después: "esto que acabás de ver…". |
| **Lista numerada con rótulo grande** ("TIP #N") | Para reels de lista ("3 señales…", "4 errores…"): número grande y fijo arriba, dentro de la zona segura (y ≥ 250), con el color de acento del fondo elegido. El público sabe cuánto falta y se queda. |
| **Pagar algo en los primeros 5 s** | La promesa se cumple en parte enseguida (el primer punto ya se vio en el gancho). |
| **Interrupciones actuadas** cada 10–12 s | **Bit** las actúa: se equivoca de número, se queda "sin sonido", se le traba la pantalla, y lo arregla. Una o dos por reel; tienen que resolverse enseguida (mismo criterio que los bucles abiertos de `docs/guion-cinematografico.md`). |
| **Antes/después mostrado, no dicho** | La planilla o el WhatsApp caótico → el sistema. Misma toma dos veces, la segunda "arreglada". |
| **Círculo rojo sobre la interfaz** | Al mostrar una pantalla real (web de un cliente, panel), marcar el botón importante con un trazo que se dibuja. |
| **CTA como último punto de la lista** | "El último te lo cuento por DM / comentá tal palabra" en lugar de un CTA separado. Tiene que haber algo real para mandar: no prometer contenido que no existe. |

**No tomar:** la persona hablando a cámara (regla sin rostros), los subtítulos de una palabra (los de ZainSoft
siguen siendo hasta 4 palabras, Hando, con volumen 3D), ni la mezcla de audio.
