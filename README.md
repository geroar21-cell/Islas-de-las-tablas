# 🏝️ Viaje por las tablas

Juego didáctico para aprender las tablas de multiplicar del 1 al 10 mediante **abstracción progresiva** y **gamificación**.

## Cómo funciona

Cada tabla es una **isla**. Cada isla tiene tres niveles. Se recomienda jugarlos en orden, pero se puede saltar a cualquiera; en ese caso el loro avisa:

| Nivel | Apoyo | Orden | Para superarlo |
|---|---|---|---|
| 1 · 🥉 Bronce (fácil) | Dibujo animado de la tabla (k objetos con n partes cada uno) | 1 → 10 | 10/10 a la primera |
| 2 · 🥈 Plata (medio) | Sin dibujo | 1 → 10 | 10/10 a la primera |
| 3 · 🥇 Oro (difícil) | Sin dibujo, con aviso «¡Ojo al tiempo!» | Aleatorio, con **tiempo límite** (90 s por defecto) | 10/10 dentro del tiempo → **isla conquistada** |

- Las **estrellas** dependen del tiempo (con 10/10). Los umbrales están en `js/themes.js` (`STAR_TIMES`).
- Si el alumno falla, se muestra la respuesta correcta. Al final de la ronda aparece **"Repasa los errores"**: una lista con el dibujo de cada error y, después, una mini-ronda para practicarlos. El repaso es opcional.
- Mascotas: el 🦜 **loro** guía y celebra; la 🐢 **tortuga** acompaña en los errores y en el repaso.
- **Pista conmutativa**: si el alumno falla una operación cuya tabla «al revés» ya domina, la tortuga le recuerda que 7 × 2 = 2 × 7.
- **Mis difíciles**: cuando hay al menos 3 operaciones falladas, aparece en el mapa una ronda especial con las que más le cuestan; cada acierto las va quitando de la lista.
- **Respuesta con opciones**: el docente puede activar, para cada alumno, que responda eligiendo entre 3 opciones en lugar de escribir.
- Gamificación: estrellas, cromos, medallas, cofres sorpresa y celebración con confeti.
- Ajustes por alumno: sonido, voz lectora, letra para dislexia (OpenDyslexic), modo calma (sin animaciones) y lectura fácil (menos texto y voz en las mascotas).

### Cromos y medallas

- **30 cromos**: en cada isla, uno de **bronce** (nivel bronce: el objeto), uno de **plata**
  (nivel plata: el loro con el objeto) y uno de **oro** (nivel oro: la isla).
- **40 medallas distintas** en 6 grupos: islas, habilidad, constancia, esfuerzo, colección y secretos
  (los secretos se ven como «?» hasta conseguirlos). Como mucho salen 3 avisos seguidos.
  Las recién conseguidas aparecen como «¡Nueva!» (y un punto en el botón de medallas) hasta que se abren;
  al tocar una medalla se ve en grande, dando la vuelta y con brillo, con su explicación y la fecha.
  Cada medalla tiene una **barrita de progreso** que muestra cuánto falta para conseguirla.
- **Cofres de personajes**: al principio hay 8 personajes; los otros 30 aparecen en gris, bloqueados.
  Cada nivel superado por primera vez da un cofre que, al abrirlo, desbloquea un personaje al azar.
  Siempre toca algo y nunca se gasta ni se pierde nada. Los jugadores que ya tenían niveles superados reciben hasta 10 cofres.
- Cada alumno puede **cambiar su personaje** en ⚙️ Ajustes.
- Cromos y medallas se calculan a partir del progreso, así que valen también para las partidas anteriores.

## Idiomas

Español, English, Català · Valencià, Galego, Euskara, Français, Italiano y Português. Cada alumno elige su idioma
en ⚙️ Ajustes con el botón «Idioma», que despliega las lenguas con su bandera (se guarda en su perfil); el idioma elegido en la pantalla inicial es el que reciben los perfiles nuevos.
La voz usa las voces del dispositivo en ese idioma; si el dispositivo no tiene ninguna, el juego no habla
(es habitual en gallego y euskera). Para añadir otro idioma basta con copiar el bloque `es` de `js/i18n.js`.

## Objeto de cada tabla

En cada objeto se cuenta exactamente el número de la tabla, con las partes bien separadas. Para contar se usan imágenes 3D cuando muestran el número exacto (coco, bici, trébol) y dibujos propios con volumen (`js/art.js`) en el resto:
×1 coco · ×2 ruedas de una bici roja · ×3 hojas de trébol · ×4 ruedas de un coche rosa · ×5 brazos de una estrella de mar · ×6 huevos verdes en su cartón (2 × 3) · ×7 puntos de una mariquita · ×8 onzas de chocolate · ×9 arándanos en una bandeja (3 × 3) · ×10 monedas (caja de 5 + 5).

