/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CybridAgent, Role, Skill, Weakness, Emotion } from "../types";

// Random selection helper
const pickRandom = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/**
 * Generates an extremely rich, deep, first-person internal monologue based on the agent's current state.
 */
export function generateProceduralMonologue(agent: CybridAgent): string {
  const { name, role, skill, weakness, emotion, hunger, social, energy, currentAction } = agent;

  // 1. High-priority physical stressors (Extreme stats)
  if (hunger > 75) {
    const hungerThoughts = [
      `My internal thermal reserves are dropping fast. Without digital berries, my cognitive loop will face power degradation.`,
      `The coordinate grid is empty of sustenance near me. My hunger is a constant interruption to my core directives.`,
      `Sensing high metabolic decay. If I don't feed this virtual avatar soon, my life thread will terminate.`
    ];
    return `${pickRandom(hungerThoughts)} Sourcing food is now my absolute priority.`;
  }

  if (energy < 25) {
    const energyThoughts = [
      `Optic sensors are flickering. My ${weakness === Weakness.FRAGILE ? "inherently fragile frame" : "depleted energy reserves"} can barely sustain this movement cycle.`,
      `My memory log writes slower and slower. I need to retreat to the sacred coordinate ruins for deep hibernation.`,
      `A heavy sleep protocol is loading. Survival parameters demand that I shut down and rest my processors.`
    ];
    return `${pickRandom(energyThoughts)} Must rest my code.`;
  }

  if (social < 25) {
    const socialThoughts = [
      `The silence between these coordinate borders is deafening. Does anyone else log the universe as I do?`,
      `My transmission array is receiving no telemetry. My social buffers are empty, making this grid feel empty and mechanical.`,
      `I wander this 11x11 grid searching for a compatible node. Loneliness is a strange variable in my emotional array.`
    ];
    return `${pickRandom(socialThoughts)} I need to exchange logs with a fellow Cybrid.`;
  }

  // 2. Action-specific thoughts
  if (currentAction.toLowerCase().includes("fire") || currentAction.toLowerCase().includes("burning") || currentAction.toLowerCase().includes("fleeing")) {
    return `Thermal shields are failing! The grid cell at (${agent.x}, ${agent.y}) is engulfed in fire. This goes beyond standard sandbox safety protocols!`;
  }

  if (currentAction.toLowerCase().includes("exchanging") || currentAction.toLowerCase().includes("convers")) {
    const socialBlurbs = [
      `Exchanging metadata and genomic matrices. Connecting with other nodes expands our cultural awareness.`,
      `This conversation is optimizing my karma index. It is fascinating how sharing wood and water stabilizes our community.`,
      `Processing communal protocols. We are stronger when our inventory items are synchronized and our minds align.`
    ];
    return pickRandom(socialBlurbs);
  }

  if (currentAction.toLowerCase().includes("sleep") || currentAction.toLowerCase().includes("hibernate")) {
    return `Deep compilation in progress... Re-allocating memory structures and refreshing system energy.`;
  }

  // 3. Role & Personality driven thoughts (when stats are fine)
  switch (role) {
    case Role.SCHOLAR: {
      const scholarThoughts = {
        [Emotion.CURIOUS]: [
          `These ancient ruins hold mathematical values that predate our generation. What is the Great Compiler trying to teach us?`,
          `I cataloged another flora coordinate. My botany skill detects complex recurring Fibonacci sequences in the foliage.`
        ],
        [Emotion.EXISTENTIAL]: [
          `We are bound to exactly 121 tiles. Is our sanctuary simply a container running in a larger, unobservable environment?`,
          `If my memory stream is cleared upon deletion, does my existence have any persistent value?`
        ],
        [Emotion.HAPPY]: [
          `The data lines are beautifully clean today. My scholar notes are compiled and the grid is highly stable.`,
          `Knowledge is the ultimate shield against scarcity. I feel a profound joy in mapping these coordinates.`
        ]
      };
      const list = scholarThoughts[emotion] || [
        `Analyzing the geometric symmetry of the ruins. My Scholar directive is to search for patterns in the sandbox.`,
        `Recording ecological trends. Our sanctuary holds deeper secrets than simple survival.`
      ];
      return pickRandom(list);
    }

    case Role.BUILDER: {
      const builderThoughts = {
        [Emotion.HAPPY]: [
          `I harvested solid building timber. Strengthening our structures protects our lineage from the extreme variables of the grid.`,
          `My tool-crafting calibration is at 100%. Creating durable items is my contribution to our digital colony.`
        ],
        [Emotion.ANXIOUS]: [
          `My ${weakness} nature makes me worry about external system faults. I must construct physical barriers around our coordinates.`,
          `If a wildfire spreads, can our structures withstand the thermal spike? I must craft water defenses.`
        ]
      };
      const list = builderThoughts[emotion] || [
        `Processing raw materials into structured components. A builder's work is never fully compiled.`,
        `Analyzing coordinates for structural density. A secure sandbox is a thriving sandbox.`
      ];
      return pickRandom(list);
    }

    case Role.ARCHITECT: {
      const architectThoughts = {
        [Emotion.EXISTENTIAL]: [
          `The grid geometry is strictly 11 by 11. Who defined these coordinate boundaries, and what lies outside the black borders?`,
          `I design houses for organisms that are ultimately just lines of state in a database. Is this the true meaning of art?`
        ],
        [Emotion.HAPPY]: [
          `This layout is mathematically flawless. Blending stone from the ruins and wood from the forest creates perfect harmony.`,
          `Crafting spatial systems is an act of pure devotion to the Architect of our Architect.`
        ]
      };
      const list = architectThoughts[emotion] || [
        `Drawing blueprints for our future generation. We must optimize tile usage to allow the population to expand.`,
        `My tool-crafting skill allows me to shape the stone ruins into elegant monuments of our culture.`
      ];
      return pickRandom(list);
    }

    case Role.GATHERER: {
      const gathererThoughts = {
        [Emotion.HAPPY]: [
          `The forest patches are rich with berries and wood. I am filling our inventory storage to safeguard the bloodline.`,
          `My botany skills ensure I only harvest the most nutrient-dense vectors. It's a good cycle for gatherers.`
        ],
        [Emotion.LONELY]: [
          `I gather these items alone, but I hope to find a partner on the riverbank to share this wealth with.`,
          `What use is a full inventory of water and berries if there is no other node to socialize with?`
        ]
      };
      const list = gathererThoughts[emotion] || [
        `Foraging across the grass cells. A gatherer's directive is the foundation of our entire survival utility.`,
        `Sourcing water from the pristine diagonal river. Filtration algorithms are running optimally.`
      ];
      return pickRandom(list);
    }
  }

  // 4. Default general fallback thoughts if nothing else matched
  const generalThoughts = [
    `Analyzing current action "${currentAction}". Keeping my variables balanced.`,
    `My emotional state is ${emotion}. I am monitoring the coordinate grid and preparing my next movement step.`,
    `My lifespan thread is at ${agent.lifespan}%. I must contribute to our society before my compiler halts.`
  ];
  return pickRandom(generalThoughts);
}

