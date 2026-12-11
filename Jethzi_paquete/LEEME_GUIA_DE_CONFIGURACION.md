# Jethzi · paquete de creadora

Todo lo de la biblia visual, listo para usar. Sigue la guía en orden: primero las cuentas, luego el personaje, después OBS y por último Twitch y YouTube.

> **Regla de oro del pixel art:** cada vez que pongas una imagen o un video en OBS o en tu editor, cambia el escalado a **"Punto"** (en inglés, *Point* o *Nearest neighbor*). Si no, el pixel art se verá borroso.

---

## Qué hay en cada carpeta

| Carpeta | Qué contiene | Para qué |
|---|---|---|
| `01_personaje_pngtuber` | Jethzi en 7 expresiones: boca cerrada o abierta, ojos abiertos o cerrados. PNG a 1024 y 256 px, GIF animados y SVG. | Veadotube o PNGTuber Plus. |
| `02_identidad` | Logotipo, monograma J, retrato de perfil y paleta de colores (`.gpl` para Aseprite o GIMP, y `.hex`). | Fotos de perfil, marcas de agua y diseño. |
| `03_twitch` | Emotes, insignias de sub, puntos de canal, paneles, banner, pantalla sin conexión y alertas (GIF, WebM y WAV). | Panel de creador de Twitch. |
| `04_escenas_obs` | Las 5 pantallas del directo (MP4 de 60 s en bucle y PNG) y la transición. | OBS. |
| `05_youtube` | Banner, intro, cierre, pantalla final, miniatura por capas y los 4 fondos de los ensayos. | YouTube Studio y tu editor de video. |
| `06_redes` | Horario semanal (1080×1350) y las descripciones de cada red. | Instagram, TikTok, etc. |
| `07_widgets_streamelements` | **Alertas** (las 4 en un solo widget, con animación, sonido y recuadro de texto) y **chat** pixelado. | StreamElements y OBS. |
| `08_sonidos` | Los 6 sonidos en WAV. | Editor de video y alertas. |
| `09_textos` | **Generador de textos**: escribe y descarga PNG transparentes de concepto, capítulo, subtítulo, progreso y alerta. | Video ensayos y Shorts. |
| `10_miniaturas_y_redes` | Miniaturas ilustradas (1280×720), las mismas ilustraciones como escenas para los videos (1920×1080), un carrusel collage de ejemplo (1080×1350) y pegatinas en pixel art. | YouTube, Instagram y TikTok. |
| `11_web_y_tiktok` | Fondo de perfil de TikTok (día y noche), cabecera, fondo y botones pixelados para tu web en Canva, con instrucciones. | TikTok y Canva. |

En cada carpeta, los archivos `prueba.html` se abren con doble clic en tu navegador para ver cómo funcionan.

---

## 1. Personaje en Veadotube Mini (gratis)

Veadotube Mini cambia la imagen según si hablas o no, y parpadea solo.

1. Descarga **veadotube mini** desde su web oficial (olmewe.itch.io) e instálalo.
2. Crea un **estado** por cada expresión: Calma, Alegría, Revelación, Duda, Trance, Ups y Sonrisa.
3. En cada estado hay cuatro huecos. Arrastra estas imágenes desde `01_personaje_pngtuber/png_1024`:

   | Hueco | Archivo |
   |---|---|
   | Callada | `calma_boca-cerrada_ojos-abiertos.png` |
   | Callada parpadeando | `calma_boca-cerrada_ojos-cerrados.png` |
   | Hablando | `calma_boca-abierta_ojos-abiertos.png` |
   | Hablando parpadeando | `calma_boca-abierta_ojos-cerrados.png` |

   Si quieres que brille el destello del tercer ojo, usa los GIF de `gif_animado_512`.
4. Asigna un **atajo de teclado** a cada estado (por ejemplo F1 Calma, F2 Alegría, F3 Revelación, F4 Duda, F5 Trance, F6 Ups).
5. Ajusta el **umbral del micrófono** hasta que la boca se abra solo cuando hablas.
6. Si la imagen se ve borrosa, busca en los ajustes la opción de **escalado nítido o "nearest"**.

