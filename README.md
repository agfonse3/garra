# 🧸 Garra Kawaii

Máquina de garra multijugador para el navegador. La pantalla grande (PC, TV o proyector) muestra la máquina y un **código QR**; cada persona lo escanea con su celular y aparece **su propia garra** en la máquina. Se mueve **inclinando el celular** (sensor de orientación: giroscopio + acelerómetro) y se suelta con el botón **¡ATRAPAR!**. No hay que instalar nada.

## Cómo se juega

1. Abre `index.html` (la versión publicada) en la pantalla grande.
2. Escanea el QR con el celular, escribe tu nombre y toca **¡Jugar!**
3. Inclina el celular ↔ para mover la garra y toca **¡ATRAPAR!** cuando esté encima de un premio.
4. Si lo agarra, la garra lo lleva sola a la caja de **PREMIO** más cercana… si no se resbala en el camino 😱
5. Cualquiera puede tocar **▶ Empezar** para iniciar una partida con tiempo; al terminar se muestra el podio.

- Premios normales: 1 punto · con moño 🎀: 3 puntos · dorados ✨: 5 puntos (son más difíciles).
- Temas: Mezcla, Peluches, Pelotas y Kawaii.
- Hasta 8 jugadores a la vez.
- En la PC también se puede jugar con teclado: ← → mover, Espacio soltar, Enter empezar.
- En el celular: **🎯 Centrar** toma la posición actual como “derecho”, y las flechas ◀ ▶ sirven si el sensor no funciona.

## Cómo funciona la conexión

Es un sitio 100 % estático (sin servidor propio). Los celulares se conectan directo a la pantalla por **WebRTC** usando [PeerJS](https://peerjs.com/); el servidor público gratuito de PeerJS solo se usa para que se “encuentren”. Por eso funciona en GitHub Pages o Vercel sin configurar nada.

```
index.html     → pantalla de la máquina (crea la sala y el QR)
control.html   → control del celular (?sala=CÓDIGO)
js/game.js     → física, garras y dibujo de la máquina
js/prizes.js   → premios kawaii dibujados con canvas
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

## Probar en tu PC

```powershell
npx http-server -p 5173 -c-1
```

Abre `http://localhost:5173`. Para simular un celular abre en otra pestaña el enlace del QR (al hacer clic sobre el QR se abre). Un celular real no puede abrir `localhost`; para probar con el celular conviene publicarlo (y además el sensor solo funciona con https; sin https quedan las flechas).

## Notas

- La pestaña de la máquina debe quedar visible: si el navegador la pone en segundo plano, el juego se pausa.
- En iPhone, Safari pide permiso para usar el sensor de movimiento al tocar **¡Jugar!**: hay que aceptar.
- Si una red muy cerrada (algunas redes corporativas o de colegio) bloquea WebRTC, puede que el celular no logre conectar; con datos móviles o la misma Wi-Fi suele funcionar.
