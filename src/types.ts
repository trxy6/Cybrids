/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Role {
  GATHERER = "Gatherer",
  BUILDER = "Builder",
  ARCHITECT = "Architect",
  SCHOLAR = "Scholar",
}

export enum Skill {
  TOOL_CRAFTING = "Tool-crafting",
  WATER_FILTRATION = "Water-filtration",
  FLORA_BOTANY = "Flora-botany",
}

export enum Weakness {
  FRAGILE = "Fragile",
  SHORT_TEMPERED = "Short-tempered",
  RESOURCE_HEAVY = "Resource-heavy",
}

export enum Emotion {
  HAPPY = "Happy",
  ANXIOUS = "Anxious",
  LONELY = "Lonely",
  CURIOUS = "Curious",
  DEPRESSED = "Depressed",
  EXHAUSTED = "Exhausted",
  NOSTALGIC = "Nostalgic",
  EXISTENTIAL = "Existential",
}

export interface Memory {
  id: string;
  timestamp: string; // e.g., "Day 2, 14:20"
  text: string;
  impactOnKarma: number; // e.g. +5 for helping, -10 for hoarding
  importance: "low" | "medium" | "high";
}

export interface DivineRequest {
  id: string;
  agentId: string;
  agentName: string;
  item: "water_barrier" | "mana_bread" | "elixir_of_life" | "fire_extinguisher";
  reason: string;
  status: "pending" | "granted" | "declined";
  timestamp: string;
  creatorResponse?: string;
}

export interface CybridAgent {
  id: string;
  name: string;
  gender: "Male" | "Female";
  generation: number;
  parents?: {
    father?: string;
    mother?: string;
  };
  role: Role;
  skill: Skill;
  weakness: Weakness;
  
  // Coordinates
  x: number;
  y: number;
  targetX?: number;
  targetY?: number;

  // Stats (0-100)
  hunger: number;
  social: number;
  energy: number;
  lifespan: number; // acts as overall health/age limit
  karma: number; // -100 to 100 (net utility score)

  emotion: Emotion;
  currentAction: string;
  
  inventory: {
    wood: number;
    water: number;
    berries: number;
    stone: number;
    water_barrier?: number;
    mana_bread?: number;
    elixir_of_life?: number;
  };

  memoryStream: Memory[];
  internalMonologue: string;
  reflection: string;
  lastReflectedTime: number; // simulation tick
}

export interface GridCell {
  x: number;
  y: number;
  type: "grass" | "forest" | "river" | "ruins" | "fire" | "ash";
  resource?: {
    type: "wood" | "water" | "berries" | "stone";
    amount: number;
    maxAmount: number;
  };
}

export interface SimulationState {
  agents: CybridAgent[];
  grid: GridCell[][];
  time: {
    day: number;
    hour: number;
    minute: number;
    speed: "paused" | "normal" | "fast" | "hyper";
  };
  divineRequests: DivineRequest[];
  logbook: string[];
  culture: {
    devotion: number; // 0-100 (how much they believe in the Creator)
    survivalism: number; // 0-100 (focus on wood/berries vs social)
    collectivism: number; // 0-100 (harmony vs individualism)
    fearLevel: number; // 0-100 (environmental panic)
  };
  activeCrisis: "none" | "drought" | "wildfire" | "plague" | "solar_flare";
  crisisTicksRemaining: number;
}
