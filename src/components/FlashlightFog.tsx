import { useEffect, useRef, useState } from "react";

type Props = {
  danger: boolean; // ghost nearby
  intensity: number; // static intensity 0..1
};

/**
 * Atmospheric overlay: drifting fog, floating motes, vignette flashlight
 * that follows the cursor, and a red danger wash when the ghost is near.
 */
export default function FlashlightFog({ danger, intensity }: Props) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const raf = useRef<number | null>(null);
  const target = useRef({ x: 50, y: 50 });

  useEffect(() => {
    const move = (e: MouseEvent) => {
      target.current = {
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      };
    };
    window.addEventListener("mousemove", move);
    const loop = () => {
      setPos((p) => ({
        x: p.x + (target.current.x - p.x) * 0.12,
        y: p.y + (target.current.y - p.y) * 0.12,
      }));
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", move);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  const motes = useRef(
    Array.from({ length: 18 }).map(() => ({
      left: Math.random() * 100,
      bottom: Math.random() * 30,
      size: 1 + Math.random() * 3,
      dur: 8 + Math.random() * 12,
      delay: Math.random() * 10,
    }))
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {/* Fog layers */}
      <div className="fog-layer" style={{ top: "30%", animationDuration: "20s" }} />
      <div className="fog-layer" style={{ top: "55%", animationDuration: "26s", animationDelay: "-6s", opacity: 0.6 }} />

      {/* Floating motes */}
      {motes.current.map((m, i) => (
        <span
          key={i}
          className="mote"
          style={{
            left: `${m.left}%`,
            bottom: `${m.bottom}%`,
            width: `${m.size}px`,
            height: `${m.size}px`,
            animationDuration: `${m.dur}s`,
            animationDelay: `${m.delay}s`,
          }}
        />
      ))}

      {/* Flashlight (soft light around cursor) */}
      <div
        className="absolute inset-0 transition-opacity"
        style={{
          background: `radial-gradient(circle 260px at ${pos.x}% ${pos.y}%, rgba(120,255,160,0.10), transparent 70%)`,
          mixBlendMode: "screen",
        }}
      />

      {/* Darkness that opens near cursor — gives a "holding a light" feel */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle 200px at ${pos.x}% ${pos.y}%, transparent 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0.78) 100%)`,
          opacity: 0.9 - intensity * 0.3,
        }}
      />

      {/* Red danger wash */}
      {danger && <div className="absolute inset-0 danger-pulse" />}
    </div>
  );
}
