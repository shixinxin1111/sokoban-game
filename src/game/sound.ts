type ToneOptions = {
  frequency: number;
  duration: number;
  type?: OscillatorType;
  volume?: number;
  slideTo?: number;
};

function createTone(context: AudioContext, options: ToneOptions) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  const volume = options.volume ?? 0.08;

  oscillator.type = options.type ?? "sine";
  oscillator.frequency.setValueAtTime(options.frequency, now);

  if (options.slideTo) {
    oscillator.frequency.exponentialRampToValueAtTime(
      options.slideTo,
      now + options.duration,
    );
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + options.duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + options.duration + 0.02);
}

export function createSoundController() {
  let context: AudioContext | null = null;

  function getContext() {
    context ??= new AudioContext();

    if (context.state === "suspended") {
      void context.resume();
    }

    return context;
  }

  function play(options: ToneOptions) {
    try {
      createTone(getContext(), options);
    } catch {
      // 音效是增强体验，失败时不影响游戏主流程。
    }
  }

  return {
    playMove() {
      play({
        frequency: 150,
        duration: 0.055,
        type: "triangle",
        volume: 0.045,
        slideTo: 95,
      });
    },
    playPush() {
      play({
        frequency: 150,
        duration: 0.055,
        type: "triangle",
        volume: 0.045,
        slideTo: 95,
      });
    },
    playPushOnTarget() {
      play({
        frequency: 262,
        duration: 0.08,
        type: "triangle",
        volume: 0.045,
        slideTo: 330,
      });
      window.setTimeout(() => {
        play({
          frequency: 392,
          duration: 0.08,
          type: "sine",
          volume: 0.038,
          slideTo: 440,
        });
      }, 65);
    },
    playBlocked() {
      play({
        frequency: 58,
        duration: 0.075,
        type: "sine",
        volume: 0.044,
        slideTo: 44,
      });
    },
    playWin() {
      play({
        frequency: 392,
        duration: 0.09,
        type: "triangle",
        volume: 0.055,
        slideTo: 494,
      });
      window.setTimeout(() => {
        play({
          frequency: 523,
          duration: 0.12,
          type: "triangle",
          volume: 0.055,
          slideTo: 659,
        });
      }, 90);
    },
  };
}
