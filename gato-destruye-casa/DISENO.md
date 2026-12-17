# Gato destruye casa · Documento de diseño

**Meta:** un juego de ~10 horas para celular y PC, en español e inglés, que se disfrute en partidas cortas y en sesiones largas, y que dé ganas de compartir.

**Gancho en una frase:** eres un gato que rompe cosas sin que lo vean, y la historia escala de la cocina al universo.

## Por qué la gente se queda (los bucles)

| Bucle | Duración | Qué hace el jugador | Qué gana |
|---|---|---|---|
| Momento a momento | 10–30 s | Escabullirse, saltar, tirar algo, esconderse | Caos, rachas, risas |
| Misión | 3–10 min | Cumplir un objetivo de la historia | Diálogo, zona nueva, mejora |
| Sesión | 20–40 min | Terminar 3–5 misiones, buscar calcetines, comprar mejoras | Sombreros, banda, capítulo nuevo |
| Largo plazo | Días | Completar capítulos, el 100%, desafíos diarios | Final, logros, fotos para compartir |

Además, la **banda** genera caos aunque no estés jugando, para que la gente vuelva.

## Los 6 capítulos (≈ 1 h 30 min cada uno, + juego libre)

| # | Capítulo | Mapa | Enemigo / vigilante | Mecánica nueva | Jefe |
|---|---|---|---|---|---|
| 1 | La Aspiradora 3000 | La casa de 2 pisos (8 cuartos, escalera) · 12 misiones | Dani | Sigilo básico, salto por niveles, subir y bajar de piso | Aspiradora 3000 ✅ hecho |
| 2 | El barrio | Jardín de Dani, casa de Doña Rosa, casa del Sr. Pepe, obra en construcción, calle · 12 misiones | Doña Rosa + Toby, Sr. Pepe, Don Chuy, el cartero | Trepar cercas, árboles y andamios, escarbar, aspersor, Toby te persigue | Dron Vigía en la azotea ✅ hecho |
| 3 | Ciudad Mapache | Calle con tráfico, pizzería, escalera de incendios, azoteas, plaza, callejón, muelle · 11 misiones | Bruno el guardia, Don Tacho, la turista | Carros, saltos entre azoteas, hablar con Don Mapache, cosas brillantes | Barredora 9000 ✅ hecho |
| 4 | La fábrica de aspiradoras | Cintas, almacén, laboratorio | Robots con láser, cámaras | Sigilo difícil, sabotaje de máquinas, apagones | Aspiradora Industrial XL |
| 5 | La Luna y el planeta | Base lunar y planeta en miniatura | Drones aspiradora | Baja gravedad, Michi gigante tirando continentes | Satélite Succionador |
| 6 | El universo | Planetas como objetos de una mesa cósmica | La flota de la Gran Aspiradora | Mezcla de todo, gravedad entre planetas | La Gran Aspiradora Cósmica (3 fases) |

### La dificultad sube así
- Más vigilantes, que ven más lejos y oyen mejor (ya pasa dentro del capítulo 1).
- Menos escondites y más objetos ruidosos.
- Misiones con tiempo, combinaciones (romper X sin ser visto en menos de Y segundos) y jefes con fases.
- Cada capítulo pide mejoras del anterior, como el salto o las patas de terciopelo.

## Contenido para llegar a 10 horas
- 60 misiones de historia (10 por capítulo) → ~6 h
- 60 calcetines (10 por capítulo) + 6 objetos secretos → ~1,5 h
- 30 sombreros y accesorios para Michi, más colores de pelaje (naranja, gris, negro, calicó, siamés)
- 50 logros ("Rompe 1.000 cosas", "Termina un capítulo sin que te atrapen", "Mimos a 3 humanos distintos"). ✅ 38 hechos, cada uno da +2% de caos
- Desafíos diarios y modo "Caos libre" con récord → rejugabilidad
- Juego libre en cada mapa después de terminarlo

## Para que se comparta
- **Modo foto** con poses y marco listo para Instagram/TikTok ✅ hecho
- Frases de Michi aleatorias en la foto ✅ hecho
- Momentos virales: el humano que dice cosas absurdas, objetos dorados raros, Michi gigante
- Futuro: grabar clips cortos y retos semanales ("¿cuántas tazas en 30 segundos?")

## Técnica
- Web (Three.js): se juega en el navegador del celular y de la PC sin instalar nada. Luego se puede empaquetar para itch.io, Steam y tiendas móviles.
- Autoguardado local + código de partida para pasar entre dispositivos ✅ hecho. Guardado en la nube cuando haya servidor propio.
- Textos separados en `lang.js` (español e inglés) ✅ hecho. Agregar idiomas = traducir ese archivo.
- Música procedural (día, noche, jefe) ✅ hecho. Más adelante: música compuesta por un músico.

## Orden de trabajo sugerido
1. ✅ Capítulo 1 + base (idiomas, música, foto, guardado)
2. ✅ Reorganizar el código para que cada capítulo sea un "mapa" de datos
3. ✅ Capítulo 2 (el barrio), ampliado con el Sr. Pepe y la obra
4. ✅ Capítulo 3 (Ciudad Mapache), casa de 2 pisos en el capítulo 1, logros. Pendiente: capítulo 4 y colores de pelaje
5. Capítulos 5 y 6 + final
6. Pulido, pruebas con jugadores reales, lanzamiento en itch.io
