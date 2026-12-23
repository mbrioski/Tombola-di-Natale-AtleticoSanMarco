import smorfia from "./smorfia.json" with { type: "json" };

export function announcementText(number) {
  const [phrase, translation] = smorfia[number];
  return `${number}! ${translation || phrase}`;
}

let context;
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
}

// Unlock the chimes on click, then speak when the ball is revealed.
export function prepareAnnouncement(
  number,
  { draw = false, prize = false } = {},
) {
  stopAnnouncement();
  current = new AbortController();
  const { signal } = current;
  if (window.AudioContext && draw) {
    context ??= new AudioContext();
    context.resume().catch(() => {});
    chime();
  }

  const onFinish = () => {
    if (prize && !signal.aborted) chime(true);
  };
  return () => {
    if (signal.aborted) return;
    if (!window.speechSynthesis) return onFinish();
    const voice = new SpeechSynthesisUtterance(announcementText(number));
    voice.lang = "it-IT";
    voice.pitch = 1.15;
    voice.onend = onFinish;
    voice.onerror = onFinish;
    signal.addEventListener("abort", () => speechSynthesis.cancel(), {
      once: true,
    });
    speechSynthesis.speak(voice);
  };
}
