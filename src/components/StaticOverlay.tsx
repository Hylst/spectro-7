type Props = { intensity: number }; // 0..1

export default function StaticOverlay({ intensity }: Props) {
  if (intensity <= 0.01) return null;
  return (
    <div
      className="static-noise pointer-events-none absolute inset-0 z-40 mix-blend-screen"
      style={{ opacity: intensity * 0.65 }}
    />
  );
}