**Alternativa:** **PNGTuber Plus**, también gratis, funciona igual: una capa con la boca cerrada, otra con la boca abierta y otra con el parpadeo.

**Para meterla en OBS:** añade una fuente **Captura de juego**, en modo "Capturar ventana específica". Elige la ventana de veadotube y marca **"Permitir transparencia"**. Según la versión, veadotube también puede ofrecer su propia opción para OBS; mira su ayuda.

---

## 2. OBS: escenas

Configuración inicial (**Ajustes → Video**): base 1920×1080, salida 1920×1080, 30 fps.

### Fuentes que se repiten
Crea primero estas tres escenas "de piezas" y luego añádelas dentro de las demás como **Escena** (clic en "+" → Escena):

- **[Jethzi]**: la Captura de juego de veadotube.
- **[Alertas]**: una fuente **Navegador** de 1920×1080 con el enlace de tu overlay de alertas de StreamElements. Marca **"Controlar audio mediante OBS"**.
- **[Chat]**: una fuente **Navegador** con el enlace del overlay del chat.

### Las escenas del directo

| Escena | Qué lleva, de abajo arriba |
|---|---|
| **Empezando pronto** | `01_empezando_pronto.mp4` + [Alertas] + música suave |
| **Charla** | `02_charla.mp4` + [Jethzi] en el centro + [Chat] a la derecha + [Alertas] |
| **Juego** | Captura de juego + [Jethzi] pequeña en una esquina + [Alertas] |
| **Laboratorio** | Captura de ventana del navegador + [Jethzi] en una esquina + [Chat] + [Alertas] |
| **Vuelvo enseguida** | `03_vuelvo_enseguida.mp4` + [Alertas] |
| **Pausa técnica** | `04_pausa_tecnica.mp4` |
| **Gracias por venir** | `05_gracias_por_venir.mp4` + [Alertas] |
| **Ensayo (grabar)** | Un fondo de `05_youtube/fondos_video_ensayo` + [Jethzi] abajo a la derecha. Sirve para grabar la narración de los ensayos con Jethzi animada. |

**Para cada video:** añade una fuente **Fuente multimedia**, elige el MP4, marca **"Bucle"** y **"Reiniciar la reproducción cuando la fuente se active"**. Luego haz clic derecho sobre la fuente → **Escalar filtrado → Punto**.

### La transición mística
1. En el panel **Transiciones de escena**, pulsa "+" y elige **Stinger**.
2. Archivo de video: `04_escenas_obs/transicion_stinger.webm`.
3. Tipo de punto de transición: **Tiempo**, y pon **670 ms** (justo cuando el ojo está abierto).
4. Duración total: unos 1.700 ms. Ya está: cada cambio de escena pasa por el ojo.

---

## 3. StreamElements: alertas y chat

1. Entra en **streamelements.com** con tu cuenta de Twitch.
2. Ve a **Streaming tools → Overlays → New overlay**, de 1920×1080. Llámalo "Jethzi alertas".
3. Pulsa **Add widget → Static / Custom → Custom widget** y luego **Open editor**.
4. Pega cada archivo de `07_widgets_streamelements/alertas` en su pestaña: `widget.html` → **HTML**, `widget.css` → **CSS**, `widget.js` → **JS**, `fields.json` → **Fields**. Pulsa **Done** y guarda.
5. En el panel izquierdo puedes cambiar los textos de cada alerta (usa `{nombre}`, `{cantidad}` y `{remitente}`), el volumen, la duración y la posición del recuadro.
6. Copia el enlace del overlay (botón **Copy URL**) y pégalo en la fuente [Alertas] de OBS.
7. Prueba con **Emulate** (seguir, sub, bits, raid).
8. **Importante:** si usas también el AlertBox normal de StreamElements, desactiva en él las alertas que cubre este widget. Si no, saldrán dobles.

