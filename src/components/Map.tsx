/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { GridCell, CybridAgent, Role, Emotion } from "../types";
import { 
  Compass, 
  ShieldAlert, 
  Activity, 
  Sparkles, 
  Flame, 
  Skull,
  MousePointer, 
  Flame as FlameIcon, 
  UserPlus, 
  CloudRain, 
  Award, 
  Brain, 
  Cpu, 
  Eye
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getCybridAppearanceDescription, getCybridActionDescription } from "../utils/visualProfile";
import CybridAvatar from "./CybridAvatar";

interface MapProps {
  grid: GridCell[][];
  agents: CybridAgent[];
  selectedAgentId: string | null;
  onSelectAgent: (id: string) => void;
  activeCrisis: string;
  onCellClick?: (x: number, y: number) => void;
  onIgniteCell?: (x: number, y: number) => void;
  onExtinguishCell?: (x: number, y: number) => void;
  onSpawnAgent?: (x: number, y: number) => void;
}

// Visual state tracking for smooth 2D interpolations
interface AgentVisualState {
  id: string;
  x: number; // floating-point grid position
  y: number;
  angle: number;
  pulseTimer: number;
  trail: { x: number; y: number; alpha: number }[];
}

// Weather rain streak state
interface RainStreak {
  x: number;
  y: number;
  length: number;
  speed: number;
  opacity: number;
}