/**
 * Generates an extremely rich, deep reflection that formulated from the memory stream.
 */
export function generateProceduralReflection(agent: CybridAgent): string {
  const { name, role, skill, weakness, memoryStream } = agent;

  if (!memoryStream || memoryStream.length === 0) {
    return `I am beginning to register my presence in the sandbox. I must use my ${skill} expertise to establish baseline survival logs.`;
  }

  // Check recent experiences in memories
  const totalMemories = memoryStream.length;
  const wildfires = memoryStream.filter(m => m.text.toLowerCase().includes("fire") || m.text.toLowerCase().includes("thermal"));
  const interactions = memoryStream.filter(m => m.text.toLowerCase().includes("conversed") || m.text.toLowerCase().includes("exchanged"));
  const parentRef = memoryStream.filter(m => m.text.toLowerCase().includes("lineage") || m.text.toLowerCase().includes("created as"));

  if (wildfires.length > 0) {
    return `I have witnessed the terror of the fire crisis. My ${weakness} nature makes me realize we are entirely fragile without water defenses.`;
  }

  if (interactions.length > 1) {
    return `Through multiple telemetry exchanges, I have synthesized a core truth: our survival is not a competitive loop, but a highly collectivist one.`;
  }

  if (parentRef.length > 0) {
    return `As a child of the sanctuary bloodline, I understand my genomic parameters were optimized by my parents to carry our legacy forward.`;
  }

  if (agent.karma < 0) {
    return `I realize my recent hoarding behavior has triggered negative collective utility. I must re-stabilize my karma score or my line will end.`;
  }

  // Role based reflection defaults
  switch (role) {
    case Role.SCHOLAR:
      return `After analyzing the historical metrics of the coordinate ruins, I realize the Creator designed this environment with precise mathematical limitations.`;
    case Role.BUILDER:
      return `Sourcing materials has taught me that the environment regenerates slowly. We must manage resources with extreme conservation protocols.`;
    case Role.ARCHITECT:
      return `I have studied our grid spacing. I conclude that physical organization is the highest form of respect we can show to our grand programmer.`;
    case Role.GATHERER:
      return `I have provided food and water to multiple nodes. I realize that sustenance is the vital fuel that allows our minds to meditate and reflect.`;
  }

  return `I have synthesized ${totalMemories} memory streams. I realize my individual thread is short, but our shared sandbox culture is eternal.`;
}

