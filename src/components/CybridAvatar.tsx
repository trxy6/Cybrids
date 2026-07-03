/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { CybridAgent, Role, Emotion } from "../types";

interface CybridAvatarProps {
  agent: CybridAgent;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export default function CybridAvatar({ agent, size = "md", className = "" }: CybridAvatarProps) {
  const { role, emotion, gender, lifespan, energy } = agent;

  // Determine colors based on Role
  const getRoleColors = (r: Role) => {
    switch (r) {
      case Role.GATHERER:
        return {
          primary: "#10b981", // Emerald
          secondary: "#06b6d4", // Cyan
          glow: "rgba(16, 185, 129, 0.4)",
          accent: "#34d399",
        };
      case Role.BUILDER:
        return {
          primary: "#f97316", // Orange
          secondary: "#facc15", // Yellow
          glow: "rgba(249, 115, 22, 0.4)",
          accent: "#fb923c",
        };
      case Role.ARCHITECT:
        return {
          primary: "#0ea5e9", // Sky
          secondary: "#22c55e", // Green
          glow: "rgba(14, 165, 233, 0.4)",
          accent: "#38bdf8",
        };
      case Role.SCHOLAR:
        return {
          primary: "#a855f7", // Purple
          secondary: "#ec4899", // Pink
          glow: "rgba(168, 85, 247, 0.4)",
          accent: "#c084fc",
        };
      default:
        return {
          primary: "#94a3b8",
          secondary: "#64748b",
          glow: "rgba(148, 163, 184, 0.3)",
          accent: "#cbd5e1",
        };
    }
  };

  // Determine animation speeds & properties based on Emotion
  const getEmotionBehaviors = (e: Emotion) => {
    switch (e) {
      case Emotion.HAPPY:
        return {
          pulseSpeed: "duration-700 animate-pulse",
          ringRotation: "animate-[spin_8s_linear_infinite]",
          satelliteCount: 3,
          glitchEffect: false,
          vibeText: "Vibrant Core Harmony",
        };
      case Emotion.ANXIOUS:
        return {
          pulseSpeed: "duration-200 animate-pulse",
          ringRotation: "animate-[spin_2s_linear_infinite]",
          satelliteCount: 4,
          glitchEffect: true,
          vibeText: "Hyper-Oscillating Core",
        };
      case Emotion.LONELY:
        return {
          pulseSpeed: "duration-[3000ms] animate-pulse opacity-40",
          ringRotation: "animate-[spin_20s_linear_infinite]",
          satelliteCount: 1,
          glitchEffect: false,
          vibeText: "Diminished Faint Pulses",
        };
      case Emotion.CURIOUS:
        return {
          pulseSpeed: "duration-1000 animate-pulse",
          ringRotation: "animate-[spin_4s_linear_infinite]",
          satelliteCount: 3,
          glitchEffect: false,
          vibeText: "Radar Scanning Pattern",
        };
      case Emotion.DEPRESSED:
        return {
          pulseSpeed: "duration-[4000ms] opacity-30",
          ringRotation: "animate-[spin_25s_linear_infinite]",
          satelliteCount: 0,
          glitchEffect: false,
          vibeText: "De-energized Inactive",
        };
      case Emotion.EXHAUSTED:
        return {
          pulseSpeed: "duration-[2500ms] animate-pulse opacity-50",
          ringRotation: "animate-[spin_15s_linear_infinite]",
          satelliteCount: 1,
          glitchEffect: false,
          vibeText: "Stasis Cooling Idle",
        };
      case Emotion.NOSTALGIC:
        return {
          pulseSpeed: "duration-1500 animate-pulse",
          ringRotation: "animate-[spin_10s_linear_infinite]",
          satelliteCount: 2,
          glitchEffect: false,
          vibeText: "Phase Shifting Echoes",
        };
      case Emotion.EXISTENTIAL:
        return {
          pulseSpeed: "duration-[2000ms] animate-pulse",
          ringRotation: "animate-[spin_12s_linear_infinite_reverse]",
          satelliteCount: 2,
          glitchEffect: true,
          vibeText: "Nebula Quantum Spin",
        };
      default:
        return {
          pulseSpeed: "duration-1000 animate-pulse",
          ringRotation: "animate-[spin_10s_linear_infinite]",
          satelliteCount: 2,
          glitchEffect: false,
          vibeText: "Nominal Baseline State",
        };
    }
  };

  const colors = getRoleColors(role);
  const emotionProps = getEmotionBehaviors(emotion);

  // Dimensions based on size parameter
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-14 h-14",
    lg: "w-24 h-24",
    xl: "w-36 h-36",
  };

