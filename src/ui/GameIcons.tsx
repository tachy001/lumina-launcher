import React from "react";
import { ModLoaderType } from "@/enums/instance";

export const LuminaBrandIcon: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0, display: "block" }}
  >
    <defs>
      <linearGradient id="lumina-bg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="55%" stopColor="#1a68d1" />
        <stop offset="100%" stopColor="#1d4ed8" />
      </linearGradient>
      <linearGradient id="lumina-wing" x1="18" y1="14" x2="46" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#dbeafe" />
      </linearGradient>
      <radialGradient id="lumina-core" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#lumina-bg)" />
    <rect x="4.75" y="4.75" width="54.5" height="54.5" rx="15.25" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="1.5" />
    <circle cx="32" cy="32" r="14" fill="url(#lumina-core)" opacity="0.7" />
    <path
      d="M32 14L47 23V41L32 50L17 41V23L32 14Z"
      fill="url(#lumina-wing)"
      fillOpacity="0.22"
      stroke="#ffffff"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M32 17L36.5 27.5L47 32L36.5 36.5L32 47L27.5 36.5L17 32L27.5 27.5L32 17Z"
      fill="#ffffff"
    />
    <circle cx="32" cy="32" r="3.6" fill="#fbbf24" />
  </svg>
);

export const LoaderIcon: React.FC<{
  loaderType?: ModLoaderType | string;
  optifine?: boolean;
  size?: number;
}> = ({ loaderType, optifine, size = 38 }) => {
  const lt = String(loaderType || "").toLowerCase();

  if (lt === "fabric") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={{ flexShrink: 0 }}>
        <rect x="2" y="2" width="44" height="44" rx="12" fill="#f3ebd8" stroke="#d4c3a1" strokeWidth="1.5" />
        <rect x="13" y="10" width="22" height="28" rx="4" fill="#d9c6a3" />
        <rect x="15" y="13" width="18" height="22" rx="2" fill="#fbf6eb" />
        <path d="M18 19H30M18 24H30M18 29H25" stroke="#9c8259" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="11" y="9" width="26" height="4" rx="2" fill="#8b6b43" />
        <rect x="11" y="35" width="26" height="4" rx="2" fill="#8b6b43" />
      </svg>
    );
  }

  if (lt === "forge" || lt === "legacyforge") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={{ flexShrink: 0 }}>
        <rect x="2" y="2" width="44" height="44" rx="12" fill="#334155" stroke="#475569" strokeWidth="1.5" />
        <path
          d="M11 20H37L34 25H29L31 33H17L19 25H13L11 20Z"
          fill="#e2e8f0"
        />
        <rect x="15" y="33" width="18" height="4" rx="1.5" fill="#94a3b8" />
        <circle cx="24" cy="13.5" r="3.5" fill="#f59e0b" />
      </svg>
    );
  }

  if (lt === "neoforge") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={{ flexShrink: 0 }}>
        <rect x="2" y="2" width="44" height="44" rx="12" fill="#fff1e6" stroke="#fdba74" strokeWidth="1.5" />
        <path d="M24 9L38 17V31L24 39L10 31V17L24 9Z" fill="#ea580c" />
        <path d="M24 9L38 17L24 24L10 17L24 9Z" fill="#fb923c" />
        <path d="M24 24L38 17V31L24 39V24Z" fill="#c2410c" />
        <circle cx="24" cy="24" r="4.5" fill="#fef3c7" />
      </svg>
    );
  }

  if (lt === "quilt") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={{ flexShrink: 0 }}>
        <rect x="2" y="2" width="44" height="44" rx="12" fill="#f5f3ff" stroke="#ddd6fe" strokeWidth="1.5" />
        <rect x="11" y="11" width="12" height="12" rx="3" fill="#f43f5e" />
        <rect x="25" y="11" width="12" height="12" rx="3" fill="#8b5cf6" />
        <rect x="11" y="25" width="12" height="12" rx="3" fill="#0ea5e9" />
        <rect x="25" y="25" width="12" height="12" rx="3" fill="#10b981" />
      </svg>
    );
  }

  if (optifine) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={{ flexShrink: 0 }}>
        <rect x="2" y="2" width="44" height="44" rx="12" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="12" fill="#dc2626" />
        <circle cx="24" cy="24" r="7" fill="#fef3c7" />
      </svg>
    );
  }

  // Vanilla GrassBlock isometric voxel
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={{ flexShrink: 0 }}>
      <rect x="2" y="2" width="44" height="44" rx="12" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1.5" />
      <path d="M24 9L38 17L24 25L10 17L24 9Z" fill="#4ade80" />
      <path d="M10 17L24 25V39L10 31V17Z" fill="#92400e" />
      <path d="M24 25L38 17V31L24 39V25Z" fill="#78350f" />
      <path d="M10 17L24 25V29L10 21V17Z" fill="#22c55e" />
      <path d="M24 25L38 17V21L24 29V25Z" fill="#16a34a" />
    </svg>
  );
};
