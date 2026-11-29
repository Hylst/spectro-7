type Props = {
  opacity: number;
  portrait: string;
};

/** A spectral portrait that fades in when the entity is close. */
export default function GhostApparition({ opacity, portrait }: Props) {
  if (opacity <= 0.02) return null;
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[25] flex items-center justify-center overflow-hidden"
      style={{ opacity }}
      aria-hidden="true"
    >
      <img
        src={portrait}
        alt=""
        className="ghost-portrait slow-float"
        width="512"
        height="512"
        decoding="async"
      />
    </div>
  );
}