Cada isla es un pequeño mundo coherente con su objeto, con un suelo propio y los colores de su regleta:
playa blanca con velero (×1), parque con carril bici (×2), prado (×3), carretera rosa (×4), playa dorada con sombrilla (×5),
huerto de verduras (×6), jardín (×7), isla de los dulces (×8), huerto de arándanos (×9) e isla del tesoro (×10).
Al conquistar una isla se planta en ella una bandera con el personaje del jugador.

Cada tabla tiene el color de su regleta Cuisenaire (1 blanco, 2 rojo, 3 verde claro, 4 rosa, 5 amarillo, 6 verde oscuro, 7 negro, 8 marrón, 9 azul, 10 naranja): marco de la isla, etiqueta del número y pantallas de esa tabla.

La opción recomendada en cada pantalla aparece marcada y "respirando" (crece y vuelve). En el mapa solo se mueven, muy despacio, el sol, las nubes y las olas.

## Panel docente

- Botón 🔒 en la pantalla de inicio. **PIN inicial: 1234** (se puede cambiar).
- **En este dispositivo**: progreso de cada alumno, porcentaje de aciertos, errores frecuentes, tiempo del nivel final por alumno, tiempo por defecto y borrado de jugadores.
- **Recomendar tarea**: en la tabla de alumnos se elige una isla y un nivel; el loro se lo propone al alumno en el mapa y la tarea desaparece al superarla.
- **Respuesta con opciones**: casilla por alumno para responder con 3 opciones.
- **Informe imprimible** 🖨️: por alumno (niveles, estrellas, tiempos y errores frecuentes) y de toda la clase. Se imprime o se guarda como PDF desde el navegador.
- **Exportar progreso**: descarga un archivo `.json` con los perfiles de ese dispositivo.
- **Clase (importado)**: el docente importa los archivos de todos los dispositivos y ve a toda la clase en una tabla, junto con los errores más frecuentes del grupo.

## Sin conexión

El juego se puede **instalar como aplicación** («Añadir a pantalla de inicio» o el botón de instalar del navegador) y funciona **sin internet** después de la primera visita.
Tras publicar una versión nueva puede hacer falta recargar dos veces para verla. Si cambias archivos, ejecuta `python3 tools/build-sw.py` antes de publicar.

## Privacidad

No hay servidor. Todo se guarda en el navegador (`localStorage`) del dispositivo. Solo se guarda el nombre que escriba cada alumno (puede ser un apodo). Los datos salen del dispositivo únicamente cuando el docente exporta el archivo.

## Publicar con GitHub Pages

1. En GitHub, abre el repositorio → **Settings** → **Pages**.
2. En *Source*, elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`. Pulsa **Save**.
3. Al cabo de un minuto el juego estará en `https://geroar21-cell.github.io/viaje-por-las-tablas/` (el nombre del repositorio, en minúsculas).

> GitHub Pages gratuito requiere que el repositorio sea **público** (Settings → General → *Danger Zone* → *Change visibility*).

## Probar en local

Abre `index.html` en el navegador, o ejecuta un servidor sencillo:

```bash
python3 -m http.server 8000
# y abre http://localhost:8000
```

## Estructura

```
index.html
css/styles.css
js/i18n.js      textos en 8 idiomas (es, en, ca, gl, eu, fr, it, pt)
js/themes.js    nombres y colores de cada tabla, avatares y umbrales de estrellas
js/art.js       dibujos SVG: objetos, loro, tortuga e iconos
js/store.js     guardado local, exportar e importar
js/sound.js     sonidos sintetizados y voz
js/app.js       pantallas y lógica del juego
js/teacher.js   panel docente
sw.js           modo sin conexión (generado con tools/build-sw.py)
manifest.webmanifest  instalación como aplicación
fonts/          Nunito, Spicy Rice (rótulo) y OpenDyslexic (licencia SIL OFL)
img/            imágenes 3D (Microsoft Fluent Emoji, licencia MIT)
```

## Créditos

- Imágenes 3D: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji), licencia MIT (`img/LICENSE-FluentEmoji.txt`).
- Tipografías: Nunito, Spicy Rice (rótulo del nombre) y OpenDyslexic, licencia SIL Open Font License (`fonts/`).
