// Âm thanh tạo trong trình duyệt (Web Audio). Một ngữ cảnh dùng chung, phát một nguồn tại một thời điểm.
// Mọi thứ là tổng hợp: tiếng ồn, mưa giả, hợp âm chậm. Không tải tệp âm thanh nào.
import type { MusicKind } from '../../shared/music';

type Webkit = { webkitAudioContext?: typeof AudioContext };

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let stopCurrent: (() => void) | null = null;

function context(): { ctx: AudioContext; master: GainNode } | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as Webkit).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return { ctx, master: master as GainNode };
}

function noiseBuffer(c: AudioContext, brown: boolean): AudioBuffer {
  const len = c.sampleRate * 4;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else {
      d[i] = w;
    }
  }
  return buf;
}

// Hợp âm chậm: Am – F – C – G, mỗi hợp âm 6 giây.
const CHORDS = [
  [220.0, 261.63, 329.63],
  [174.61, 220.0, 261.63],
  [130.81, 196.0, 261.63],
  [196.0, 246.94, 293.66],
];

function startPad(c: AudioContext, out: AudioNode, cutoff: number, level: number): () => void {
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  filter.Q.value = 0.7;
  const env = c.createGain();
  env.gain.value = level;
  filter.connect(env).connect(out);

  const voices: OscillatorNode[] = [];
  for (const detune of [-7, 0, 7]) {
    for (let k = 0; k < 3; k++) {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.detune.value = detune;
      o.frequency.value = CHORDS[0][k];
      o.connect(filter);
      o.start();
      voices.push(o);
    }
  }
  let step = 0;
  const timer = window.setInterval(() => {
    step = (step + 1) % CHORDS.length;
    const chord = CHORDS[step];
    voices.forEach((o, i) => {
      o.frequency.setTargetAtTime(chord[i % 3], c.currentTime, 1.2);
    });
  }, 6000);
  return () => {
    window.clearInterval(timer);
    voices.forEach(o => {
      try {
        o.stop();
      } catch {
        // đã dừng
      }
      o.disconnect();
    });
    filter.disconnect();
    env.disconnect();
  };
}

function startNoise(c: AudioContext, out: AudioNode, brown: boolean, level: number, bandpass?: number): () => void {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, brown);
  src.loop = true;
  const g = c.createGain();
  g.gain.value = level;
  let node: AudioNode = src;
  if (bandpass) {
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = bandpass;
    f.Q.value = 0.4;
    node.connect(f);
    node = f;
  } else {
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    node.connect(f);
    node = f;
  }
  node.connect(g).connect(out);
  src.start();
  return () => {
    try {
      src.stop();
    } catch {
      // đã dừng
    }
    src.disconnect();
    g.disconnect();
  };
}

/** Nhịp chậm kiểu lo-fi: tiếng trầm ngắn mỗi 1,5 giây. */
function startPulse(c: AudioContext, out: AudioNode): () => void {
  const timer = window.setInterval(() => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = 55;
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(0.25, c.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.5);
    o.connect(g).connect(out);
    o.start();
    o.stop(c.currentTime + 0.55);
    o.onended = () => g.disconnect();
  }, 1500);
  return () => window.clearInterval(timer);
}

export function stopMusic(): void {
  stopCurrent?.();
  stopCurrent = null;
}

/** Phát một kiểu nhạc tổng hợp. Trả về false nếu trình duyệt không có Web Audio. */
export function playKind(kind: MusicKind): boolean {
  const c = context();
  if (!c) return false;
  stopMusic();
  const { ctx: a, master: m } = c;
  const parts: Array<() => void> = [];
  switch (kind) {
    case 'noise':
      parts.push(startNoise(a, m, true, 0.9));
      break;
    case 'rain': {
      const rain = startNoise(a, m, false, 0.35, 1400);
      const low = startNoise(a, m, true, 0.25);
      // Nhịp chậm 0,12 Hz làm mưa lúc to lúc nhỏ.
      const lfo = a.createOscillator();
      const lfoGain = a.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 0.15;
      lfo.connect(lfoGain);
      lfo.start();
      parts.push(rain, low, () => {
        try {
          lfo.stop();
        } catch {
          // đã dừng
        }
        lfo.disconnect();
        lfoGain.disconnect();
      });
      break;
    }
    case 'pad':
      parts.push(startPad(a, m, 700, 0.12));
      break;
    case 'lofi':
      parts.push(startPad(a, m, 480, 0.1), startNoise(a, m, true, 0.05), startPulse(a, m));
      break;
  }
  stopCurrent = () => parts.forEach(p => p());
  return true;
}

export function setVolume(v: number): void {
  if (!ctx || !master) return;
  master.gain.setTargetAtTime(Math.min(1, Math.max(0, v)), ctx.currentTime, 0.05);
}

/** Tiếng báo hết giờ: hai nốt ngắn. Im lặng nếu chưa có ngữ cảnh âm thanh (chưa có thao tác người dùng). */
export function chime(): void {
  if (!ctx || !master) return;
  const a = ctx;
  [880, 1320].forEach((f, i) => {
    const o = a.createOscillator();
    const g = a.createGain();
    const t = a.currentTime + i * 0.35;
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.3, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
    o.connect(g).connect(master as GainNode);
    o.start(t);
    o.stop(t + 1);
  });
}
