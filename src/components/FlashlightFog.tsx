import { useEffect, useRef, useState } from "react";

type Props = {
  danger: boolean;
  intensity: number;
};

/**
 * Atmospheric overlay: drifting fog, floating motes, vignette flashlight
 * that follows the pointer, and a red danger wash when the entity is near.
 */
export default function FlashlightFog({ danger, intensity }: Props) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const raf = useRef<number | null>(null);
  const target = useRef({ x: 50, y: 50 });

  useEffect(() => {
    const move = (event: PointerEvent) => {
      target.current = {
        x: (event.clientX / window.innerWidth) * 100,
        y: (event.clientY / window.innerHeight) * 100,
      };
    };
    window.addEventListener("pointermove", move, { passive: true });
    const loop = () => {
      setPos((current) => ({
        x: current.x + (target.current.x - current.x) * 0.12,
        y: current.y + (target.current.y - current.y) * 0.12,
      }));
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", move);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  const motes = useRef(
    Array.from({ length: 18 }).map(() => ({
      left: Math.random() * 100,
      bottom: Math.random() * 30,
      size: 1 + Math.random() * 3,
      duration: 8 + Math.random() * 12,
      delay: Math.random() * 10,
    })),
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
      <div className="fog-layer" style={{ top: "30%", animationDuration: "20s" }} />
      <div
        className="fog-layer"
        style={{ top: "55%", animationDuration: "26s", animationDelay: "-6s", opacity: 0.6 }}
      />

      {motes.current.map((mote, index) => (
        <span
          key={index}
          className="mote"
          style={{
            left: `${mote.left}%`,
            bottom: `${mote.bottom}%`,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            animationDuration: `${mote.duration}s`,
            animationDelay: `${mote.delay}s`,
          }}
        />
      ))}

      <div
        className="absolute inset-0 transition-opacity"
        style={{
          background: `radial-gradient(circle 260px at ${pos.x}% ${pos.y}%, rgba(120,255,160,0.10), transparent 70%)`,
          mixBlendMode: "screen",
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle 240px at ${pos.x}% ${pos.y}%, transparent 0%, rgba(0,0,0,0.22) 55%, rgba(0,0,0,0.5) 100%)`,
          opacity: 0.78 - intensity * 0.2,
        }}
      />

      {danger && <div className="absolute inset-0 danger-pulse" />}
    </div>
  );
}