**Chat:** repite los pasos 2 a 6 con otro overlay ("Jethzi chat") y los archivos de `07_widgets_streamelements/chat`.
- Haz el widget del tamaño de la ventana que quieras, por ejemplo 440×760.
- En el panel puedes elegir si se ve la ventana retro entera o solo los mensajes, el tamaño de letra, el título "chat.exe" y si los nombres usan la paleta de Jethzi o el color de cada persona en Twitch.
- Los emotes e insignias de Twitch aparecen solos.

**Respuesta a tu duda:** sí, la fuente pixelada funciona en el chat. El widget carga **Pixelify Sans** desde Google Fonts, igual que la biblia.

---

## 4. Twitch (Panel de creador → Configuración → Canal)

| Qué | Archivo | Dónde |
|---|---|---|
| Foto de perfil | `02_identidad/retrato/retrato_perfil_1024.png` | Configuración → Canal → Marca |
| Banner del perfil | `03_twitch/banner_perfil_twitch_1200x480.png` | Configuración → Canal → Marca |
| Pantalla sin conexión | `03_twitch/pantalla_offline_1920x1080.png` | Banner del reproductor de video |
| Paneles | `03_twitch/paneles/*.png` | En tu canal → Acerca de → Editar paneles. Los textos están en la biblia y en `06_redes/perfiles_y_descripciones.md`. |
| Emotes | `03_twitch/emotes/` | Cuando seas Afiliada: Panel → Emotes. Elige **subida manual** y sube 28, 56 y 112. Así no se emborronan. |
| Insignias de sub | `03_twitch/insignias_sub/` | Afiliada: Panel → Insignias de suscriptor, en 18, 36 y 72. |
| Puntos de canal | `03_twitch/puntos_de_canal/` | Afiliada: Panel → Puntos de canal → Icono, en 28, 56 y 112. |

---

## 5. YouTube (YouTube Studio → Personalización)

| Qué | Archivo |
|---|---|
| Foto de perfil | `02_identidad/retrato/retrato_perfil_1024.png` |
| Banner | `05_youtube/banner_canal_2560x1440.png`. Mira `banner_canal_guia_zonas_seguras.png` para ver qué se recorta en el móvil. |
| Marca de agua | `02_identidad/monograma/marca_de_agua_youtube_150.png` |

**Al editar un ensayo**, en este orden de capas, de abajo arriba:
1. El fondo del tema (`fondos_video_ensayo/*.mp4`), con escalado "punto".
2. Jethzi hablando: la grabación de la escena **Ensayo (grabar)** de OBS.
3. Los textos: concepto, capítulo, subtítulos y progreso, sacados del **generador** (`09_textos`). Descarga el PNG "en su sitio" y ponlo encima: ya queda en la posición correcta.
4. Al principio, `intro.mp4`. Al final, `cierre.mp4` y luego `pantalla_final_20s.mp4`.
5. Al subir el video, en **Pantalla final** coloca los elementos de YouTube encima de los recuadros punteados.

**Miniatura:** combina `miniatura/capa_fondo_neurociencia_1280x720.png` (o cualquier fondo), `capa_jethzi_revelacion_1024.png` y el título en Pixelify Sans con contorno grueso. `miniatura_ejemplo_1280x720.png` es la referencia.

---

## 6. Fuentes tipográficas (instálalas en tu PC)

Descárgalas gratis desde Google Fonts y haz doble clic → Instalar:
- **Pixelify Sans**: títulos, nombres, recuadros.
- **VT323**: subtítulos.
- **Karla**: textos largos y definiciones.

---

## Ten en cuenta

- Los MP4 de las pantallas duran 60 s y se repiten en bucle. Al volver a empezar, algún elemento (un hada o un pájaro) puede saltar de sitio. Es normal.
- Los textos de ejemplo de los paneles, los horarios y las alertas se pueden cambiar.
- El sprite es un prototipo. Si algún día lo retocas a mano en Aseprite, exporta con los mismos nombres de archivo y todo seguirá funcionando.
