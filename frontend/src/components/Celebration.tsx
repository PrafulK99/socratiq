import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

type CelebrationProps = {
  durationMs?: number;
  onComplete?: () => void;
};

export function Celebration({ durationMs = 2200, onComplete }: CelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const myConfetti = confetti.create(canvas, { resize: true, useWorker: true });
    const end = Date.now() + durationMs;

    const interval = window.setInterval(() => {
      const timeLeft = end - Date.now();
      if (timeLeft <= 0) {
        window.clearInterval(interval);
        onComplete?.();
        return;
      }

      const particleCount = Math.ceil(50 * (timeLeft / durationMs));

      myConfetti({
        particleCount,
        startVelocity: 35,
        spread: 360,
        ticks: 70,
        origin: { x: 0.15 + Math.random() * 0.2, y: 0 },
      });
      myConfetti({
        particleCount,
        startVelocity: 35,
        spread: 360,
        ticks: 70,
        origin: { x: 0.65 + Math.random() * 0.2, y: 0 },
      });
    }, 250);

    return () => {
      window.clearInterval(interval);
    };
  }, [durationMs, onComplete]);

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}
