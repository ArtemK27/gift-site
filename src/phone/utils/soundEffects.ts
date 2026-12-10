import { getAudioContext, getGlobalSound } from './haptics';

export const playTapSound = (freq = 440, duration = 0.04) => {
  if (!getGlobalSound()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + duration);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio context errors
  }
};

export const playGlitchSound = () => {
  if (!getGlobalSound()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.15));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, ctx.currentTime);
    filter.Q.setValueAtTime(3, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start();
  } catch {
    // Ignore
  }
};

export const playNotificationSound = () => {
  if (!getGlobalSound()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [
      { freq: 587.33, start: 0, dur: 0.12 },
      { freq: 880.0, start: 0.08, dur: 0.35 },
    ].forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + start);

      gain.gain.setValueAtTime(0.12, now + start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + start);
      osc.stop(now + start + dur);
    });
  } catch {
    // Ignore
  }
};

export const playUnlockSound = () => {
  if (!getGlobalSound()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [400, 600, 900, 1200].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);

      gain.gain.setValueAtTime(0.15, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.2);
    });
  } catch {
    // Ignore
  }
};

export const playScratchSound = () => {
  if (!getGlobalSound()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200 + Math.random() * 300, ctx.currentTime);

    gain.gain.setValueAtTime(0.03, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.03);
  } catch {
    // Ignore
  }
};

export const playChimeSound = (freq = 1174.66) => {
  if (!getGlobalSound()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [
      { f: freq, gainVal: 0.08, decay: 0.6 },
      { f: freq * 2.76, gainVal: 0.03, decay: 0.3 },
      { f: freq * 5.4, gainVal: 0.015, decay: 0.15 },
    ].forEach(({ f, gainVal, decay }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);

      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + decay);
    });
  } catch {
    // Ignore
  }
};

export const playFrogCroakSound = () => {
  if (!getGlobalSound()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const filter1 = ctx.createBiquadFilter();
    const gain1 = ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(145, now);
    osc1.frequency.exponentialRampToValueAtTime(310, now + 0.065);
    osc1.frequency.exponentialRampToValueAtTime(195, now + 0.115);

    filter1.type = 'bandpass';
    filter1.Q.setValueAtTime(4.5, now);
    filter1.frequency.setValueAtTime(420, now);
    filter1.frequency.exponentialRampToValueAtTime(920, now + 0.06);
    filter1.frequency.exponentialRampToValueAtTime(540, now + 0.115);

    gain1.gain.setValueAtTime(0.001, now);
    gain1.gain.linearRampToValueAtTime(0.22, now + 0.015);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc1.connect(filter1);
    filter1.connect(gain1);
    gain1.connect(ctx.destination);

    osc1.start(now);
    osc1.stop(now + 0.125);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(290, now + 0.02);
    osc2.frequency.exponentialRampToValueAtTime(520, now + 0.075);

    gain2.gain.setValueAtTime(0.001, now + 0.02);
    gain2.gain.linearRampToValueAtTime(0.09, now + 0.035);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    osc2.start(now + 0.02);
    osc2.stop(now + 0.1);
  } catch {
    // Ignore
  }
};

export const playAirlockOpenSound = (stage: 'door' | 'gears' = 'door') => {
  if (!getGlobalSound()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(stage === 'door' ? 145 : 185, now);
    subOsc.frequency.exponentialRampToValueAtTime(stage === 'door' ? 38 : 52, now + 0.36);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.26, now + 0.02);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 0.4);

    const clangOsc = ctx.createOscillator();
    const clangGain = ctx.createGain();
    clangOsc.type = 'sawtooth';
    clangOsc.frequency.setValueAtTime(stage === 'door' ? 310 : 420, now + 0.015);
    clangOsc.frequency.exponentialRampToValueAtTime(stage === 'door' ? 95 : 140, now + 0.22);

    clangGain.gain.setValueAtTime(0.11, now + 0.015);
    clangGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    clangOsc.connect(clangGain);
    clangGain.connect(ctx.destination);
    clangOsc.start(now + 0.015);
    clangOsc.stop(now + 0.25);

    const duration = stage === 'door' ? 0.55 : 0.45;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((Math.PI * i) / bufferSize);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.setValueAtTime(2.2, now + 0.03);
    bandpass.frequency.setValueAtTime(stage === 'door' ? 1900 : 2400, now + 0.03);
    bandpass.frequency.exponentialRampToValueAtTime(480, now + duration);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now + 0.03);
    noiseGain.gain.linearRampToValueAtTime(0.18, now + 0.09);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noise.start(now + 0.03);
  } catch {
    // Ignore
  }
};

export const playCameraShutterSound = () => {
  if (!getGlobalSound()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const createShutterClick = (offset: number, pitch: number, gainPeak: number) => {
      const dur = 0.028;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.006));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(pitch, now + offset);
      filter.Q.setValueAtTime(1.8, now + offset);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(gainPeak, now + offset);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now + offset);

      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch * 0.65, now + offset);
      osc.frequency.exponentialRampToValueAtTime(180, now + offset + 0.022);
      oGain.gain.setValueAtTime(gainPeak * 0.55, now + offset);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.022);
      osc.connect(oGain);
      oGain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.024);
    };

    createShutterClick(0, 2600, 0.28);
    createShutterClick(0.055, 1950, 0.22);
  } catch {
    // Ignore
  }
};