export default function Map({
  grid,
  agents,
  selectedAgentId,
  onSelectAgent,
  activeCrisis,
  onCellClick,
  onIgniteCell,
  onExtinguishCell,
  onSpawnAgent,
}: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Tools state
  // "inspect" = select agents/cells
  // "spark" = ignite cell (orange octagon)
  // "rain" = extinguish cell (blue droplet)
  // "spawn" = spawn cybrid (green sprout)
  const [activeTool, setActiveTool] = useState<"inspect" | "spark" | "rain" | "spawn">("inspect");
  const [hoveredAgentId, setHoveredAgentId] = useState<string | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 500, height: 500 });
  const [mouseGridPos, setMouseGridPos] = useState<{ x: number; y: number } | null>(null);

  // References to keep visual states persistent across renders
  const agentStatesRef = useRef<Record<string, AgentVisualState>>({});
  const rainStreaksRef = useRef<RainStreak[]>([]);
  const animationFrameId = useRef<number | null>(null);

  // Find currently selected agent
  const selectedAgent = agents.find(a => a.id === selectedAgentId);

  // Initialize rain streaks once or adapt to crisis
  useEffect(() => {
    const streaks: RainStreak[] = [];
    const count = activeCrisis === "none" ? 30 : activeCrisis === "wildfire" ? 15 : 60;
    for (let i = 0; i < count; i++) {
      streaks.push({
        x: Math.random() * 500,
        y: Math.random() * 500,
        length: Math.random() * 15 + 5,
        speed: Math.random() * 4 + 2,
        opacity: Math.random() * 0.15 + 0.05,
      });
    }
    rainStreaksRef.current = streaks;
  }, [activeCrisis]);

  // Resize listener using ResizeObserver to ensure canvas fits perfectly
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        // Keep square aspect ratio for optimal grid display
        const size = Math.max(320, Math.min(width, 540));
        setCanvasSize({ width: size, height: size });
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Main Canvas animation and render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const render = () => {
      const { width, height } = canvasSize;
      
      // Clear with dark, spacey background
      ctx.fillStyle = "#030712"; // Deep carbon grey / dark space
      ctx.fillRect(0, 0, width, height);

      // 1. Draw Tech Grid Floor Backdrop
      const gridCount = 11;
      const cellW = width / gridCount;
      const cellH = height / gridCount;

      // Draw faint scanlines
      ctx.strokeStyle = "rgba(16, 185, 129, 0.03)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= gridCount; i++) {
        // Vertical lines
        ctx.beginPath();
        ctx.moveTo(i * cellW, 0);
        ctx.lineTo(i * cellW, height);
        ctx.stroke();

        // Horizontal lines
        ctx.beginPath();
        ctx.moveTo(0, i * cellH);
        ctx.lineTo(width, i * cellH);
        ctx.stroke();
      }

      // Draw terrain cells
      for (let y = 0; y < gridCount; y++) {
        for (let x = 0; x < gridCount; x++) {
          const cell = grid[y]?.[x];
          if (!cell) continue;

          const cx = x * cellW;
          const cy = y * cellH;

          // Draw specific cyber plates for non-grass terrain
          if (cell.type === "forest") {
            ctx.fillStyle = "rgba(16, 185, 129, 0.05)";
            ctx.fillRect(cx + 2, cy + 2, cellW - 4, cellH - 4);
            
            // Draw minimalist green circuit node
            ctx.strokeStyle = "rgba(16, 185, 129, 0.25)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(cx + 4, cy + 4, cellW - 8, cellH - 8);
            
            // Draw little green leaf/branch vector inside
            ctx.fillStyle = "rgba(16, 185, 129, 0.6)";
            ctx.beginPath();
            ctx.arc(cx + cellW / 2, cy + cellH / 2 - 2, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(cx + cellW / 2, cy + cellH / 2 - 2);
            ctx.lineTo(cx + cellW / 2 - 4, cy + cellH / 2 + 5);
            ctx.lineTo(cx + cellW / 2 + 4, cy + cellH / 2 + 5);
            ctx.closePath();
            ctx.fill();
          } 
          else if (cell.type === "river") {
            ctx.fillStyle = "rgba(14, 165, 233, 0.08)";
            ctx.fillRect(cx + 1, cy + 1, cellW - 2, cellH - 2);

            // Flowing water digital lines
            ctx.strokeStyle = "rgba(14, 165, 233, 0.35)";
            ctx.lineWidth = 1.2;
            const flowOffset = (Date.now() / 200) % (cellW - 8);
            ctx.beginPath();
            ctx.moveTo(cx + 4, cy + cellH / 2);
            ctx.bezierCurveTo(
              cx + 4 + cellW / 3, cy + cellH / 2 - 4,
              cx + 4 + (cellW * 2) / 3, cy + cellH / 2 + 4,
              cx + cellW - 4, cy + cellH / 2
            );
            ctx.stroke();
          } 
          else if (cell.type === "ruins") {
            ctx.fillStyle = "rgba(148, 163, 184, 0.05)";
            ctx.fillRect(cx + 2, cy + 2, cellW - 4, cellH - 4);

            // Tech ancient ruins - nested wireframe boxes
            ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
            ctx.lineWidth = 1;
            ctx.strokeRect(cx + 5, cy + 5, cellW - 10, cellH - 10);
            ctx.strokeRect(cx + 10, cy + 10, cellW - 20, cellH - 20);
          } 
          else if (cell.type === "fire") {
            ctx.fillStyle = "rgba(239, 68, 68, 0.12)";
            ctx.fillRect(cx + 1, cy + 1, cellW - 2, cellH - 2);

            // Flickering threat warning frame
            const pulseAlpha = 0.3 + Math.sin(Date.now() / 150) * 0.15;
            ctx.strokeStyle = `rgba(239, 68, 68, ${pulseAlpha})`;
            ctx.lineWidth = 2;
            ctx.strokeRect(cx + 2, cy + 2, cellW - 4, cellH - 4);

            // Vector fire core
            ctx.fillStyle = "rgba(249, 115, 22, 0.75)";
            ctx.beginPath();
            const time = Date.now() / 100;
            ctx.moveTo(cx + cellW / 2, cy + 5 + Math.sin(time) * 3);
            ctx.quadraticCurveTo(cx + cellW - 6, cy + cellH - 6, cx + cellW / 2 + 6, cy + cellH - 5);
            ctx.quadraticCurveTo(cx + cellW / 2, cy + cellH - 12, cx + cellW / 2 - 6, cy + cellH - 5);
            ctx.quadraticCurveTo(cx + 6, cy + cellH - 6, cx + cellW / 2, cy + 5 + Math.sin(time) * 3);
            ctx.closePath();
            ctx.fill();

            // Fire sparks particles drifting up
            ctx.fillStyle = "rgba(251, 146, 60, 0.9)";
            for (let s = 0; s < 2; s++) {
              const sx = cx + 8 + Math.random() * (cellW - 16);
              const sy = cy + 8 + ((Date.now() / 10 + s * 20) % (cellH - 12));
              ctx.fillRect(sx, cy + cellH - sy + cy, 1.5, 1.5);
            }
          } 
          else if (cell.type === "ash") {
            ctx.fillStyle = "rgba(63, 63, 70, 0.08)";
            ctx.fillRect(cx + 2, cy + 2, cellW - 4, cellH - 4);
            
            // Defunct ash cross
            ctx.strokeStyle = "rgba(82, 82, 91, 0.25)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(cx + 8, cy + 8);
            ctx.lineTo(cx + cellW - 8, cy + cellH - 8);
            ctx.moveTo(cx + cellW - 8, cy + 8);
            ctx.lineTo(cx + 8, cy + cellH - 8);
            ctx.stroke();
          }

          // Resource texturing (compact vector nodes)
          if (cell.resource && cell.resource.amount > 0 && cell.type !== "fire") {
            const resType = cell.resource.type;
            const rx = cx + 8;
            const ry = cy + 10;
            ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
            ctx.font = "bold 7px monospace";
            
            let resChar = "";
            let resCol = "#94a3b8";
            if (resType === "wood") { resChar = "Y"; resCol = "#10b981"; }
            else if (resType === "water") { resChar = "~"; resCol = "#0ea5e9"; }
            else if (resType === "berries") { resChar = "*"; resCol = "#ec4899"; }
            else if (resType === "stone") { resChar = "H"; resCol = "#a1a1aa"; }

            ctx.fillStyle = resCol;
            ctx.fillText(`${resChar}${Math.round(cell.resource.amount)}`, rx, ry);
          }
        }
      }

      // Draw highlighted hovered coordinate overlay (tactical selector)
      if (mouseGridPos) {
        const mx = mouseGridPos.x * cellW;
        const my = mouseGridPos.y * cellH;
        
        ctx.strokeStyle = activeTool === "spark" ? "rgba(249, 115, 22, 0.7)" :
                          activeTool === "rain" ? "rgba(14, 165, 233, 0.7)" :
                          activeTool === "spawn" ? "rgba(16, 185, 129, 0.7)" : "rgba(168, 85, 247, 0.6)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(mx + 1, my + 1, cellW - 2, cellH - 2);
        
        // Corner bracket design on tactical cursor
        ctx.fillStyle = ctx.strokeStyle;
        const bracketL = 5;
        // Top Left
        ctx.fillRect(mx + 1, my + 1, bracketL, 1.5);
        ctx.fillRect(mx + 1, my + 1, 1.5, bracketL);
        // Top Right
        ctx.fillRect(mx + cellW - bracketL - 1, my + 1, bracketL, 1.5);
        ctx.fillRect(mx + cellW - 1.5 - 1, my + 1, 1.5, bracketL);
        // Bottom Left
        ctx.fillRect(mx + 1, my + cellH - bracketL - 1, 1.5, bracketL);
        ctx.fillRect(mx + 1, my + cellH - 1.5 - 1, bracketL, 1.5);
        // Bottom Right
        ctx.fillRect(mx + cellW - 1.5 - 1, my + cellH - bracketL - 1, 1.5, bracketL);
        ctx.fillRect(mx + cellW - bracketL - 1, my + cellH - 1.5 - 1, bracketL, 1.5);
      }

      // 2. Draw Weather Rain Streams (Falling atmospheric data lines)
      ctx.lineWidth = 0.8;
      rainStreaksRef.current.forEach(streak => {
        // Adjust coloring based on crisis
        if (activeCrisis === "solar_flare") {
          ctx.strokeStyle = `rgba(249, 115, 22, ${streak.opacity})`; // Solar heat wind
        } else if (activeCrisis === "wildfire") {
          ctx.strokeStyle = `rgba(180, 83, 9, ${streak.opacity * 0.8})`; // Ash soot drifting
        } else {
          ctx.strokeStyle = `rgba(100, 116, 139, ${streak.opacity})`; // Gentle cyan/blue cyber rain
        }

        ctx.beginPath();
        ctx.moveTo(streak.x, streak.y);
        ctx.lineTo(streak.x - (activeCrisis === "solar_flare" ? 4 : 0.5), streak.y + streak.length);
        ctx.stroke();

        // Downward drift
        streak.y += streak.speed;
        if (activeCrisis === "solar_flare") streak.x -= 1; // sideways drift

        if (streak.y > height) {
          streak.y = -streak.length;
          streak.x = Math.random() * width;
        }
      });

      // 3. Update & Draw Cybrid Agents
      const updatedVisuals: Record<string, AgentVisualState> = {};
      const easeSpeed = 0.055; // Ease factor for smooth slides
      
      agents.forEach(agent => {
        // Retrieve or initialize the smooth coordinate state for this agent
        let vState = agentStatesRef.current[agent.id];
        const destX = agent.x;
        const destY = agent.y;

        if (!vState) {
          vState = {
            id: agent.id,
            x: destX,
            y: destY,
            angle: 0,
            pulseTimer: Math.random() * Math.PI,
            trail: []
          };
        }

        // Calculate heading angle based on movement direction
        const dx = destX - vState.x;
        const dy = destY - vState.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 3.5) {
          // Snap if teleported or huge jump to prevent weird infinite trails
          vState.x = destX;
          vState.y = destY;
        } else if (dist > 0.01) {
          // Smooth glide slide
          vState.x += dx * easeSpeed;
          vState.y += dy * easeSpeed;
          const targetAngle = Math.atan2(dy, dx);
          // Angle interpolation
          let angleDiff = targetAngle - vState.angle;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          vState.angle += angleDiff * 0.15;
        } else {
          // Idle floating micro-drift
          vState.pulseTimer += 0.015;
          vState.x = destX + Math.sin(vState.pulseTimer) * 0.02;
          vState.y = destY + Math.cos(vState.pulseTimer * 1.5) * 0.02;
        }

        // Map visual coordinates to canvas pixel positions
        const px = (vState.x + 0.5) * cellW;
        const py = (vState.y + 0.5) * cellH;

        // Push trailing particle dots
        vState.trail.push({ x: px, y: py, alpha: 1.0 });
        if (vState.trail.length > 12) {
          vState.trail.shift();
        }

        // Keep updated state
        updatedVisuals[agent.id] = vState;

        // Draw particle trail (Glowing trail dots)
        vState.trail.forEach((tPoint, index) => {
          tPoint.alpha *= 0.88; // decay
          const trailRadius = 1.2 + (index / vState.trail.length) * 1.8;
          
          let trailColor = "rgba(236, 72, 153, 0.35)"; // Pink default trail from image
          if (agent.role === Role.GATHERER) trailColor = `rgba(16, 185, 129, ${tPoint.alpha * 0.4})`;
          else if (agent.role === Role.BUILDER) trailColor = `rgba(249, 115, 22, ${tPoint.alpha * 0.4})`;
          else if (agent.role === Role.ARCHITECT) trailColor = `rgba(14, 165, 233, ${tPoint.alpha * 0.4})`;
          else if (agent.role === Role.SCHOLAR) trailColor = `rgba(168, 85, 247, ${tPoint.alpha * 0.4})`;

          ctx.fillStyle = trailColor;
          ctx.beginPath();
          ctx.arc(tPoint.x, tPoint.y, trailRadius, 0, Math.PI * 2);
          ctx.fill();
        });

        // DRAW CYBRID SPECIMEN (Minimalist Vector Art matching uploaded design)
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(vState.angle);

        // Styling parameters
        let pColor = "#94a3b8"; // Primary stroke color
        let sColor = "#64748b"; // Secondary core glow color
        if (agent.role === Role.GATHERER) { pColor = "#10b981"; sColor = "#06b6d4"; }
        else if (agent.role === Role.BUILDER) { pColor = "#f97316"; sColor = "#facc15"; }
        else if (agent.role === Role.ARCHITECT) { pColor = "#0ea5e9"; sColor = "#22c55e"; }
        else if (agent.role === Role.SCHOLAR) { pColor = "#a855f7"; sColor = "#ec4899"; }

        // Core central pulse size
        const slowPulse = 1 + Math.sin(Date.now() / 250) * 0.15;
        const isSelected = selectedAgentId === agent.id;
        const isHovered = agent.id === hoveredAgentId;

        // Core outer focus ring (Selected indicator)
        if (isSelected) {
          ctx.strokeStyle = "rgba(168, 85, 247, 0.85)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, 16 + Math.sin(Date.now() / 120) * 2, 0, Math.PI * 2);
          ctx.stroke();
          
          ctx.setLineDash([2, 4]);
          ctx.strokeRect(-18, -18, 36, 36);
          ctx.setLineDash([]);
        }

        // Draw role-specific geometric wireframe skeletal stick-figure
        ctx.strokeStyle = pColor;
        ctx.lineWidth = isSelected || isHovered ? 2.0 : 1.2;
        ctx.fillStyle = sColor;

        if (agent.role === Role.GATHERER) {
          // GATHERER: Leaf/organic branched antenna structure with circular sensors
          ctx.beginPath();
          ctx.moveTo(-10, 0); // Spine
          ctx.lineTo(8, 0);
          ctx.stroke();

          // Left/Right scanning branches
          ctx.beginPath();
          ctx.moveTo(2, 0);
          ctx.lineTo(-2, -6);
          ctx.moveTo(2, 0);
          ctx.lineTo(-2, 6);
          
          // Outer sensors
          ctx.moveTo(8, 0);
          ctx.lineTo(12, -4);
          ctx.moveTo(8, 0);
          ctx.lineTo(12, 4);
          ctx.stroke();

          // Sensor dot tips
          ctx.fillStyle = pColor;
          ctx.beginPath();
          ctx.arc(12, -4, 1.5, 0, Math.PI * 2);
          ctx.arc(12, 4, 1.5, 0, Math.PI * 2);
          ctx.arc(-2, -6, 1.2, 0, Math.PI * 2);
          ctx.arc(-2, 6, 1.2, 0, Math.PI * 2);
          ctx.fill();
        } 
        else if (agent.role === Role.BUILDER) {
          // BUILDER: Heavy industrial truss / hexagonal skeletal outline
          ctx.beginPath();
          ctx.strokeRect(-6, -6, 12, 12); // Sturdy box
          ctx.moveTo(-6, -6);
          ctx.lineTo(6, 6);
          ctx.moveTo(6, -6);
          ctx.lineTo(-6, 6);
          ctx.stroke();

          // Piston limbs
          ctx.beginPath();
          ctx.moveTo(-6, -3);
          ctx.lineTo(-11, -3);
          ctx.lineTo(-11, -5);
          ctx.moveTo(6, -3);
          ctx.lineTo(11, -3);
          ctx.lineTo(11, -5);
          ctx.stroke();

          // Heavy pads
          ctx.fillStyle = pColor;
          ctx.fillRect(-12, -6, 2, 3);
          ctx.fillRect(10, -6, 2, 3);
        } 
        else if (agent.role === Role.ARCHITECT) {
          // ARCHITECT: Concentric triangular engineering compass layout
          ctx.beginPath();
          // Equilateral triangle
          ctx.moveTo(9, 0);
          ctx.lineTo(-6, -7);
          ctx.lineTo(-6, 7);
          ctx.closePath();
          ctx.stroke();

          // Inner blueprint divider line
          ctx.beginPath();
          ctx.moveTo(9, 0);
          ctx.lineTo(-6, 0);
          ctx.stroke();

          // Orbit guide node
          ctx.strokeStyle = "rgba(14, 165, 233, 0.4)";
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.stroke();
        } 
        else {
          // SCHOLAR: Vertical diamond with double-axis sub-orbits
          ctx.beginPath();
          ctx.moveTo(0, -9);
          ctx.lineTo(6, 0);
          ctx.lineTo(0, 9);
          ctx.lineTo(-6, 0);
          ctx.closePath();
          ctx.stroke();

          // Orbital data poles
          ctx.beginPath();
          ctx.moveTo(-8, 0);
          ctx.lineTo(8, 0);
          ctx.stroke();
          
          ctx.fillStyle = pColor;
          ctx.beginPath();
          ctx.arc(-8, 0, 1.5, 0, Math.PI * 2);
          ctx.arc(8, 0, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Center visual core (glowing micro lens eye)
        ctx.fillStyle = "#fafafa";
        ctx.beginPath();
        ctx.arc(0, 0, 2 * slowPulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // DRAW COMPACT HUD TAG (Floating monospaced nameplate, exactly as in image)
        ctx.save();
        
        // Define tag coordinates (offset from agent core, drawing a neat connecting pointer)
        const tagX = px + 14;
        const tagY = py - 18;

        // Thin link pointer lines
        ctx.strokeStyle = "rgba(113, 113, 122, 0.45)"; // Zinc-500
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(tagX - 2, tagY + 4);
        ctx.stroke();

        // Draw name box
        const text = `${agent.name.toUpperCase()} [G${agent.generation}]`;
        ctx.font = "7px monospace";
        const textWidth = ctx.measureText(text).width;
        
        ctx.fillStyle = "rgba(3, 7, 18, 0.85)"; // Semi-opaque black
        ctx.strokeStyle = isSelected ? "rgba(168, 85, 247, 0.65)" : "rgba(39, 39, 42, 0.85)";
        ctx.lineWidth = 1;
        ctx.fillRect(tagX - 3, tagY - 6, textWidth + 6, 10);
        ctx.strokeRect(tagX - 3, tagY - 6, textWidth + 6, 10);

        // Fill text inside box
        ctx.fillStyle = isSelected ? "#e9d5ff" : "#f4f4f5"; // white/purple highlight
        ctx.fillText(text, tagX, tagY + 1.5);

        ctx.restore();
      });

      // Maintain visual positions dictionary
      agentStatesRef.current = updatedVisuals;

      // Loop frame
      animationFrameId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [agents, grid, canvasSize, selectedAgentId, hoveredAgentId, activeCrisis, activeTool, mouseGridPos]);

  // Handle canvas mouse move to highlight grid cell coordinates under cursor
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const gridX = Math.min(10, Math.max(0, Math.floor((x / canvasSize.width) * 11)));
    const gridY = Math.min(10, Math.max(0, Math.floor((y / canvasSize.height) * 11)));

    setMouseGridPos({ x: gridX, y: gridY });
  };

  const handleCanvasMouseLeave = () => {
    setMouseGridPos(null);
  };

  // Click on the Canvas
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!mouseGridPos) return;

    // Check if active tool is click-based grid action
    if (activeTool === "spark") {
      onIgniteCell?.(mouseGridPos.x, mouseGridPos.y);
      return;
    }
    if (activeTool === "rain") {
      onExtinguishCell?.(mouseGridPos.x, mouseGridPos.y);
      return;
    }
    if (activeTool === "spawn") {
      onSpawnAgent?.(mouseGridPos.x, mouseGridPos.y);
      return;
    }

    // Default 'inspect' tool: search for nearest Cybrid agent to select
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const cellW = canvasSize.width / 11;
    const cellH = canvasSize.height / 11;

    let nearestAgent: CybridAgent | null = null;
    let minDistance = 24; // Threshold to register selection clicks

    agents.forEach(agent => {
      const vState = agentStatesRef.current[agent.id];
      const ax = vState ? vState.x : agent.x;
      const ay = vState ? vState.y : agent.y;

      const px = (ax + 0.5) * cellW;
      const py = (ay + 0.5) * cellH;

      const dist = Math.hypot(clickX - px, clickY - py);
      if (dist < minDistance) {
        minDistance = dist;
        nearestAgent = agent;
      }
    });

    if (nearestAgent) {
      onSelectAgent((nearestAgent as CybridAgent).id);
    } else {
      // Trigger default cell click action in App.tsx
      onCellClick?.(mouseGridPos.x, mouseGridPos.y);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-start" id="interactive-2d-biosphere-root">
      {/* ==================== LEFT COLUMN: HARDWARE-ACCELERATED 2D WORLD ==================== */}
      <div className="lg:col-span-7 border border-zinc-800/60 bg-[#060814]/90 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-[0_0_40px_rgba(3,7,18,0.8)] relative overflow-hidden flex flex-col items-center">
        {/* Aesthetic design watermarks */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.01)_0%,transparent_70%)] pointer-events-none" />

        {/* Tactical Header */}
        <div className="w-full flex items-center justify-between mb-4 border-b border-zinc-900 pb-3 relative z-10">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-purple-400 animate-[spin_12s_linear_infinite]" />
            <h2 className="text-[10px] sm:text-xs font-semibold tracking-widest text-zinc-300 font-mono uppercase">
              Omni-Grid Vector Spectrometer
            </h2>
          </div>
          
          <div className="flex items-center gap-2.5 font-mono text-[9px] sm:text-xs">
            {activeCrisis !== "none" && (
              <span className="flex items-center gap-1 text-orange-400 bg-orange-950/30 border border-orange-900/30 px-2 py-0.5 rounded-full animate-pulse">
                <ShieldAlert className="w-3 h-3" />
                {activeCrisis.toUpperCase()}
              </span>
            )}
            <span className="text-zinc-600">Continuous 2D Canvas</span>
          </div>
        </div>

        {/* Real-time Rendering Canvas Port */}
        <div 
          ref={containerRef} 
          className="relative w-full aspect-square max-w-[500px] border border-zinc-900/80 rounded-xl bg-black overflow-hidden shadow-inner flex items-center justify-center cursor-crosshair group"
        >
          {/* Hardware-accelerated canvas */}
          <canvas
            ref={canvasRef}
            width={canvasSize.width}
            height={canvasSize.height}
            onMouseMove={handleCanvasMouseMove}
            onMouseLeave={handleCanvasMouseLeave}
            onClick={handleCanvasClick}
            className="w-full h-full block"
          />

          {/* Active Tool coordinate watermark readout inside canvas */}
          {mouseGridPos && (
            <div className="absolute bottom-3 left-3 bg-[#030712]/90 border border-zinc-900 px-2 py-1 rounded font-mono text-[8px] text-zinc-400 pointer-events-none uppercase">
              <span className="text-purple-400 font-bold">X: 0{mouseGridPos.x}</span> | <span className="text-purple-400 font-bold">Y: 0{mouseGridPos.y}</span> | SEC_TERR: {grid[mouseGridPos.y]?.[mouseGridPos.x]?.type || "N/A"}
            </div>
          )}
        </div>

        {/* ==================== AESTHETIC 2D CONTROL MENU DOCK (AS IN PHOTO) ==================== */}
        <div className="mt-5 w-full max-w-[340px] bg-zinc-950/80 border border-zinc-900 p-2.5 rounded-full flex items-center justify-around shadow-2xl relative z-10">
          {/* Ignite Spark (Orange Octagon) */}
          <button
            onClick={() => setActiveTool(activeTool === "spark" ? "inspect" : "spark")}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              activeTool === "spark" 
                ? "bg-amber-500 text-black font-bold scale-110 shadow-[0_0_15px_rgba(245,158,11,0.6)]" 
                : "bg-zinc-900 text-amber-500 border border-zinc-850 hover:bg-zinc-850"
            }`}
            title="Ignite Wildfire (Spark Fire on Coordinate)"
          >
            <Flame className="w-5 h-5" />
          </button>

          {/* Selector / Default Tool (Central Focus) */}
          <button
            onClick={() => setActiveTool("inspect")}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
              activeTool === "inspect" 
                ? "bg-purple-600 text-white font-bold scale-110 shadow-[0_0_20px_rgba(168,85,247,0.7)]" 
                : "bg-zinc-900 text-zinc-400 border border-zinc-850 hover:bg-zinc-850"
            }`}
            title="Spectrometer Inspector Tool"
          >
            <Compass className={`w-7 h-7 ${activeTool === "inspect" ? "animate-spin" : ""}`} style={{ animationDuration: "12s" }} />
          </button>

          {/* Drench Rain Cloud (Blue Droplet) */}
          <button
            onClick={() => setActiveTool(activeTool === "rain" ? "inspect" : "rain")}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              activeTool === "rain" 
                ? "bg-sky-500 text-black font-bold scale-110 shadow-[0_0_15px_rgba(14,165,233,0.6)]" 
                : "bg-zinc-900 text-sky-400 border border-zinc-850 hover:bg-zinc-850"
            }`}
            title="Extinguish Fire (Drench Coordinate)"
          >
            <CloudRain className="w-5 h-5" />
          </button>

          {/* Spawner (Green Sprout) */}
          <button
            onClick={() => setActiveTool(activeTool === "spawn" ? "inspect" : "spawn")}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              activeTool === "spawn" 
                ? "bg-emerald-500 text-black font-bold scale-110 shadow-[0_0_15px_rgba(16,185,129,0.6)]" 
                : "bg-zinc-900 text-emerald-400 border border-zinc-850 hover:bg-zinc-850"
            }`}
            title="Spawn Custom Cybrid (Materialize at Coordinate)"
          >
            <UserPlus className="w-5 h-5" />
          </button>
        </div>

        {/* Current Active Tool feedback instructions */}
        <div className="text-[9px] font-mono text-zinc-500 uppercase mt-3 tracking-widest text-center">
          {activeTool === "inspect" && "👉 CLICK TO INSPECT CYBRIDS OR DROP DIVINE BREAD"}
          {activeTool === "spark" && "🔥 CLICK ANYWHERE ON VECTOR MAP TO SPARK WILDFIRE"}
          {activeTool === "rain" && "💧 CLICK ON BURNING SECTORS TO EXTINGUISH FLAMES"}
          {activeTool === "spawn" && "➕ CLICK ON ANY POSITION TO MATERIALIZE A NEW CYBRID"}
        </div>
      </div>

      {/* ==================== RIGHT COLUMN: HOLOGRAPHIC SPECIMEN HUD & BIOMETRICS ==================== */}
      <div className="lg:col-span-5 border border-zinc-800/50 bg-[#060814]/90 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-2xl flex flex-col gap-4 relative overflow-hidden min-h-[500px]">
        {/* Atmospheric scanning horizontal scanline */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0)_95%,rgba(168,85,247,0.03)_98%,rgba(168,85,247,0.03)_100%)] bg-[size:100%_40px] animate-[scroll_35s_linear_infinite] pointer-events-none" />

        {/* Observation HUD Header */}
        <div className="flex items-center justify-between border-b border-zinc-900 pb-3 relative z-10">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-400 animate-pulse" />
            <h3 className="text-xs font-semibold tracking-wider text-zinc-300 font-mono uppercase">
              Biosphere Specimen HUD
            </h3>
          </div>
          <span className="text-[8px] font-mono text-zinc-500 tracking-widest uppercase bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-900">
            Observation Deck
          </span>
        </div>

        {selectedAgent ? (
          /* ================= ACTIVE SELECTION HUD ================= */
          <div className="flex flex-col gap-4 relative z-10 animate-fade-in">
            {/* Holographic specimen rotation screen */}
            <div className="relative flex flex-col items-center justify-center py-4 bg-black/90 border border-zinc-900/80 rounded-2xl overflow-hidden h-44 shadow-inner">
              {/* Radar circular mesh vector */}
              <div className="absolute w-32 h-32 rounded-full border border-purple-500/5 flex items-center justify-center animate-pulse">
                <div className="w-24 h-24 rounded-full border border-purple-500/10 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full border border-purple-500/15" />
                </div>
              </div>
              
              {/* Laser scanning line */}
              <div className="absolute left-0 right-0 h-[1px] bg-purple-500/25 shadow-[0_0_8px_rgba(168,85,247,0.4)] animate-[bounce_5s_infinite_linear]" />

              {/* Glowing Avatar representation */}
              <CybridAvatar agent={selectedAgent} size="lg" className="z-10" />

              {/* Coordinate label overlays */}
              <div className="absolute top-2 left-3 font-mono text-[7px] text-zinc-600">
                MATRIX SEC: [0{selectedAgent.x}, 0{selectedAgent.y}]
              </div>
              <div className="absolute top-2 right-3 font-mono text-[7px] text-zinc-600">
                FREQ: {selectedAgent.gender === "Male" ? "882.4 MHZ" : "914.8 MHZ"}
              </div>
              <div className="absolute bottom-2 left-3 font-mono text-[8px] text-zinc-400 flex items-center gap-1">
                <Award className="w-3 h-3 text-purple-400" />
                G{selectedAgent.generation}
              </div>
              <div className="absolute bottom-2 right-3 font-mono text-[8px] text-zinc-400 bg-zinc-900/90 px-1.5 py-0.5 border border-zinc-800 rounded">
                {selectedAgent.role.toUpperCase()}
              </div>
            </div>

            {/* Specimen Identity */}
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-base font-serif italic text-zinc-100 flex items-center gap-1.5">
                  {selectedAgent.name}
                  <span className={`text-[9px] font-sans not-italic font-bold px-1.5 py-0.5 rounded-full ${
                    selectedAgent.gender === "Male" ? "bg-blue-950 text-blue-400" : "bg-pink-950 text-pink-400"
                  }`}>
                    {selectedAgent.gender}
                  </span>
                </h4>
                <div className="text-[10px] font-mono text-zinc-500 mt-0.5">
                  Sub-System: {selectedAgent.skill} • {selectedAgent.weakness}
                </div>
              </div>

              {/* Active Emotion Indicator */}
              <div className="flex flex-col items-end">
                <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-wider">Cognitive State</span>
                <span className="text-[11px] font-mono text-purple-400 bg-purple-950/15 border border-purple-900/30 px-2 py-0.5 rounded-full flex items-center gap-1 mt-0.5">
                  <Brain className="w-3 h-3 text-purple-400 animate-pulse" />
                  {selectedAgent.emotion}
                </span>
              </div>
            </div>

            {/* Immersive Cyber Telemetry Box */}
            <div className="bg-black/95 border border-zinc-900 rounded-xl p-3 font-mono text-xs shadow-inner">
              <div className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-purple-500 animate-ping"></span>
                ACTIVE CORE TELEMETRY
              </div>
              <div className="text-zinc-200 font-medium leading-relaxed">
                {getCybridActionDescription(selectedAgent.currentAction)}
              </div>
              <div className="text-[9px] text-zinc-500 mt-2 pt-1.5 border-t border-zinc-900/80 flex justify-between items-center">
                <span>Core Temperature: <strong className="text-zinc-400">Stable</strong></span>
                <span>Active Target: <strong className="text-zinc-400">{selectedAgent.targetX !== undefined ? `(${selectedAgent.targetX}, ${selectedAgent.targetY})` : "None"}</strong></span>
              </div>
            </div>

            {/* Procedurally Generated Physical Description */}
            <div className="bg-zinc-900/10 border border-zinc-800/40 p-3 rounded-xl flex flex-col gap-1.5">
              <div className="text-[8px] text-zinc-500 font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                <Eye className="w-3 h-3 text-purple-500" />
                Physical Specimen Profile
              </div>
              <p className="text-[10.5px] leading-relaxed text-zinc-400 font-sans italic">
                {getCybridAppearanceDescription(selectedAgent)}
              </p>
            </div>

            {/* Specimen Biometric Meters */}
            <div className="flex flex-col gap-2">
              <div className="text-[8px] font-mono font-bold text-zinc-500 uppercase tracking-wider">
                Physical Subsystem Telemetry
              </div>
              
              <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
                {/* Lifespan/Integrity */}
                <div className="bg-black/40 border border-zinc-900 p-2 rounded-lg">
                  <div className="flex justify-between text-[8px] text-zinc-500 uppercase">
                    <span>❤️ STRUCT INTEGRITY</span>
                    <span>{selectedAgent.lifespan}%</span>
                  </div>
                  <div className="h-1.5 bg-zinc-950 rounded-full overflow-hidden mt-1.5">
                    <div 
                      className={`h-full ${
                        selectedAgent.lifespan > 50 
                          ? "bg-purple-500" 
                          : selectedAgent.lifespan > 25 
                            ? "bg-amber-500" 
                            : "bg-red-500"
                      }`} 
                      style={{ width: `${selectedAgent.lifespan}%` }} 
                    />
                  </div>
                </div>

                {/* Energy */}
                <div className="bg-black/40 border border-zinc-900 p-2 rounded-lg">
                  <div className="flex justify-between text-[8px] text-zinc-500 uppercase">
                    <span>⚡ CORE ENERGY CHARGE</span>
                    <span>{selectedAgent.energy}%</span>
                  </div>
                  <div className="h-1.5 bg-zinc-950 rounded-full overflow-hidden mt-1.5">
                    <div className="h-full bg-orange-400" style={{ width: `${selectedAgent.energy}%` }} />
                  </div>
                </div>

                {/* Hydration / Coolant */}
                <div className="bg-black/40 border border-zinc-900 p-2 rounded-lg">
                  <div className="flex justify-between text-[8px] text-zinc-500 uppercase">
                    <span>💧 COOLANT RESERVE</span>
                    <span>{selectedAgent.inventory.water * 10}%</span>
                  </div>
                  <div className="h-1.5 bg-zinc-950 rounded-full overflow-hidden mt-1.5">
                    <div className="h-full bg-sky-400" style={{ width: `${Math.min(selectedAgent.inventory.water * 10, 100)}%` }} />
                  </div>
                </div>

                {/* Nutrients */}
                <div className="bg-black/40 border border-zinc-900 p-2 rounded-lg">
                  <div className="flex justify-between text-[8px] text-zinc-500 uppercase">
                    <span>🍓 BIOMASS NUTRIENTS</span>
                    <span>{100 - selectedAgent.hunger}%</span>
                  </div>
                  <div className="h-1.5 bg-zinc-950 rounded-full overflow-hidden mt-1.5">
                    <div className="h-full bg-yellow-500" style={{ width: `${100 - selectedAgent.hunger}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ================= GLOBAL SPECIMEN ROSTER (CENSUS) ================= */
          <div className="flex flex-col gap-3 relative z-10 animate-fade-in flex-1">
            <div className="text-[10px] font-mono text-zinc-400 italic leading-relaxed bg-zinc-900/10 border border-zinc-850/40 p-3 rounded-xl mb-1">
              Select any Cybrid specimen on the grid map to display their holographic chassis, physical visual profile, deep neural memories, and detailed action readouts.
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 uppercase tracking-wider border-b border-zinc-900 pb-1 px-1">
              <span>Specimen Roster</span>
              <span>HP / Task</span>
            </div>

            <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto scrollbar-thin pr-1">
              {agents.map((agent) => {
                const isHovered = agent.id === hoveredAgentId;

                return (
                  <div
                    key={agent.id}
                    onClick={() => onSelectAgent(agent.id)}
                    onMouseEnter={() => setHoveredAgentId(agent.id)}
                    onMouseLeave={() => setHoveredAgentId(null)}
                    className={`flex items-center justify-between p-2 rounded-xl border transition-all cursor-pointer ${
                      isHovered
                        ? "bg-purple-950/20 border-purple-800/40 shadow-[0_0_10px_rgba(168,85,247,0.15)]"
                        : "bg-black/60 border-zinc-900 hover:border-zinc-800 hover:bg-zinc-900/25"
                    }`}
                  >
                    {/* Left specs */}
                    <div className="flex items-center gap-2.5">
                      <div className="relative">
                        <CybridAvatar agent={agent} size="sm" />
                        <div className="absolute -bottom-1 -right-1 text-[6px] bg-purple-950 text-purple-400 font-bold border border-purple-800 rounded-full w-3 h-3 flex items-center justify-center">
                          G{agent.generation}
                        </div>
                      </div>

                      <div className="flex flex-col">
                        <div className="text-xs font-serif text-zinc-200 font-medium flex items-center gap-1">
                          {agent.name}
                          <span className={`text-[7px] font-sans font-bold px-1 rounded ${
                            agent.gender === "Male" ? "bg-blue-950/80 text-blue-400" : "bg-pink-950/80 text-pink-400"
                          }`}>
                            {agent.gender[0]}
                          </span>
                        </div>
                        <div className="text-[8px] font-mono text-zinc-500 mt-0.5">
                          {agent.role} • {agent.skill}
                        </div>
                      </div>
                    </div>

                    {/* Right stats and mini action icon */}
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-end font-mono">
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] text-zinc-500">HP:</span>
                          <span className={`text-[10px] font-bold ${
                            agent.lifespan > 50 
                              ? "text-purple-400" 
                              : agent.lifespan > 25 
                                ? "text-amber-400" 
                                : "text-red-400"
                          }`}>
                            {agent.lifespan}%
                          </span>
                        </div>
                        <div className="text-[8px] text-zinc-500 uppercase mt-0.5 max-w-[80px] truncate">
                          {agent.currentAction.split(" ")[0]}
                        </div>
                      </div>

                      {/* Mini visual indicator locator button */}
                      <div className="h-6 w-6 rounded-lg bg-zinc-950 border border-zinc-900 flex items-center justify-center text-zinc-600 hover:text-purple-400 hover:border-purple-900 transition-colors">
                        <Compass className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                );
              })}

              {agents.length === 0 && (
                <div className="text-center py-8 text-zinc-600 font-mono text-xs">
                  No active specimens detected in this sector.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
