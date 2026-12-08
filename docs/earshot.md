# earshot: efectos de sonido generados y "oídos" para revisar el audio

**Qué es.** [earshot](https://github.com/Leonxlnx/earshot) (MIT, de Leon Lin) genera efectos de sonido a partir de un
pedido en palabras (en inglés) y analiza audio con modelos. Lo adoptamos el 2026-12-08 después de probarlo en el reel
«web como casa» (`reels/zainsoft-web-como-casa/`).

**Para qué lo usamos:**
1. **Efectos a medida** cuando `sonidos/` no tiene el que pide la escena (un interruptor, un golpecito de madera, papel,
   un whoosh suave). Cada sonido se calcula al pedirlo: no es una grabación de terceros.
2. **Revisión de audio** antes de aprobar un reel: detecta **cortes de imagen sin ningún sonido** y huecos de silencio,
   y mide a cuántos milisegundos del corte cae cada efecto.

**Para qué NO:** la música de fondo sigue saliendo de Pixabay (con el control de Content ID). earshot trae solo 3 loops
cortos; los probamos y el usuario prefirió un tema de Pixabay.

## Dónde está

- Solo en la PC de Fabri: `G:\zainsoft\herramientas\earshot\` (clon del commit `7a7f7c5`, con su entorno `.venv`).
  Los modelos (~2,2 GB) están en `.cache\` dentro de esa carpeta. En total ocupa unos 3,5 GB.
- Conectado a Claude Code como **servidor MCP** (`earshot`, alcance de usuario), así las herramientas se usan sin
  esperar los 20-40 s que tarda cada llamada por consola en cargar los modelos.
- **PC de Jose (Pentium sin AVX): no probado.** La parte de "escuchar" usa PyTorch y probablemente no ande; si Jose
  arma un reel, la revisión con earshot la corre Fabri.

Por consola (Git Bash), si hace falta:

```bash
E=G:/zainsoft/herramientas/earshot
export EARSHOT_HOME=$E/.cache PYTHONIOENCODING=utf-8
$E/.venv/Scripts/python -m earshot make "a light switch click" -o enchufe.wav
$E/.venv/Scripts/python -m earshot timeline out/v01.mp4 --video out/v01.mp4
```

## Pedir un efecto (`make`)

- **En inglés**, primero la cosa o la acción y después los adjetivos: `"a soft wooden thump"`, `"a light switch click"`,
  `"a soft whoosh"`, `"paper sliding"`.
- La respuesta dice qué diseño eligió (`whoosh/soft`), su largo y alternativas (`also: ...`). Si no entendió algo lo
  avisa (`not understood: mailbox`): pedir de nuevo con otras palabras o elegir con `--sound ID`.
- `earshot sounds --search palabra` lista los diseños.
- Sale a −1 dBTP de pico: en Remotion usar `volume` 0,05-0,07, como los de `sonidos/`.
- **Guardarlo como `.aac`** en `app/public/` (el repo ignora `.wav`, y si no sube, otra PC no puede renderizar):
  `ffmpeg -i x.wav -c:a aac -b:a 192k x.aac`.
- **Créditos:** anotarlo en `CREDITOS.md` como «generado con earshot (`id`), MIT».

## Revisar el audio (`timeline`)

Correrlo sobre `out/vNN.mp4` antes de exportar el final. Qué mirar:

| Lo que dice | ¿Se puede confiar? | Qué hacer |
|---|---|---|
| `CUT ... no onset ... <- CHECK` (un corte sin sonido) | **Sí** (es una medida) | Mirar el corte: si es un cambio de parte, sumar un efecto suave |
| `GAP` (silencio o caída de volumen) | **Sí** | Revisar que no sea un hueco de la voz o de la música |
| `Sync to N cuts ... median offset` | **Sí** | Si muchos efectos caen lejos del corte (> 100 ms), ajustar tiempos |
| LUFS, pico | Sí, pero ya lo medimos con ffmpeg | La medida oficial sigue siendo `ebur128` |
| Nombre de cada evento (`glockenspiel note`, `chat message pop`) | **No**: adivina, sobre todo con voz y música encima | Ignorar |
| Género o ánimo de la música | **No** (falla seguido) | Ignorar; la música se elige de oído |

## Errores conocidos

- **Notas graves** (instrumentos `note/*` por debajo de 127 Hz): earshot las lee como número MIDI y falla o da otra
  nota. Pasar esas notas ya como número MIDI. No afecta a los efectos ni a los loops.
- Cada llamada por consola recarga los modelos (20-40 s). Por MCP quedan cargados.
- Las palabras de los pedidos van en inglés (alemán también); en español no las entiende.
