# 🕹️ Garra de Premios

Máquina de garra multijugador para el navegador. La pantalla grande (PC, TV o proyector) muestra la máquina y un **código QR**; cada persona lo escanea con su celular y entra directo a la sala con **su propia garra**. Se mueve **inclinando el celular** (sensor de orientación: giroscopio + acelerómetro) y se suelta con el botón **¡ATRAPAR!**. No hay que instalar nada.

## Cómo se juega

1. Abre `index.html` (la versión publicada) en la pantalla grande. Aparece el **menú**: toda la interfaz cambia de estilo según la temática que elijas.
2. Elige la **temática** y la **duración** y toca **▶ Empezar partida**.
3. Se abre la máquina con el QR. Los jugadores lo escanean y entran solos a la sala (se les asigna un nombre que pueden cambiar tocándolo).
4. Si aún no hay nadie conectado, la máquina muestra el QR en grande y la partida arranca (cuenta regresiva de 5 s) en cuanto entra el primer jugador. Si ya había jugadores conectados, arranca de inmediato. Se puede entrar a mitad de partida.
5. Inclina el celular ↔ para mover la garra y toca **¡ATRAPAR!** cuando esté encima de un premio. Si lo agarra, la garra lo lleva sola a la caja de **PREMIO**… si no se resbala 😱
6. Al terminar se muestra el podio: **Jugar otra vez** o **Cambiar temática** (vuelve al menú). Con **Esc** o la ✕ pequeña también se vuelve al menú.

- Premios normales: 1 punto · con moño 🎀 o insignia ★: 3 puntos · dorados ✨: 5 puntos (más difíciles).
- Hasta 8 jugadores a la vez.
- **Bajar la garra con un gesto:** inclina el celular rápido hacia el frente (la parte de arriba alejándose de ti) y la garra baja, igual que con **¡ATRAPAR!**. Para repetirlo hay que volver a la posición normal. Se apaga con **⬇️ Gesto**.
- En el celular: **🎯 Centrar** toma la posición actual como “derecho”, y las flechas ◀ ▶ sirven si el sensor no funciona.

## Temáticas

Cada temática cambia los premios, los colores de la máquina y el estilo de toda la interfaz (letra, fondo, botones), también en el control del celular.

| Temática | Estilo | Premios |
| --- | --- | --- |
| Retro 8-bit | pixel art, letra arcade | monedas, corazones, gemas, pociones y estrellas pixeladas |
| Caricaturas | cómic con trama de puntos | fantasmitas, monstruos, dinos, donas, soles con gafas |
| Perritos | caricatura alegre | cachorros de varias razas, huesos, huellitas |
| Deportes | cancha | balones de fútbol y baloncesto, pelotas de tenis y béisbol, medallas |
| Espacio | galaxia oscura | planetas con anillos, lunas, ovnis, cohetes, estrellas |
| Tecno | neón | robots, chips, controles, cohetes, baterías |
| Anime | sakura | ramen, flor de sakura, máscara kitsune, daruma, chibis |
| Kawaii | pastel | mochis, corazones, estrellas, onigiris, fresas |
| Peluches | pastel | ositos, conejos, gatitos, ranas, pollitos |
| Oficina | corporativo limpio | maletines, tazas de café, gráficas, bombillos, trofeos |
| Mezcla | cómic | un poco de todas |
| Personalizado | corporativo limpio | **tus propias imágenes** |

Todos los premios son dibujos originales hechos con código; no se incluyen personajes ni logos de series, juegos o marcas. Para usar imágenes propias (el logo de tu empresa, tus dibujos…) elige **Personalizado** y súbelas (hasta 12, se guardan en ese navegador).

## Cómo funciona la conexión

Es un sitio 100 % estático (sin servidor propio). Los celulares se conectan directo a la pantalla por **WebRTC** usando [PeerJS](https://peerjs.com/); el servidor público gratuito de PeerJS solo se usa para que se “encuentren”. Por eso funciona en GitHub Pages o Vercel sin configurar nada.

```
index.html     → menú (temática, duración, QR) y pantalla de la máquina
control.html   → control del celular (?sala=CÓDIGO entra directo)
js/themes.js   → temáticas: premios, colores de la máquina y estilo de la interfaz
js/prizes.js   → premios dibujados con canvas
js/game.js     → física, garras y dibujo de la máquina
js/host.js     → sala, jugadores, partidas
js/control.js  → sensor, botones y conexión del celular
```

## Publicar

> El sensor del celular **necesita https**. GitHub Pages y Vercel ya lo dan.

### GitHub Pages

1. Sube esta carpeta a un repositorio de GitHub.
2. En el repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. Abre `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

### Vercel

1. En vercel.com → **Add New → Project** → importa el repositorio.
2. Framework Preset: **Other**, sin comando de build. Deploy.

### Al publicar cambios

Los archivos se cargan con un número de versión (`?v=7`) para que el navegador no mezcle archivos nuevos con copias viejas guardadas en caché. Cada vez que publiques cambios, sube ese número en **todos** estos lugares (busca `?v=` en el proyecto):

- `index.html` y `control.html` (hoja de estilos y script)
- los `import` al inicio de `js/host.js` y `js/game.js`

Si después de publicar algo se ve raro, recarga con **Ctrl + F5**.

## Probar en tu PC

```powershell
npx http-server -p 5173 -c-1
```

Abre `http://localhost:5173`. Para simular un celular haz clic sobre el QR (abre el control en otra pestaña). Un celular real no puede abrir `localhost`; para probar con el celular conviene publicarlo (además el sensor solo funciona con https; sin https quedan las flechas).

## Notas

- En iPhone, Safari exige un toque para usar el sensor: en el control aparece el botón **“Toca aquí para activar el movimiento”**.
- Si una red muy cerrada (algunas redes corporativas o de colegio) bloquea WebRTC, puede que el celular no logre conectar; con datos móviles o la misma Wi-Fi suele funcionar.