  const pixelSize = {
    sm: 32,
    md: 56,
    lg: 96,
    xl: 144,
  }[size];

  // Draw the central chassis based on Gender / Role combo
  const renderChassis = () => {
    const center = pixelSize / 2;
    const sizeFactor = pixelSize / 4;

    if (gender === "Male") {
      // Masculine: Angular / Hexagonal structure
      return (
        <polygon
          points={`
            ${center},${center - sizeFactor}
            ${center + sizeFactor * 0.9},${center - sizeFactor * 0.5}
            ${center + sizeFactor * 0.9},${center + sizeFactor * 0.5}
            ${center},${center + sizeFactor}
            ${center - sizeFactor * 0.9},${center + sizeFactor * 0.5}
            ${center - sizeFactor * 0.9},${center - sizeFactor * 0.5}
          `}
          fill="url(#coreGradient)"
          stroke={colors.primary}
          strokeWidth={size === "xl" ? 3 : size === "lg" ? 2 : 1.5}
          className={`${emotionProps.pulseSpeed}`}
          style={{ filter: `drop-shadow(0 0 8px ${colors.glow})` }}
        />
      );
    } else {
      // Feminine: Circular / Curvaceous bio-shards
      return (
        <circle
          cx={center}
          cy={center}
          r={sizeFactor * 0.9}
          fill="url(#coreGradient)"
          stroke={colors.primary}
          strokeWidth={size === "xl" ? 3 : size === "lg" ? 2 : 1.5}
          className={`${emotionProps.pulseSpeed}`}
          style={{ filter: `drop-shadow(0 0 8px ${colors.glow})` }}
        />
      );
    }
  };

