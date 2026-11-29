import type { GhostType, Room } from "../game/types";

type Props = {
  room: Room;
  ghost: GhostType;
  ghostNearby: boolean;
  signal: number;
  index: number;
};

export default function RoomCamera({ room, ghost, ghostNearby, signal, index }: Props) {
  return (
    <div
      className={`room-camera ${ghostNearby ? "room-camera-danger" : ""}`}
      data-testid="room-camera"
    >
      <img
        src={room.image}
        alt={`Vue de la pièce : ${room.name}`}
        className="room-camera-image"
        width="640"
        height="360"
        decoding="async"
      />
      <div className="room-camera-scanlines" aria-hidden="true" />
      <div className="room-camera-vignette" aria-hidden="true" />

      {ghostNearby && (
        <img
          src={ghost.portrait}
          alt=""
          aria-hidden="true"
          className="room-camera-ghost"
          width="512"
          height="512"
          decoding="async"
        />
      )}

      <div className="room-camera-top">
        <span>CAM {String(index + 1).padStart(2, "0")} · {room.name.toUpperCase()}</span>
        <span className={ghostNearby ? "text-red-300" : "text-emerald-300"}>
          SIGNAL {signal > 66 ? "▮▮▮" : signal > 33 ? "▮▮▯" : "▮▯▯"}
        </span>
      </div>

      <div className="room-camera-bottom">
        <span className="text-emerald-200">{room.blurb}</span>
        <span className="blink text-[10px] text-red-300">● REC</span>
      </div>

      {ghostNearby && (
        <div className="absolute left-1/2 top-3 z-20 -translate-x-1/2 border border-red-500/60 bg-black/70 px-2 py-0.5 text-[11px] tracking-widest text-red-300 glow-red">
          PRÉSENCE DÉTECTÉE
        </div>
      )}
    </div>
  );
}
