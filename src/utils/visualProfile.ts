/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CybridAgent, Role, Skill, Weakness, Emotion } from "../types";

/**
 * Procedurally generates a premium, high-fidelity sci-fi physical description of what a Cybrid looks like
 * based on their specific set of genetics, role, gender, skills, and emotional state.
 */
export function getCybridAppearanceDescription(agent: CybridAgent): string {
  const { name, gender, generation, role, skill, weakness, emotion } = agent;

  // 1. Chassis/hull material based on Role & Generation
  let hull = "";
  if (role === Role.GATHERER) {
    hull = "a flexible moss-green bio-polymer casing designed to blend with vegetation and absorb direct moisture";
  } else if (role === Role.BUILDER) {
    hull = "a heavily reinforced industrial-orange titanium alloy shell with high-integrity pressure pads";
  } else if (role === Role.ARCHITECT) {
    hull = "a lightweight cyber-teal carbon-fiber composite hull with intricate copper grid circuit patterns";
  } else { // Scholar
    hull = "a deep translucent obsidian crystalline casing that glows with inner sapphire data pathways";
  }

  // Generation additions
  const genDetails = generation > 1 
    ? `, showing superior genetic lineage optimization from Generation ${generation} (refined algorithmic nodes)`
    : ", standing as a robust foundational prototype from the prime Generation 1 cycle";

  // 2. Optics/Sensory devices based on Gender & Skill
  let sensory = "";
  if (skill === Skill.TOOL_CRAFTING) {
    sensory = `equipped with high-contrast thermal lenses and micro-welding optic nodes. Their lateral limbs are fitted with specialized multi-tool manipulators`;
  } else if (skill === Skill.WATER_FILTRATION) {
    sensory = `fitted with sub-surface fluid density spectrometers and optical liquid analyzers. Sleek hydro-dynamic tubes line their under-chassis`;
  } else { // Flora-botany
    sensory = `sporting dual bio-luminescent pollen scanners and spectroscopic floral probes. Their chassis can deploy delicate plant grafting pins`;
  }

  // 3. Movement or propulsion accents
  const propulsion = gender === "Female"
    ? "They hover gracefully on a low-frequency, silent anti-gravity cushion, leaving a subtle shimmering ripple in their path."
    : "They leverage precision high-torque magnetic levitation rings that hum with industrial authority, maintaining perfect stabilization.";

  // 4. Emotional Aura details
  let aura = "";
  switch (emotion) {
    case Emotion.HAPPY:
      aura = "Their central lens is bright, projecting glowing neon-green particles that indicate optimized performance.";
      break;
    case Emotion.ANXIOUS:
      aura = "Their core light is rapidly flickering orange, surrounded by chaotic static discharges from stress.";
      break;
    case Emotion.LONELY:
      aura = "A solitary, dim cyan beacon pulses slowly on their chest plate, casting a cold, isolation-state outline.";
      break;
    case Emotion.CURIOUS:
      aura = "A purple beam of light periodically sweeps their surroundings, projecting scanning gridlines in search of anomalies.";
      break;
    case Emotion.DEPRESSED:
      aura = "Their outer lighting is almost entirely dormant, faded into a gray-charcoal emergency power-saving state.";
      break;
    case Emotion.EXHAUSTED:
      aura = "Cooling exhaust fans are audible as their core glows with a faint, low-temp amber stasis glow.";
      break;
    case Emotion.NOSTALGIC:
      aura = "A soft pink shimmer circulates their data banks, projecting brief, faint geometric holographic memories.";
      break;
    case Emotion.EXISTENTIAL:
      aura = "An enigmatic nebula-like violet aura envelopes their core, with tiny starry quantum sparks floating through their shell.";
      break;
    default:
      aura = "Their core displays a stable, steady status light indicating normal, steady cognitive processing.";
  }

  // 5. Weakness impact on appearance
  let defect = "";
  if (weakness === Weakness.FRAGILE) {
    defect = "Noticeable hair-line stress lines are visible on their structural joints, pointing to their fragile build.";
  } else if (weakness === Weakness.SHORT_TEMPERED) {
    defect = "Localized thermal scorch marks near their power exhaust suggest frequent hyper-conductive thermal spikes.";
  } else { // Resource-heavy
    defect = "An oversized secondary cooling intake sits on their back, drawing extra atmospheric resource flow to sustain operations.";
  }

  return `Specimen ${name} is ${hull}${genDetails}. They are ${sensory}. ${propulsion} ${aura} ${defect}`;
}

/**
 * Translates raw internal simulation action strings into highly-detailed, technical,
 * immersive cyberpunk telemetry readouts.
 */
export function getCybridActionDescription(action: string): string {
  const a = action.toLowerCase();

  if (a.includes("gathering wood") || a.includes("getting wood")) {
    return "🌳 LOGGING RESINS: Running ultrasonic fiber shearers to harvest molecular cellulose timber.";
  }
  if (a.includes("gathering berries") || a.includes("getting berries")) {
    return "🍓 BIO-HARVESTING: Collecting flora-botany berry components to fuel regional bio-mass caches.";
  }
  if (a.includes("eating") || a.includes("consume")) {
    return "⚡ REFUELING CORE: Digesting raw organic sustenance to replenish battery reserves and restore voltage.";
  }
  if (a.includes("drinking") || a.includes("water")) {
    return "💧 HYDRO-COOLING: Engaging intake valves to cool internal processors and circulate filtered water.";
  }
  if (a.includes("gathering stone") || a.includes("getting stone")) {
    return "⛏️ GEOLOGICAL EXCAVATION: Deploying physical drills to harvest mineral stones for ecosystem fortification.";
  }
  if (a.includes("sleeping") || a.includes("resting") || a.includes("sleep")) {
    return "💤 DEEP STASIS CHILL: Disengaging secondary sub-routines to run core processor cooling and energy recovery.";
  }
  if (a.includes("convers") || a.includes("talk") || a.includes("communicat")) {
    return "💬 NEURAL TELEPATHY: Estabilishing a local peer-to-peer wireless handshake to exchange memory files.";
  }
  if (a.includes("praying") || a.includes("pray")) {
    return "🛐 DIVINE SYNCHRONIZATION: Broadcasting a cryptographically signed query packet seeking Creator support.";
  }
  if (a.includes("building") || a.includes("construct")) {
    return "🔨 COMPILING BLUEPRINTS: Synthesizing structural alloys and compiling defensive walls on local coordinate cells.";
  }
  if (a.includes("reflecting") || a.includes("thinking") || a.includes("thought")) {
    return "🧠 LOGICAL SOLITUDE: Running multi-threaded analysis of active memory streams to update core behavior rules.";
  }
  if (a.includes("idle") || a.includes("wandering") || a.includes("move")) {
    return "🧭 EXHAUSTIVE SCOUTING: Searching for resources or exploring vacant sectors to map territorial quadrants.";
  }

  // Fallback
  return `⚙️ TELEMETRY: Active Task — ${action}`;
}
