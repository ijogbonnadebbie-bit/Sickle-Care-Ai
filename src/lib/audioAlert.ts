// Web Audio API emergency siren beacon synthesizer
let audioCtx: AudioContext | null = null;
let oscillator: OscillatorNode | null = null;
let gainNode: GainNode | null = null;
let intervalId: number | null = null;

export const startEmergencySiren = () => {
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    if (oscillator) {
      stopEmergencySiren();
    }

    oscillator = audioCtx.createOscillator();
    gainNode = audioCtx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();

    // High-low alternating siren frequency sweep (600Hz -> 900Hz)
    let high = false;
    intervalId = window.setInterval(() => {
      if (oscillator && audioCtx) {
        const nextFreq = high ? 600 : 880;
        oscillator.frequency.exponentialRampToValueAtTime(nextFreq, audioCtx.currentTime + 0.2);
        high = !high;
      }
    }, 400);
  } catch (err) {
    console.warn('Audio siren start failed:', err);
  }
};

export const stopEmergencySiren = () => {
  try {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    if (oscillator) {
      oscillator.stop();
      oscillator.disconnect();
      oscillator = null;
    }
    if (gainNode) {
      gainNode.disconnect();
      gainNode = null;
    }
  } catch (err) {
    console.warn('Audio siren stop error:', err);
  }
};
