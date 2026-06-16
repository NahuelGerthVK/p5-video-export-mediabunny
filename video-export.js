import {
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  QUALITY_HIGH,
  WebMOutputFormat,
  canEncodeVideo,
} from "./mediabunny.min.mjs";

// export settings
const FPS = 30; // frames per second
const mode = "mp4"; // "webm" or "mp4"
const FILENAME = "export"; // + timestamp

const VIDEO_FORMATS = {
  mp4: {
    codec: "avc",
    extension: "mp4",
    mimeType: "video/mp4",
    createFormat: () => new Mp4OutputFormat(),
  },
  webm: {
    codec: "vp9",
    extension: "webm",
    mimeType: "video/webm",
    createFormat: () => new WebMOutputFormat(),
  },
};

const startButton = document.querySelector("#start-recording");
const stopButton = document.querySelector("#stop-recording");
const exportStatus = document.querySelector("#export-status");

let recorder = null;

moveCanvasToStageWhenReady();

startButton.addEventListener("click", async () => {
  startButton.disabled = true;

  try {
    recorder = await startRecording({
      canvas: document.querySelector("canvas"),
      fps: FPS,
      mode,
      filename: FILENAME,
      onElapsed(seconds) {
        updateStopButtonTime(seconds);
      },
    });

    showStopButton();
  } catch (error) {
    console.error(error);
    startButton.disabled = false;
  }
});

stopButton.addEventListener("click", async () => {
  if (!recorder) return;

  stopButton.disabled = true;

  try {
    await recorder.stop();
  } catch (error) {
    console.error(error);
  } finally {
    recorder = null;
    showStartButton();
  }
});

async function startRecording(options) {
  const { canvas, fps, mode, filename, onElapsed = () => {} } = options;
  if (!canvas) {
    throw new Error("No canvas found.");
  }

  const format = VIDEO_FORMATS[mode];
  if (!format) {
    throw new Error(`Unknown video mode: ${mode}`);
  }

  const canEncode = await canEncodeVideo(format.codec, {
    width: canvas.width,
    height: canvas.height,
    bitrate: QUALITY_HIGH,
  });

  if (!canEncode) {
    throw new Error(`${mode.toUpperCase()} export is not supported in this browser.`);
  }

  const output = new Output({
    format: format.createFormat(),
    target: new BufferTarget(),
  });
  const source = new CanvasSource(canvas, {
    codec: format.codec,
    bitrate: QUALITY_HIGH,
  });

  output.addVideoTrack(source);
  await output.start();

  const frameDuration = 1 / fps;
  const startedAt = performance.now();
  let frameIndex = 0;
  let isRecording = true;

  onElapsed(0);

  const captureLoop = captureFrames();

  return {
    async stop() {
      isRecording = false;
      await captureLoop;

      source.close();
      await output.finalize();

      const blob = new Blob([output.target.buffer], { type: format.mimeType });
      downloadBlob(blob, `${filename}_${createTimestamp()}.${format.extension}`);
    },
  };

  async function captureFrames() {
    while (isRecording) {
      await nextAnimationFrame();

      const elapsed = (performance.now() - startedAt) / 1000;
      const frameTime = frameIndex * frameDuration;

      if (elapsed >= frameTime) {
        await source.add(frameTime, frameDuration);
        frameIndex += 1;
        onElapsed(elapsed);
      }
    }
  }
}

function nextAnimationFrame() {
  return new Promise((resolve) => window.requestAnimationFrame(resolve));
}

function moveCanvasToStageWhenReady() {
  const stage = document.querySelector(".stage");
  if (!stage) return;

  const existingCanvas = document.querySelector("canvas");
  if (existingCanvas) {
    stage.append(existingCanvas);
    return;
  }

  const observer = new MutationObserver(() => {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;

    stage.append(canvas);
    observer.disconnect();
  });

  observer.observe(document.body, { childList: true });
}

function showStartButton() {
  startButton.disabled = false;
  startButton.classList.remove("is-hidden");
  stopButton.classList.add("is-hidden");
}

function showStopButton() {
  stopButton.disabled = false;
  updateStopButtonTime(0);
  stopButton.classList.remove("is-hidden");
  startButton.classList.add("is-hidden");
}

function updateStopButtonTime(seconds) {
  exportStatus.textContent = `(${seconds.toFixed(1)}s)`;
}

function createTimestamp() {
  const date = new Date();
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join("-") + "_" + [
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join("-");
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.style.display = "none";

  document.body.append(link);
  link.click();

  window.setTimeout(() => {
    link.remove();
    URL.revokeObjectURL(url);
  }, 1000);
}
