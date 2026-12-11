# 🏝️ Islas de las Tablas

Juego didáctico para aprender las tablas de multiplicar del 1 al 10 mediante **abstracción progresiva** y **gamificación**.

## Cómo funciona

Cada tabla es una **isla**. Cada isla tiene tres niveles. Se recomienda jugarlos en orden, pero se puede saltar a cualquiera; en ese caso el loro avisa:

| Nivel | Apoyo | Orden | Para superarlo |
|---|---|---|---|
| 1 · Mira y cuenta | Dibujo animado de la tabla (k objetos con n partes cada uno) | 1 → 10 | 10/10 a la primera |
| 2 · Paso a paso | Sin dibujo | 1 → 10 | 10/10 a la primera |
| 3 · 🚩 Reto final | Sin dibujo, con aviso «¡Ojo al tiempo!» | Aleatorio, con **tiempo límite** (90 s por defecto) | 10/10 dentro del tiempo → **isla conquistada** |

- Las **estrellas** dependen del tiempo (con 10/10). Los umbrales están en `js/themes.js` (`STAR_TIMES`).
- Si el alumno falla, se muestra la respuesta correcta. Al final de la ronda aparece **"Repasa los errores"**: una lista con el dibujo de cada error y, después, una mini-ronda para practicarlos. El repaso es opcional.
- Mascotas: el 🦜 **loro** guía y celebra; la 🐢 **tortuga** acompaña en los errores y en el repaso.
- Gamificación: estrellas, 10 medallas, álbum de cromos (uno por isla conquistada) y celebración con confeti.
- Ajustes por alumno: sonido, voz lectora, letra para dislexia (OpenDyslexic), modo calma (sin animaciones) y lectura fácil (menos texto y voz en las mascotas).

### Cromos y medallas

- **30 cromos**: en cada isla, uno de **bronce** (Mira y cuenta: el objeto), uno de **plata**
  (Paso a paso: el loro con el objeto) y uno de **oro** (Reto final: la isla).
- **40 medallas distintas** en 6 grupos: islas, habilidad, constancia, esfuerzo, colección y secretos
  (los secretos se ven como «?» hasta conseguirlos). Como mucho salen 3 avisos seguidos.
  Las recién conseguidas aparecen como «¡Nueva!» (y un punto en el botón de medallas) hasta que se abren;
  al tocar una medalla se ve en grande, dando la vuelta y con brillo, con su explicación y la fecha.
- Cada alumno puede **cambiar su personaje** en ⚙️ Ajustes.
- Cromos y medallas se calculan a partir del progreso, así que valen también para las partidas anteriores.

## Idiomas

Español, English, Català · Valencià, Galego, Euskara, Français, Italiano y Português. Cada alumno elige su idioma
en ⚙️ Ajustes con el botón «Idioma», que despliega las lenguas con su bandera (se guarda en su perfil); el idioma elegido en la pantalla inicial es el que reciben los perfiles nuevos.
La voz usa las voces del dispositivo en ese idioma; si el dispositivo no tiene ninguna, el juego no habla
(es habitual en gallego y euskera). Para añadir otro idioma basta con copiar el bloque `es` de `js/i18n.js`.

## Objeto de cada tabla

En cada objeto se cuenta exactamente el número de la tabla. Para contar se usan imágenes 3D cuando muestran el número exacto (coco, cerezas, trébol, mano) y dibujos propios (`js/art.js`) en el resto:
×1 coco · ×2 cerezas · ×3 hojas de trébol · ×4 ruedas de coche · ×5 dedos · ×6 patas de hormiga · ×7 colores del arcoíris · ×8 brazos de pulpo · ×9 uvas · ×10 monedas (caja de 5 + 5).

Cada tabla tiene el color de su regleta Cuisenaire (1 blanco, 2 rojo, 3 verde claro, 4 morado, 5 amarillo, 6 verde oscuro, 7 negro, 8 marrón, 9 azul, 10 naranja): marco de la isla, etiqueta del número y pantallas de esa tabla.

La opción recomendada en cada pantalla aparece marcada y "respirando" (crece y vuelve). En el mapa solo se mueven, muy despacio, el sol, las nubes y las olas.

## Panel docente

- Botón 🔒 en la pantalla de inicio. **PIN inicial: 1234** (se puede cambiar).
- **En este dispositivo**: progreso de cada alumno, porcentaje de aciertos, errores frecuentes, tiempo del nivel final por alumno, tiempo por defecto y borrado de jugadores.
- **Exportar progreso**: descarga un archivo `.json` con los perfiles de ese dispositivo.
- **Clase (importado)**: el docente importa los archivos de todos los dispositivos y ve a toda la clase en una tabla, junto con los errores más frecuentes del grupo.

## Privacidad

No hay servidor. Todo se guarda en el navegador (`localStorage`) del dispositivo. Solo se guarda el nombre que escriba cada alumno (puede ser un apodo). Los datos salen del dispositivo únicamente cuando el docente exporta el archivo.

## Publicar con GitHub Pages

1. En GitHub, abre el repositorio → **Settings** → **Pages**.
2. En *Source*, elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`. Pulsa **Save**.
3. Al cabo de un minuto el juego estará en `https://<tu-usuario>.github.io/islas-de-las-tablas/`.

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
fonts/          Nunito y OpenDyslexic (licencia SIL OFL)
img/            imágenes 3D (Microsoft Fluent Emoji, licencia MIT)
```

## Créditos

- Imágenes 3D: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji), licencia MIT (`img/LICENSE-FluentEmoji.txt`).
- Tipografías: Nunito y OpenDyslexic, licencia SIL Open Font License (`fonts/`).
