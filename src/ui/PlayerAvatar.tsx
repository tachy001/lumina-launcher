import React from "react";
import { Player } from "@/models/account";

export const PlayerAvatar: React.FC<{
  player?: Player;
  size?: number;
}> = ({ player, size = 38 }) => {
  const raw = Array.isArray(player?.avatar) ? player.avatar[0] : player?.avatar;
  const src = raw
    ? raw.startsWith("data:") || raw.startsWith("/") || raw.startsWith("http")
      ? raw
      : `data:image/png;base64,${raw}`
    : "/images/skins/dummy.png";

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.max(8, Math.round(size * 0.26)),
        overflow: "hidden",
        flexShrink: 0,
        border: "1px solid var(--md-sys-color-outline-variant)",
        backgroundColor: "var(--md-sys-color-surface-container-highest)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <img
        src={src}
        alt={player?.name || "Player"}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          imageRendering: "pixelated",
        }}
      />
    </div>
  );
};
