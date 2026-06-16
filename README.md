# p5 Video Export (with Mediabunny)

Record a p5.js canvas as `.mp4` or `.webm` with Mediabunny.

![Preview](/preview.jpg)

---

## How to use

- Add this to your `index.html`

```html
<!-- video export -->
<script src="video-export.js" type="module"></script>
```

Keep these files in the same folder:

- `video-export.js`
- `mediabunny.min.mjs`
- `p5.min.js`
- `sketch.js`

Use a normal p5 sketch:

```js
function setup() {
  createCanvas(720, 900);
}

function draw() {
  background(0);
}
```

## Settings

Edit these values at the top of `video-export.js`:

```js
// export settings
const FPS = 30; // frames per second
const mode = "mp4"; // "webm" or "mp4"
const FILENAME = "export"; // + timestamp
```
Files are downloaded with a timestamp:

```text
p5-video-export_2026-06-16_15-42-09.mp4
```