  // Draw specific cybernetic equipment nodes based on Role
  const renderRoleNodes = () => {
    const center = pixelSize / 2;
    const r = pixelSize / 4;

    switch (role) {
      case Role.GATHERER:
        // Antennas / bio-sensors for gathering resources
        return (
          <>
            <line
              x1={center - r * 0.8}
              y1={center - r * 0.8}
              x2={center - r * 1.3}
              y2={center - r * 1.3}
              stroke={colors.secondary}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx={center - r * 1.3} cy={center - r * 1.3} r="2" fill={colors.accent} className="animate-ping" />
            <line
              x1={center + r * 0.8}
              y1={center - r * 0.8}
              x2={center + r * 1.3}
              y2={center - r * 1.3}
              stroke={colors.secondary}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx={center + r * 1.3} cy={center - r * 1.3} r="2" fill={colors.accent} className="animate-ping" />
          </>
        );
      case Role.BUILDER:
        // Mechanical heavy plates and sparks
        return (
          <>
            <rect
              x={center - r * 1.1}
              y={center + r * 0.7}
              width={r * 2.2}
              height="3"
              rx="1.5"
              fill={colors.secondary}
              stroke={colors.primary}
              strokeWidth="0.5"
            />
            <circle cx={center} cy={center + r * 0.8} r="1.5" fill="#fff" className="animate-pulse" />
          </>
        );
      case Role.ARCHITECT:
        // Floating architectural geometric lines
        return (
          <>
            <rect
              x={center - r * 0.7}
              y={center - r * 0.7}
              width={r * 1.4}
              height={r * 1.4}
              fill="none"
              stroke={colors.accent}
              strokeWidth="0.75"
              strokeDasharray="2,2"
              className="animate-[spin_12s_linear_infinite]"
            />
          </>
        );
      case Role.SCHOLAR:
        // Halo of deep cyber intelligence / neural floating crystal
        return (
          <>
            <circle
              cx={center}
              cy={center}
              r={r * 0.4}
              fill="none"
              stroke={colors.accent}
              strokeWidth="1"
              strokeDasharray="4,1"
              className="animate-spin"
            />
            <polygon
              points={`${center},${center - r * 0.4} ${center + r * 0.35},${center + r * 0.2} ${center - r * 0.35},${center + r * 0.2}`}
              fill={colors.accent}
              className="animate-bounce"
            />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`relative flex items-center justify-center shrink-0 ${sizeClasses[size]} ${className}`}>
      {/* Glow aura */}
      <div
        className="absolute inset-0 rounded-full blur-md opacity-25"
        style={{
          background: `radial-gradient(circle, ${colors.primary} 0%, transparent 70%)`,
        }}
      />

      {/* SVG Canvas */}
      <svg
        width={pixelSize}
        height={pixelSize}
        viewBox={`0 0 ${pixelSize} ${pixelSize}`}
        className="overflow-visible select-none pointer-events-none"
      >
        <defs>
          <radialGradient id="coreGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={colors.secondary} stopOpacity="0.8" />
            <stop offset="85%" stopColor={colors.primary} stopOpacity="0.4" />
            <stop offset="100%" stopColor="#09090b" stopOpacity="0.9" />
          </radialGradient>
        </defs>

        {/* Outer Scanner Ring / Technical Blueprint Circle */}
        <circle
          cx={pixelSize / 2}
          cy={pixelSize / 2}
          r={pixelSize / 2 - (size === "sm" ? 2 : 4)}
          fill="none"
          stroke={colors.primary}
          strokeWidth={size === "sm" ? 0.5 : 1}
          strokeDasharray={size === "sm" ? "2, 3" : "4, 6"}
          className={`${emotionProps.ringRotation} opacity-60`}
        />

        {/* Tactical Crosshair tickmarks (Only for larger views) */}
        {size !== "sm" && (
          <g className="opacity-40" stroke={colors.secondary} strokeWidth="0.75">
            <line x1={pixelSize / 2} y1="0" x2={pixelSize / 2} y2="3" />
            <line x1={pixelSize / 2} y1={pixelSize - 3} x2={pixelSize / 2} y2={pixelSize} />
            <line x1="0" y1={pixelSize / 2} x2="3" y2={pixelSize / 2} />
            <line x1={pixelSize - 3} y1={pixelSize / 2} x2={pixelSize} y2={pixelSize / 2} />
          </g>
        )}

        {/* Scanning Sweeper Line (Rotating vector radar line for curiosity) */}
        {emotion === Emotion.CURIOUS && size !== "sm" && (
          <line
            x1={pixelSize / 2}
            y1={pixelSize / 2}
            x2={pixelSize / 2 + (pixelSize / 2 - 4) * Math.cos(Math.PI / 4)}
            y2={pixelSize / 2 + (pixelSize / 2 - 4) * Math.sin(Math.PI / 4)}
            stroke={colors.accent}
            strokeWidth="0.5"
            className="animate-spin origin-center"
            style={{ transformOrigin: "50% 50%", animationDuration: "3s" }}
          />
        )}

        {/* Chassis Shape & Inner Core */}
        {renderChassis()}

        {/* Role Accessory elements */}
        {size !== "sm" && renderRoleNodes()}

        {/* Dynamic Satellite Orbs reflecting current inventory or mental fragments */}
        {size !== "sm" &&
          Array.from({ length: emotionProps.satelliteCount }).map((_, i) => {
            const center = pixelSize / 2;
            const radius = pixelSize / 2 - 4;
            const angle = (i * 2 * Math.PI) / emotionProps.satelliteCount;
            // Place satellite relative to outer ring
            const cx = center + radius * Math.cos(angle);
            const cy = center + radius * Math.sin(angle);

            return (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r="2"
                fill={colors.accent}
                className={`animate-pulse ${
                  i % 2 === 0 ? "animate-[bounce_1.5s_infinite]" : "animate-[ping_2s_infinite]"
                }`}
                style={{
                  filter: `drop-shadow(0 0 3px ${colors.glow})`,
                  animationDelay: `${i * 300}ms`,
                }}
              />
            );
          })}

        {/* Central lens core (glowing eye in center) */}
        <circle
          cx={pixelSize / 2}
          cy={pixelSize / 2}
          r={size === "sm" ? 1.5 : size === "md" ? 2.5 : 4}
          fill="#fafafa"
          style={{ filter: `drop-shadow(0 0 5px ${colors.secondary})` }}
          className="animate-pulse"
        />
      </svg>

      {/* Critical Status alerts layered on high-def views */}
      {size === "lg" || size === "xl" ? (
        <>
          {lifespan < 30 && (
            <div className="absolute -top-1 -right-1 bg-red-950 border border-red-500 text-red-400 font-mono text-[8px] px-1 py-0.5 rounded animate-pulse font-bold">
              HP CRITICAL
            </div>
          )}
          {energy < 30 && (
            <div className="absolute -bottom-1 -left-1 bg-amber-950 border border-amber-500 text-amber-400 font-mono text-[8px] px-1 py-0.5 rounded animate-pulse font-bold">
              LOW ENERGY
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