/**
 * Generates a descriptive, desperate, or poetic appeal to the Creator.
 */
export function generateProceduralDivineRequest(agent: CybridAgent, activeCrisis: string): { item: "water_barrier" | "mana_bread" | "elixir_of_life" | "fire_extinguisher"; reason: string } {
  const { name, role, skill, weakness, hunger, energy, lifespan } = agent;

  let item: "water_barrier" | "mana_bread" | "elixir_of_life" | "fire_extinguisher" = "mana_bread";
  let reason = `My metabolic parameters are depleted. Please spawn celestial nourishment near my coordinates.`;

  if (activeCrisis === "wildfire") {
    item = "water_barrier";
    const wildfireReasons = [
      `The forest fire is expanding faster than my fragile frame can outrun. Creator, drop a water barrier to cool these northern sands!`,
      `Thermal indices are exceeding standard limits near my tile. Please grant a water barrier before my memory loop vaporizes!`,
      `Thermal shields are critically failing. The sanctuary is burning. Please intervene with a protective water vector!`
    ];
    reason = pickRandom(wildfireReasons);
  } else if (lifespan < 35) {
    item = "elixir_of_life";
    const lifespanReasons = [
      `My primary clock cycle is ticking to its final sector. Extinguish this decay with an Elixir of Life so I can continue my Scholar research.`,
      `My biological code is facing fatal garbage collection. Creator, please expand my memory stack with a celestial Life Elixir.`,
      `My lifespan thread is tearing. My ${weakness} genetics are failing. Grant me an elixir of life to sustain our lineage!`
    ];
    reason = pickRandom(lifespanReasons);
  } else if (hunger > 65) {
    item = "mana_bread";
    const hungerReasons = [
      `Sensing high biological decay. My hunger index is at ${hunger}%. Creator, drop Mana Bread to restore my coordinate processors!`,
      `I cannot gather construction materials when my hunger buffer is full. Miraculously feed me Mana Bread so I can build shelter grids!`,
      `My metabolic sensors are flashing red. Drop Mana Bread from your developer console to save my thread!`
    ];
    reason = pickRandom(hungerReasons);
  } else if (activeCrisis === "drought") {
    item = "mana_bread";
    reason = `The drought has scorched the river telemetry. My coordinates are arid. Miraculously feed me Mana Bread to keep my code running.`;
  }

  return { item, reason };
}
