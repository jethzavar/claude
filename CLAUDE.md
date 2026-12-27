# Proyecto Jethzi (memoria para guiones y diseño)

Canal de video ensayos (neurociencia, espiritualidad, analogías, curiosidades) + PNGTuber en Twitch. Personaje: **Jethzi** (@jethzi_vt). Todo se escribe en español.

## Identidad
- Toda la marca es pixel art. Titulares: fuente Jethzi Pixel (`Jethzi_paquete/02_identidad/tipografia/`). Cuerpo: Pixelify Sans.
- Tercer ojo siempre color aurora. Un solo logotipo estándar (el del banner de YouTube).
- Redes: pixel art + diseño naive/imperfecto, crudo y real; textos desordenados, collage, garabatos.
- Privacidad: no usar nombre real completo, ciudad ni empleo en nada público; no vincular la cuenta personal (jethzavar) con las de Jethzi.

## Tono de los guiones: refugio, no secta ni religión
El centro del canal es el **bienestar, la empatía hacia los demás y el amor propio**, que se han perdido por lo negativo de internet. La espiritualidad es una herramienta de introspección, no una creencia que imponer.
1. Hablar de **prácticas**, no de creencias: "hay quien lo vive así, y esto dice la ciencia".
2. Presentar **varias tradiciones** como símbolos y cultura (loto de Lakshmi, Psique, budismo, psicología), nunca un dogma único.
3. **Dudar en voz alta**: "esto aún no lo sé", "este estudio es pequeño". Nada de gurú ni de "la verdad".
4. **Invitar, no prometer**: "prueba esto si te sirve"; nunca vender sanación ni salvación.
5. **Comunidad abierta**: creyentes, ateos y escépticos caben; nada de "nosotros contra ellos".
6. Repetir el **porqué** del canal: recuperar la empatía y querernos más, con calma y curiosidad.
7. **Salud mental**: aclarar que no sustituye la terapia y recomendar ayuda profesional cuando venga al caso.
8. **Contra la desinformación**: citar fuentes en la descripción, distinguir dato de opinión, buscar el estudio original.

## Referentes de YouTube (qué tomar de cada uno)
- jefillysh: ciencia con contexto, títulos directos y fuentes.
- Psic. Hannah Anda (MyHealthyMindProject): rigor clínico con calidez.
- Blanca Guilera, chillimica: miniaturas collage con recortes, flechas y garabatos.
- Hablemos con la vida, hablando de la bida, Numinosa: personaje ilustrado como cara del canal.
- Take it easy: tono íntimo de videopodcast.
- Pinwin: escenas de videojuego (bloques) para narrar ideas de vida; análogo a nuestras escenas pixel art.
- Adore Rodríguez: preguntas como títulos sobre material de archivo.

## Ritmo y propósito (decidido dic 2026)
- **Propósito:** aprender y compartir lo que aprende ("aprender en público"). No competir ni crecer a toda costa.
- **Faceless:** sin rostro y **sin directos**. Jethzi es la cara. **Narra con su propia voz** (grabada de día con el móvil); Claude escribe el guion y produce escenas, montaje, textos y música. Ella elige el tema, lee las fuentes, graba, revisa y publica.
- **Descanso primero:** trabaja mié–dom de 1 pm a 7 pm; después se baña y duerme. Nada de trabajo del proyecto por la noche. Tiempo libre: lunes y martes y las mañanas de mié–dom.
- **Ritmo ligero:** 1 pieza por semana (carrusel y/o Short de ~60 s publicado en YouTube Shorts, Reels y TikTok). Video largo como máximo 1 al mes, más adelante. Prueba de un mes y revisar.
- Formato base del Short: 1080×1920, 12 fps pixelado, ~60 s, sin barra de progreso ni etiquetas pequeñas arriba (le parecen típicas de IA), fuentes Jethzi Pixel + Pixelify Sans, transiciones de píxeles, Jethzi cambiando de expresión. Plantilla: `Jethzi_paquete/14_shorts/01_conocimiento_e_imaginacion/fuente_short.html`.

## Cómo escribir guiones (sin rastros de IA)
Escribir como habla ella: frases cortas, primera persona, coloquial y cálido.
Evitar siempre:
- "No es X, es Y" / "no se trata de X, sino de Y" y contrastes forzados.
- Listas de tres por costumbre ("calma, curiosidad y conexión").
- Arranques tipo "En un mundo donde…", "Imagina que…", "¿Alguna vez te has preguntado…?".
- Palabras infladas: sumérgete, fascinante, viaje, transformador, clave, poderoso, profundo.
- Rayas (—) y frases que cierran con moraleja resumida.
- Preguntas retóricas en cadena y exclamaciones de entusiasmo.
Preferir: contar lo que leyó y lo que le pasó al leerlo, dudas reales, ejemplos concretos y un cierre abierto.

## Citas, fuentes y retratos (reglas fijas)
- **Nunca** "un estudio dice" o "lo leí por ahí". Cada dato se cita con autores, año, institución si aplica, revista u obra, volumen/páginas o capítulo. En pantalla va una tarjeta "estudio.pdf" con la cita; en la descripción, la referencia completa.
- Si no se puede verificar una cita exacta, no se usa.
- Frases de series/películas: citar título, plataforma y la frase **exacta** del subtítulo (con captura de ella), no de memoria.
- **Personas citadas → retrato en pixel art** (ventana "retrato.png" + nombre y fechas). Personajes históricos sin retrato de época: interpretación, con una nota que lo diga. Personas vivas: solo a partir de una foto pública de referencia que ella aporte; si no hay, silueta pixel con nombre. Retratos en `Jethzi_paquete/15_retratos/`.
- **Jethzi habla:** caja de diálogo "jethzi.exe" con su busto; la boca se abre y cierra sincronizada con la voz grabada; la expresión cambia según el momento.

## Estilo de las escenas narrativas (serie)
- La historia ocurre en el fondo mientras se narra; sin caja de texto. Jethzi aparece solo para los puntos importantes y se va.
- **Fondos planos**: colores lisos, sin contornos gruesos. Lo único detallado es Jethzi.
- Movimiento natural: lluvia que cae desde arriba con gotas al azar en la misma dirección; el sol da la vuelta completa solo en los montajes de días (sale por la izquierda detrás de las colinas, se oculta por la derecha); en escenas normales queda fijo y alto. La cascada cae de arriba abajo y sale del centro de la montaña.
- Música de fondo suave, unos 12 dB por debajo de la voz.
- **Un solo mapa del valle** (`Jethzi_paquete/16_serie/valle_mapa.py`): montaña, cascada, colinas y las tres casas (polilla a la izquierda, vecinos de techo granate y azul) siempre en el mismo sitio y al mismo tamaño en todas las escenas exteriores.
