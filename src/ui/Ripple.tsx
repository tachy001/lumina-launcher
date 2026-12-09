import React, { useCallback, useState } from "react";

interface RippleWave {
  id: number;
  x: number;
  y: number;
  size: number;
}

export const useRipple = () => {
  const [waves, setWaves] = useState<RippleWave[]>([]);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.8;
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const id = Date.now() + Math.random();
    setWaves((prev) => [...prev.slice(-3), { id, x, y, size }]);
    window.setTimeout(() => {
      setWaves((prev) => prev.filter((w) => w.id !== id));
    }, 520);
  }, []);

  return { waves, onPointerDown };
};

export const Ripple: React.FC<{ waves: RippleWave[] }> = ({ waves }) => (
  <span
    aria-hidden="true"
    style={{
      position: "absolute",
      inset: 0,
      overflow: "hidden",
      borderRadius: "inherit",
      pointerEvents: "none",
    }}
  >
    {waves.map((wave) => (
      <span
        key={wave.id}
        style={{
          position: "absolute",
          left: wave.x,
          top: wave.y,
          width: wave.size,
          height: wave.size,
          borderRadius: "9999px",
          backgroundColor: "currentColor",
          opacity: 0.16,
          transform: "scale(0)",
          animation: "m3-ripple-expand 520ms cubic-bezier(0.2, 0, 0, 1) forwards",
        }}
      />
    ))}
  </span>
);
