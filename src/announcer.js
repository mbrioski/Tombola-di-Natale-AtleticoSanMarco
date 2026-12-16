import smorfia from "./smorfia.json";

const clips = import.meta.glob("./assets/smorfia/*.mp3", {
  eager: true,
  query: "?url",
  import: "default",
});

let context;
let source;
let current;

const tones = new Set();
function chime(party = false) {
  if (!context) return;
  (party
    ? [523, 659, 784, 1047, 784, 1047, 1318, 1568, 2093]
    : [659, 988, 1318]
  ).forEach((frequency, i) => {
    const tone = context.createOscillator(),
      gain = context.createGain();
    const time = context.currentTime + i * 0.095;
    if (party) tone.type = "triangle";
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.8);
    tone.connect(gain).connect(context.destination);
    tones.add(tone);
    tone.onended = () => tones.delete(tone);
    tone.start(time);
    tone.stop(time + 0.81);
  });
}

export function stopAnnouncement() {
  for (const tone of tones) tone.stop();
  tones.clear();
  current?.abort();
  current = null;
  if (source) {
    source.onended = null;
    source.stop();
    source = null;
  }
}

// Unlock audio on the button click and load just this draw during the animation.
export function prepareAnnouncement(
  number,
  { draw = false, prize = false } = {},
) {
  stopAnnouncement();
  const request = new AbortController();
  current = request;
  const { signal } = request;
  const buffer = (async () => {
    context ??= new AudioContext();
    const ready = context.resume();
    if (draw) chime();
    await ready;
    const response = await fetch(clips[`./assets/smorfia/${number}.mp3`], {
      signal,
    });
    if (!response.ok) throw new Error("Missing announcement");
    return context.decodeAudioData(await response.arrayBuffer());
  })().catch(() => null);

  const onFinish = () => {
    if (prize && !signal.aborted) chime(true);
  };
  return async () => {
    const data = await buffer;
    if (signal.aborted) return;
    if (!data) {
      if (window.speechSynthesis) {
        const text = [number, ...smorfia[number]].filter(Boolean).join("! ");
        const voice = new SpeechSynthesisUtterance(text);
        voice.lang = "it-IT";
        voice.pitch = 1.15;
        voice.onend = () => {
          if (!signal.aborted) onFinish();
        };
        signal.addEventListener("abort", () => speechSynthesis.cancel(), {
          once: true,
        });
        speechSynthesis.speak(voice);
      } else onFinish();
      return;
    }
    source = context.createBufferSource();
    source.buffer = data;
    source.connect(context.destination);
    source.onended = () => {
      source = null;
      onFinish();
    };
    source.start();
  };
}
