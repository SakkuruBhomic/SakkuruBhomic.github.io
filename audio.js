// A quiet, locally synthesized loop. Audio starts only on a deliberate tap.
const soundButton = document.querySelector('#sound');
let audio,
  mix,
  beat = 0,
  nextNote = 0,
  timer;
const chords = [
  [146.83, 220, 277.18, 329.63, 369.99],
  [110, 164.81, 246.94, 277.18, 329.63],
  [123.47, 185, 220, 293.66, 369.99],
  [98, 146.83, 220, 246.94, 293.66],
];
function tone(frequency, start, duration, volume, attack) {
  const osc = audio.createOscillator();
  const envelope = audio.createGain();
  osc.type = 'sine';
  osc.frequency.value = frequency;
  envelope.gain.setValueAtTime(0.00001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + attack);
  envelope.gain.exponentialRampToValueAtTime(0.00001, start + duration);
  osc.connect(envelope).connect(mix);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}
function schedule() {
  if (nextNote < audio.currentTime) nextNote = audio.currentTime + 0.03;
  while (nextNote < audio.currentTime + 0.4) {
    const step = beat % 8;
    const chord = chords[Math.floor(beat / 8) % chords.length];
    if (!step)
      chord.slice(0, 4).forEach((note, i) => tone(note, nextNote + i * 0.045, 7, 0.075, 0.65));
    const note = [2, -1, 3, 1, 4, -1, 3, -1][step];
    if (note !== -1) tone(chord[note] * 2, nextNote, 2.25, 0.04, 0.035);
    beat++;
    nextNote += 0.55;
  }
}
soundButton.addEventListener('click', async () => {
  soundButton.disabled = true;
  try {
    if (!audio) {
      audio = new AudioContext();
      mix = audio.createGain();
      mix.gain.value = 0.0001;
      mix.connect(audio.destination);
    }
    const playing = soundButton.getAttribute('aria-pressed') === 'true';
    if (!playing) {
      await audio.resume();
      mix.gain.setTargetAtTime(0.65, audio.currentTime, 0.07);
      nextNote = audio.currentTime + 0.02;
      beat = 0;
      schedule();
      timer = setInterval(schedule, 160);
    } else {
      clearInterval(timer);
      mix.gain.setTargetAtTime(0.00001, audio.currentTime, 0.035);
      const old = audio;
      window.setTimeout(() => old.close(), 260);
      audio = undefined;
    }
    soundButton.setAttribute('aria-pressed', String(!playing));
    soundButton.querySelector('span').textContent = playing ? 'Sound off' : 'Sound on';
    soundButton.setAttribute('aria-label', playing ? 'Enable ambient sound' : 'Mute ambient sound');
    soundButton.querySelector('use').setAttribute('href', playing ? '#i-mute' : '#i-volume');
  } catch {
    clearInterval(timer);
    soundButton.hidden = true;
  } finally {
    soundButton.disabled = false;
  }
});
window.addEventListener('pagehide', () => {
  if (soundButton.getAttribute('aria-pressed') === 'true') soundButton.click();
});
