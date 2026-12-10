const WIDTH = 720;
const HEIGHT = 1280;

function ready(video: HTMLVideoElement, event: 'loadeddata' | 'seeked', signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      video.removeEventListener(event, complete);
      video.removeEventListener('error', fail);
      signal.removeEventListener('abort', cancel);
    };
    const complete = () => { cleanup(); resolve(); };
    const fail = () => { cleanup(); reject(new Error('The browser could not decode this video.')); };
    const cancel = () => { cleanup(); reject(signal.reason); };
    const timer = window.setTimeout(fail, 15000);
    video.addEventListener(event, complete, { once: true });
    video.addEventListener('error', fail, { once: true });
    signal.addEventListener('abort', cancel, { once: true });
    if (signal.aborted) cancel();
  });
}

export async function exportPortraitClip(options: {
  url: string; start: number; end: number; fit: string; caption: string; audio: boolean;
  signal: AbortSignal; progress: (fraction: number) => void;
}) {
  if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) {
    throw new Error('This browser does not support local video export. Try a current desktop browser.');
  }
  const video = document.createElement('video');
  video.playsInline = true;
  video.preload = 'auto';
  const audio = options.audio ? new AudioContext() : null;
  let stream: MediaStream | undefined;
  try {
    if (audio) await audio.resume();
    else video.muted = true;
    const loaded = ready(video, 'loadeddata', options.signal);
    video.src = options.url;
    await loaded;
    if (options.start > 0) {
      const seeking = ready(video, 'seeked', options.signal);
      video.currentTime = options.start;
      await seeking;
    }

    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const context = canvas.getContext('2d');
    if (!context || !video.videoWidth || !video.videoHeight) throw new Error('The file has no readable video track.');
    const ratio = Math[options.fit === 'crop' ? 'max' : 'min'](WIDTH / video.videoWidth, HEIGHT / video.videoHeight);
    const width = video.videoWidth * ratio;
    const height = video.videoHeight * ratio;
    context.font = 'bold 42px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const words = options.caption.trim().split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    for (const word of words) {
      const last = lines[lines.length - 1];
      if (last && context.measureText(last + ' ' + word).width <= WIDTH - 100) lines[lines.length - 1] = last + ' ' + word;
      else lines.push(word);
    }
    const paint = () => {
      context.fillStyle = '#0f172a';
      context.fillRect(0, 0, WIDTH, HEIGHT);
      context.drawImage(video, (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height);
      if (lines.length) {
        const y = HEIGHT - 100 - lines.length * 52;
        context.fillStyle = 'rgba(0,0,0,.78)';
        context.fillRect(32, y - 16, WIDTH - 64, lines.length * 52 + 24);
        context.fillStyle = '#fff';
        lines.forEach((line, i) => context.fillText(line, WIDTH / 2, y + i * 52 + 24, WIDTH - 96));
      }
    };
    paint();
    stream = canvas.captureStream(30);
    if (audio) {
      const destination = audio.createMediaStreamDestination();
      audio.createMediaElementSource(video).connect(destination);
      destination.stream.getAudioTracks().forEach((track) => stream?.addTrack(track));
    }
    const mimeType = ['video/webm;codecs=vp8,opus', 'video/mp4', 'video/webm'].find((type) => MediaRecorder.isTypeSupported(type));
    const recorder = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), videoBitsPerSecond: 3000000 });
    const chunks: Blob[] = [];
    return await new Promise<{ blob: Blob; extension: string }>((resolve, reject) => {
      let timer = 0;
      let failed = false;
      const cleanup = () => {
        clearInterval(timer);
        video.pause();
        video.removeEventListener('ended', finish);
        video.removeEventListener('error', videoError);
        options.signal.removeEventListener('abort', cancel);
      };
      const finish = () => {
        cleanup();
        if (recorder.state !== 'inactive') recorder.stop();
      };
      const fail = (error: unknown) => { failed = true; finish(); reject(error); };
      const cancel = () => fail(options.signal.reason);
      const videoError = () => fail(new Error('The source video could not be played.'));
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = () => {
        cleanup();
        if (failed) return;
        const type = recorder.mimeType || chunks[0]?.type || 'video/webm';
        if (!chunks.length) { reject(new Error('The browser did not record any video.')); return; }
        resolve({ blob: new Blob(chunks, { type }), extension: type.includes('mp4') ? 'mp4' : 'webm' });
      };
      recorder.onerror = () => fail(new Error('Video encoding failed in this browser.'));
      video.addEventListener('ended', finish, { once: true });
      video.addEventListener('error', videoError, { once: true });
      options.signal.addEventListener('abort', cancel, { once: true });
      if (options.signal.aborted) { cancel(); return; }
      recorder.start();
      void video.play().then(() => {
        if (recorder.state === 'inactive') return;
        timer = window.setInterval(() => {
          if (video.currentTime >= options.end) { finish(); return; }
          paint();
          options.progress((video.currentTime - options.start) / (options.end - options.start));
        }, 1000 / 30);
      }, fail);
    });
  } finally {
    video.pause();
    video.removeAttribute('src');
    video.load();
    stream?.getTracks().forEach((track) => track.stop());
    if (audio) await audio.close();
  }
}
