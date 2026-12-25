// Synthesized engine note. Recorded samples are still to be added.
export function createAudio() {
  let ctx: AudioContext | undefined;
  let osc: OscillatorNode;
  let gain: GainNode;
  return {
    start() {
      if (ctx) { void ctx.resume(); return; }
      ctx = new AudioContext();
      osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.frequency.value = 600;
      gain = ctx.createGain();
      gain.gain.value = 0;
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start();
    },
    mute() { if (ctx) gain.gain.value = 0; },
    engine(speed: number, boost: boolean) {
      if (!ctx) return;
      osc.frequency.value = 45 + (speed % 14) * 7 + speed * 1.4 + (boost ? 40 : 0);
      gain.gain.value = 0.05;
    },
  };
}
