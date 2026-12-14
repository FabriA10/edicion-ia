---
slug: zainsoft-mail-falso
estado: aprobado        # confirmado por el usuario el 2026-12-14
fecha: 2026-12-14
---

# Brief: «3 señales de que un mail es falso»

## Pedido original
> "quiero hacer otro video para subir" → entre las ideas propuestas eligió «Mail falso en 3 señales» (2026-12-14).

## Objetivo
- Alertar / educar: que el dueño de un negocio (y cualquiera) reconozca un mail o mensaje de estafa (phishing) antes de
  tocar el link.
- Por qué este tema: según `reels/PUBLICADOS.md`, los reels que alertan o enseñan son los que llegan a no seguidores y
  se guardan («ataques a webs»: 2.028 personas, 81 % no seguidores; Binance: 74 %).
- Público: dueños de negocios, emprendedores y sus empleados; gente no técnica.
- Acción final: **guardalo y mandáselo a alguien que siempre cae** (usuario, 2026-12-14). @zainsoft_ en pantalla.

## Contenido
- Mensaje central: antes de tocar un link, mirá tres cosas; si alguna no cierra, es una estafa.
- Las 3 señales (elegidas por el usuario):
  1. **El remitente no es el oficial**: el nombre dice «Mercado Pago», pero la dirección es rara
     (p. ej. `soporte@mercadopag0-seguridad.xyz`, con un cero en vez de la «o»).
  2. **Te apura o te asusta**: «tu cuenta se bloquea en 24 horas», «último aviso».
  3. **El link dice una cosa y lleva a otra**: el botón dice «mercadopago.com.ar», pero la dirección real es otra
     (p. ej. `mercadopag0-verificacion.xyz`).
- **Marca real de ejemplo: Mercado Pago** (pedido del usuario el 2026-12-14, para que impacte más). Cuidados:
  - Solo el **nombre escrito**: sin logo, sin sus colores ni su tipografía, sin imitar su diseño de mail.
  - Las direcciones falsas bien visibles y un sello **«FALSO»** sobre el mail: queda claro que Mercado Pago es la
    marca que los estafadores imitan, no la que estafa.
  - Nada que diga o insinúe que Mercado Pago es inseguro o tuvo un problema.
  - Los dominios falsos de ejemplo no deben ser sitios reales: verificar antes de usarlos.
- Fuente: guion propio. Sin cifras (si el guionista quiere una, necesita fuente verificable o se saca).

## Formato
- Duración objetivo: 30-40 s (gancho + 3 señales + cierre; límite práctico 60 s).
- 1080x1920, 30 fps. Zona segura x 120-960, y 250-1670.
- Español rioplatense (voseo).

## Voz y sonido
- Voz: ElevenLabs, la voz masculina de la serie («Armaan», mismos ajustes que «web como casa»). El usuario genera el
  MP3 con el texto exacto del guion y lo deja en `audio/voz.mp3`.
- Música: cama de Pixabay sin Content ID, con algo de tensión al principio (alerta) que se aclara en el cierre;
  ~−32 LUFS agachada bajo la voz.
- Efectos: uno por cambio de señal; los que falten en `sonidos/` se generan con earshot (`docs/earshot.md`), y el
  paso 4b de la revisión busca cortes sin sonido.

## Estilo visual (sin rostros)
- **Fondo: oscuro** (elegido por el usuario el 2026-12-14). Paleta «Oscuro» de `docs/estilo-visual-reels.md`
  (`#0E0F13`, rejilla `#1B1D23`, resplandor naranja). Logo: ícono negro con Z blanca y S naranja, «Zain» en blanco.
- **Ojo con Bit**: sobre oscuro pierde su mitad negra. Propuesta: un contorno o luz de borde clara alrededor de Bit
  para que se lea entero (se valida en el primer cuadro).
- Motion graphics en Remotion: una bandeja de entrada y un mail de ejemplo que se "inspecciona" con lupa; cada señal
  se marca en rojo sobre el mail. Bit como guía.
- Subtítulos: estilo ZainSoft con volumen 3D (tokens para fondo oscuro); **las preguntas llevan ¿?**
  (`criterio/subtitulos.md`).

## Restricciones
- Sin rostros ni personas. Única marca real: Mercado Pago, con los cuidados de arriba. Sin cifras sin fuente.
- No enseñar a hacer estafas: solo a reconocerlas.
- Assets que aporta el usuario: `audio/voz.mp3`.

## Entregables
- [ ] final.mp4  - [ ] portada 9:16 (lo importante en el 3:4 central)  - [ ] caption + hashtags
- [ ] nota de etiqueta IA (voz sintética)

## Decisiones tomadas (preguntas respondidas, 2026-12-14)
- Tema: mail falso en 3 señales. Fondo: oscuro. Señales: remitente, apuro, link. Marca de ejemplo: Mercado Pago
  (primero eligió una inventada y lo cambió por una real).
  Cierre: guardalo + compartilo.

## Supuestos pendientes de confirmar
- Voz y música como en la serie (ElevenLabs «Armaan» y Pixabay).
- El contorno de Bit para el fondo oscuro.
