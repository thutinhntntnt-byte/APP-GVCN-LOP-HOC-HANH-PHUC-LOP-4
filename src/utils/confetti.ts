import confetti from 'canvas-confetti';

export const triggerConfetti = (type: 'flower' | 'firework' | 'stars' | 'victory' = 'flower') => {
  try {
    if (type === 'flower') {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#4EBA96', '#FFC83B', '#FF7D54', '#FF8FA3', '#7BD389'],
        shapes: ['circle'],
        scalar: 1.1,
      });
    } else if (type === 'firework') {
      const count = 180;
      const defaults = {
        origin: { y: 0.6 },
        colors: ['#FFC83B', '#FF7D54', '#4EBA96', '#FF8FA3', '#38BDF8', '#A855F7'],
      };

      const fire = (particleRatio: number, opts: confetti.Options) => {
        confetti({
          ...defaults,
          ...opts,
          particleCount: Math.floor(count * particleRatio),
        });
      };

      fire(0.25, { spread: 26, startVelocity: 55 });
      fire(0.2, { spread: 60 });
      fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
      fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
      fire(0.1, { spread: 120, startVelocity: 45 });
    } else if (type === 'stars') {
      confetti({
        particleCount: 60,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#FFC83B', '#FFAA00', '#FFE600'],
      });
    } else if (type === 'victory') {
      const end = Date.now() + 1.2 * 1000;
      const colors = ['#4EBA96', '#FFC83B', '#FF7D54', '#FF8FA3'];

      (function frame() {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors,
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors,
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      })();
    }
  } catch {
    // Graceful fallback if canvas-confetti is not supported
  }
};
