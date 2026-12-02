// Microphone for the voice conversation: waits for speech, records one phrase, notices
// when the person stops talking, and returns it as a small WAV (16 kHz mono, base64).
// Nothing is recorded or sent until someone actually speaks.

const RATE = 16000;
const END_SILENCE = 1.5;   // seconds of quiet that end a phrase
const MAX_PHRASE = 18;     // longest phrase, seconds
const MIN_SPEECH = 0.3;    // shorter sounds (a cough, a click) are ignored
const KEEP = 8;           // seconds kept while waiting, in case the person presses Done
const PRE_ROLL = 0.4;      // kept from before the speech started, so the first sound isn't cut

const WORKLET = `registerProcessor("tap", class extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(2048); this.n = 0; }
  process(inputs) {
    const ch = inputs[0][0];
    if (ch) for (let i = 0; i < ch.length; i++) {
      this.buf[this.n++] = ch[i];
      if (this.n === this.buf.length) { this.port.postMessage(this.buf.slice()); this.n = 0; }
    }
    return true;
  }
});`;

export const micSupported = () => !!(navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode);

export async function openMic() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
  let ctx;
  try {
    ctx = new AudioContext();
    const url = URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" }));
    try { await ctx.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
    await ctx.resume();
  } catch (err) {
    stream.getTracks().forEach((t) => t.stop());
    ctx?.close();
    throw err;
  }
  const tap = new AudioWorkletNode(ctx, "tap", { numberOfOutputs: 0 });
  ctx.createMediaStreamSource(stream).connect(tap);
  let onBlock = null;
  const recent = []; // loudness of the last 3 s, to know how noisy the room is
  tap.port.onmessage = (e) => onBlock?.(e.data);

  return {
    // Resolves with { wav } after a phrase, or {} when `idle` seconds pass without speech or it is
    // cancelled. Aborting `finish` ("Done" button) sends what was said so far without waiting.
    listen({ signal, finish, idle = 45, onSpeech, onLevel } = {}) {
      return new Promise((resolve) => {
        let blocks = [], speaking = false, spoken = 0, quiet = 0, waited = 0, loud = 0, peak = 0, smooth = 0;
        const length = () => (blocks.length * (blocks[0]?.length || 0)) / ctx.sampleRate;
        const done = (result) => { onBlock = null; signal?.removeEventListener("abort", stop); finish?.removeEventListener("abort", now); resolve(result); };
        const stop = () => done({});
        const now = () => done(blocks.length ? { wav: toWav(blocks, ctx.sampleRate) } : {});
        if (signal?.aborted) return resolve({});
        signal?.addEventListener("abort", stop);
        finish?.addEventListener("abort", now);
        stream.getAudioTracks()[0].onended = stop; // microphone unplugged or permission taken away
        onBlock = (b) => {
          const dt = b.length / ctx.sampleRate;
          let sum = 0;
          for (const v of b) sum += v * v;
          const rms = Math.sqrt(sum / b.length);
          recent.push(rms);
          if (recent.length > 3 / dt) recent.shift();
          // Room noise = the quietest fifth of the last 3 s: speech has pauses, steady noise doesn't
          const floor = Math.min(0.08, [...recent].sort((x, y) => x - y)[Math.floor(recent.length / 5)]);
          smooth = smooth * 0.6 + rms * 0.4;
          onLevel?.(Math.min(1, Math.sqrt(rms) * 1.8));
          blocks.push(b);
          if (!speaking) {
            loud = rms > Math.max(0.01, floor * 2.2) ? loud + dt : Math.max(0, loud - dt);
            waited += dt;
            while (length() > KEEP) blocks.shift(); // kept for the Done button
            if (loud >= 0.12) {
              while (length() > PRE_ROLL + loud) blocks.shift();
              speaking = true; spoken = loud; quiet = 0; peak = smooth; onSpeech?.();
            } else if (waited > idle) done({});
            return;
          }
          // The person near the microphone is louder than the room, so a clear drop from their
          // own loudness counts as a pause even when the room is noisy.
          peak = Math.max(smooth, peak * 0.995);
          const isLoud = smooth > Math.max(0.006, floor * 1.6, peak * 0.14) || smooth > peak * 0.5;
          if (isLoud) { spoken += dt; quiet = 0; } else quiet += dt;
          if (quiet < END_SILENCE && length() < MAX_PHRASE) return;
          if (spoken >= MIN_SPEECH) return now();
          blocks = []; speaking = false; spoken = quiet = loud = 0; // just a noise: keep waiting
        };
      });
    },
    close() {
      onBlock = null;
      tap.port.onmessage = null;
      stream.getTracks().forEach((t) => t.stop());
      ctx.close();
    },
  };
}

function toWav(blocks, rate) {
  const all = new Float32Array(blocks.reduce((n, b) => n + b.length, 0));
  let at = 0;
  for (const b of blocks) { all.set(b, at); at += b.length; }
  const step = Math.max(1, rate / RATE);
  const n = Math.floor(all.length / step);
  const view = new DataView(new ArrayBuffer(44 + n * 2));
  const str = (o, s) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF"); view.setUint32(4, 36 + n * 2, true); str(8, "WAVEfmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, Math.round(rate / step), true); view.setUint32(28, Math.round(rate / step) * 2, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true); str(36, "data"); view.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const from = Math.floor(i * step), to = Math.max(from + 1, Math.floor((i + 1) * step));
    let sum = 0;
    for (let j = from; j < to; j++) sum += all[j]; // averaging avoids harsh artefacts
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sum / (to - from))) * 32767, true);
  }
  const bytes = new Uint8Array(view.buffer);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
