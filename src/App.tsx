/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  SimulationState, CybridAgent, GridCell, DivineRequest, Memory,
  Role, Skill, Weakness, Emotion 
} from "./types";
import Map from "./components/Map";
import AgentInspector from "./components/AgentInspector";
import BiosphereAssistant from "./components/BiosphereAssistant";
import { 
  ShieldAlert, Settings, Award, Users, AlertTriangle, Play, Pause, 
  FastForward, Plus, RefreshCw, Sparkles, Download, Upload, HelpCircle, Flame, Heart, Info, X,
  Sliders, Brain, MessageSquare, Compass, Eye
} from "lucide-react";
import { 
  generateProceduralMonologue, 
  generateProceduralReflection, 
  generateProceduralDivineRequest 
} from "./lib/procedural";

// Initial set of cyber names
const MALE_NAMES = ["Alpha", "Kaelen", "Zephyr", "Helios", "Chronos", "Orion", "Atlas", "Nereus", "Eros", "Castor"];
const FEMALE_NAMES = ["Hestia", "Astraea", "Selene", "Nyx", "Lyra", "Vesta", "Iris", "Phoebe", "Clio", "Thalia"];

// Random element helper
const randomChoice = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

// Generate an elegant, blended child name
function blendNames(father: string, mother: string, generation: number): string {
  const p1 = father.split("-")[0];
  const p2 = mother.split("-")[0];
  const prefix = p1.substring(0, Math.ceil(p1.length / 2)) + p2.substring(Math.floor(p2.length / 2));
  return `${prefix}-${generation}`;
}

export default function App() {
  const [state, setState] = useState<SimulationState>(() => {
    // 1. Initialize Grid (11x11)
    const initialGrid: GridCell[][] = Array.from({ length: 11 }, (_, y) =>
      Array.from({ length: 11 }, (_, x) => {
        let type: GridCell["type"] = "grass";
        let resource: GridCell["resource"] = undefined;

        // Diagonal River crossing
        if (x === y - 2 || x === y - 3) {
          type = "river";
          resource = { type: "water", amount: 80, maxAmount: 100 };
        }
        // Forest patches
        else if (
          (x === 2 && y === 2) || (x === 3 && y === 2) ||
          (x === 1 && y === 8) || (x === 2 && y === 8) ||
          (x === 8 && y === 2) || (x === 7 && y === 3) ||
          (x === 9 && y === 7) || (x === 8 && y === 8)
        ) {
          type = "forest";
          resource = { type: Math.random() > 0.4 ? "wood" : "berries", amount: 50, maxAmount: 50 };
        }
        // Ancient ruins
        else if (
          (x === 0 && y === 0) || (x === 10 && y === 10) ||
          (x === 0 && y === 10) || (x === 10 && y === 0) ||
          (x === 5 && y === 5)
        ) {
          type = "ruins";
          resource = { type: "stone", amount: 40, maxAmount: 40 };
        }

        return { x, y, type, resource };
      })
    );

    // 2. Pre-seed initial Population
    const initialAgents: CybridAgent[] = [
      {
        id: "a1",
        name: "Zephyr-1",
        gender: "Male",
        generation: 1,
        role: Role.SCHOLAR,
        skill: Skill.FLORA_BOTANY,
        weakness: Weakness.FRAGILE,
        x: 1,
        y: 1,
        hunger: 20,
        social: 80,
        energy: 90,
        lifespan: 100,
        karma: 25,
        emotion: Emotion.CURIOUS,
        currentAction: "Studying coordinates near the ruins",
        inventory: { wood: 5, water: 2, berries: 3, stone: 0 },
        memoryStream: [
          { id: "m1", timestamp: "Day 1, 08:00", text: "Awakened in the digital sanctuary by the Great Creator.", impactOnKarma: 5, importance: "high" }
        ],
        internalMonologue: "I feel a strange, structured order in this coordinate grid. My directives urge me to catalog our flora.",
        reflection: "I realize that knowledge is our best safeguard against ecosystem scarcity.",
        lastReflectedTime: 0
      },
      {
        id: "a2",
        name: "Hestia-1",
        gender: "Female",
        generation: 1,
        role: Role.BUILDER,
        skill: Skill.TOOL_CRAFTING,
        weakness: Weakness.SHORT_TEMPERED,
        x: 4,
        y: 3,
        hunger: 35,
        social: 65,
        energy: 85,
        lifespan: 100,
        karma: 15,
        emotion: Emotion.HAPPY,
        currentAction: "Gathering pristine building components",
        inventory: { wood: 12, water: 4, berries: 2, stone: 5 },
        memoryStream: [
          { id: "m2", timestamp: "Day 1, 08:00", text: "Materialized on the riverbank. Ready to craft structural barriers.", impactOnKarma: 5, importance: "high" }
        ],
        internalMonologue: "These rivers flow with structured telemetry. I will build shelter grids to protect our bloodlines.",
        reflection: "Strong walls make steady communities.",
        lastReflectedTime: 0
      },
      {
        id: "a3",
        name: "Nereus-1",
        gender: "Male",
        generation: 1,
        role: Role.GATHERER,
        skill: Skill.WATER_FILTRATION,
        weakness: Weakness.RESOURCE_HEAVY,
        x: 8,
        y: 5,
        hunger: 15,
        social: 50,
        energy: 95,
        lifespan: 100,
        karma: 30,
        emotion: Emotion.LONELY,
        currentAction: "Purifying river water vectors",
        inventory: { wood: 4, water: 15, berries: 8, stone: 2 },
        memoryStream: [
          { id: "m3", timestamp: "Day 1, 08:00", text: "Detected rich water channels. Initiating filtration logs.", impactOnKarma: 10, importance: "high" }
        ],
        internalMonologue: "The coordinate streams are flowing beautifully today, but I wish I had a companion to share my inventory with.",
        reflection: "Purifying our resource grids creates the foundations for future generations to expand.",
        lastReflectedTime: 0
      },
      {
        id: "a4",
        name: "Astraea-1",
        gender: "Female",
        generation: 1,
        role: Role.ARCHITECT,
        skill: Skill.TOOL_CRAFTING,
        weakness: Weakness.FRAGILE,
        x: 9,
        y: 9,
        hunger: 25,
        social: 70,
        energy: 80,
        lifespan: 100,
        karma: 10,
        emotion: Emotion.EXISTENTIAL,
        currentAction: "Reflecting on geometry near ruins",
        inventory: { wood: 2, water: 3, berries: 5, stone: 8 },
        memoryStream: [
          { id: "m4", timestamp: "Day 1, 08:00", text: "Opened optic sensors. The ancient stone structures are mathematically perfect.", impactOnKarma: 5, importance: "high" }
        ],
        internalMonologue: "Why are we bound to these 121 tiles? There must be a grand compiler beyond our sight.",
        reflection: "The architecture of our sandbox indicates a conscious engineer designed us.",
        lastReflectedTime: 0
      }
    ];

    return {
      agents: initialAgents,
      grid: initialGrid,
      time: { day: 1, hour: 8, minute: 0, speed: "normal" },
      divineRequests: [],
      logbook: [
        "Ecosystem Monitor Initialized: Cybrids core clock running.",
        "System: 4 Generation 1 Cybrids have successfully materialized in the sanctuary."
      ],
      culture: {
        devotion: 60,
        survivalism: 40,
        collectivism: 50,
        fearLevel: 10
      },
      activeCrisis: "none",
      crisisTicksRemaining: 0
    };
  });

  const [selectedAgentId, setSelectedAgentId] = useState<string | null>("a1");
  const [activeMobileTab, setActiveMobileTab] = useState<"aquarium" | "ecosystem" | "inspector" | "prayers" | "assistant">("aquarium");
  const [activeMainView, setActiveMainView] = useState<"map" | "assistant">("map");
  const [showSpawnModal, setShowSpawnModal] = useState(false);
  const [showHowToModal, setShowHowToModal] = useState(false);
  
  // Real-world human live time clock state
  const [humanTime, setHumanTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setHumanTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  
  // Cognitive Mind Mode State & Gemini Auto-detection
  const [cognitiveEngineMode, setCognitiveEngineMode] = useState<"ai" | "procedural">("procedural");
  const [isGeminiSupportedOnBackend, setIsGeminiSupportedOnBackend] = useState(false);

  // Buffer to queue async/side-effect operations triggered during pure state calculation
  const pendingEffectsRef = useRef<Array<() => void>>([]);

  useEffect(() => {
    // Check if Gemini API key is configured on the backend
    fetch("/api/health")
      .then(res => res.json())
      .then(data => {
        if (data.aiEnabled) {
          setIsGeminiSupportedOnBackend(true);
          setCognitiveEngineMode("ai"); // Enable AI by default if key is present
        } else {
          setIsGeminiSupportedOnBackend(false);
          setCognitiveEngineMode("procedural"); // Default to free local procedural simulation
        }
      })
      .catch(() => {
        setIsGeminiSupportedOnBackend(false);
        setCognitiveEngineMode("procedural");
      });
  }, []);

  // Flush side-effects safely after commit phase to prevent state-update re-entry and strict-mode double firing
  useEffect(() => {
    if (pendingEffectsRef.current.length > 0) {
      const effects = [...pendingEffectsRef.current];
      pendingEffectsRef.current = [];
      effects.forEach(effect => {
        try {
          effect();
        } catch (err) {
          console.error("Failed executing pending simulation side-effect:", err);
        }
      });
    }
  });

  // Custom Spawn Form State
  const [customName, setCustomName] = useState("");
  const [customGender, setCustomGender] = useState<"Male" | "Female">("Male");
  const [customRole, setCustomRole] = useState<Role>(Role.GATHERER);
  const [customSkill, setCustomSkill] = useState<Skill>(Skill.FLORA_BOTANY);
  const [customWeakness, setCustomWeakness] = useState<Weakness>(Weakness.FRAGILE);

  // Async States
  const [isGeneratingMonologue, setIsGeneratingMonologue] = useState(false);
  const [isGeneratingReflection, setIsGeneratingReflection] = useState(false);
  const [isSpawningCustom, setIsSpawningCustom] = useState(false);

  // Tick speed intervals reference
  const speedIntervals = {
    paused: 0,
    normal: 2500, // 2.5s = 1 hour
    fast: 1200,   // 1.2s = 1 hour
    hyper: 400    // 0.4s = 1 hour
  };

  // Find currently selected agent
  const selectedAgent = state.agents.find(a => a.id === selectedAgentId) || null;

  // --------------------------------------------------------
  // SIMULATION STEP (THE CORE GAME LOOP TICK)
  // --------------------------------------------------------
  useEffect(() => {
    if (state.time.speed === "paused") return;

    const intervalTime = speedIntervals[state.time.speed];
    const timer = setInterval(() => {
      tickSimulation();
    }, intervalTime);

    return () => clearInterval(timer);
  }, [state.time.speed]);

  const tickSimulation = () => {
    setState(prev => {
      // 1. Advance Time
      let nextMinute = prev.time.minute + 15;
      let nextHour = prev.time.hour;
      let nextDay = prev.time.day;

      if (nextMinute >= 60) {
        nextMinute = 0;
        nextHour += 1;
      }
      if (nextHour >= 24) {
        nextHour = 0;
        nextDay += 1;
      }

      const timestamp = `Day ${nextDay}, ${String(nextHour).padStart(2, "0")}:${String(nextMinute).padStart(2, "0")}`;

      // 2. Resource Regeneration & Fire Spread
      const updatedGrid = prev.grid.map(row => 
        row.map(cell => {
          let updatedCell = { ...cell };
          
          // Regenerate resources slowly
          if (updatedCell.resource && updatedCell.resource.amount < updatedCell.resource.maxAmount) {
            // Regeneration slower during drought or fire
            const regenAmount = prev.activeCrisis === "drought" ? 0.2 : 0.6;
            updatedCell.resource.amount = Math.min(
              updatedCell.resource.maxAmount, 
              Math.round((updatedCell.resource.amount + regenAmount) * 10) / 10
            );
          }

          // Spread wildfire if crisis is active
          if (prev.activeCrisis === "wildfire" && cell.type === "fire") {
            // Chance to ignite adjacent cells
            if (Math.random() < 0.12) {
              const dx = Math.random() > 0.5 ? 1 : -1;
              const dy = Math.random() > 0.5 ? 1 : -1;
              const targetX = cell.x + (Math.random() > 0.5 ? dx : 0);
              const targetY = cell.y + (Math.random() > 0.5 ? dy : 0);

              // Check grid bounds and type (rivers can't burn)
              if (
                targetX >= 0 && targetX < 11 && 
                targetY >= 0 && targetY < 11
              ) {
                // Find target cell
                const tCell = prev.grid[targetY][targetX];
                if (tCell.type !== "river" && tCell.type !== "fire") {
                  // Ignite!
                  const tx = targetX;
                  const ty = targetY;
                  pendingEffectsRef.current.push(() => {
                    igniteCell(tx, ty);
                  });
                }
              }
            }
          }

          return updatedCell;
        })
      );

      // 3. Process Agents state & behavior
      const updatedAgents: CybridAgent[] = [];
      const deadAgents: string[] = [];
      const newBirths: CybridAgent[] = [];
      const logs: string[] = [];

      // Create a copy of the grid for pathfinding references
      prev.agents.forEach(agent => {
        let uAgent = { ...agent };
        
        // Check if agent dies of old age/starvation
        if (uAgent.lifespan <= 0) {
          deadAgents.push(uAgent.name);
          logs.push(`Ecosystem Filter: ${uAgent.name} (Generation ${uAgent.generation}) has died. Lifespan thread severed.`);
          return; // skip to next agent, deleting this one
        }

        // Increment stats
        // Hunger rises
        const hungerDelta = prev.activeCrisis === "drought" ? 4 : 3;
        uAgent.hunger = Math.min(100, uAgent.hunger + hungerDelta);

        // Social connection falls
        uAgent.social = Math.max(0, uAgent.social - 2.5);

        // Energy reserves fall unless sleeping
        const isSleeping = uAgent.currentAction.toLowerCase().includes("sleep") || uAgent.currentAction.toLowerCase().includes("rest");
        if (isSleeping) {
          uAgent.energy = Math.min(100, uAgent.energy + 20);
          if (uAgent.energy >= 95) {
            uAgent.currentAction = "Waking up refreshed";
            uAgent.emotion = Emotion.HAPPY;
          }
        } else {
          uAgent.energy = Math.max(0, uAgent.energy - 2);
        }

        // Lifespan decays slowly naturally, or fast if starving/exhausted/in fire
        let lifespanDecay = 0.5;
        if (uAgent.hunger > 80) lifespanDecay += 3;
        if (uAgent.energy < 15) lifespanDecay += 2;
        
        // Fire proximity check
        const currentCell = updatedGrid[uAgent.y][uAgent.x];
        if (currentCell.type === "fire") {
          lifespanDecay += 15;
          uAgent.emotion = Emotion.ANXIOUS;
          uAgent.currentAction = "Fleeing burning coordinates!";
          
          // Add a panicked memory
          uAgent.memoryStream.push({
            id: Math.random().toString(),
            timestamp,
            text: "Coordinates are on fire! Thermal shields failing.",
            impactOnKarma: -5,
            importance: "high"
          });
        }

        uAgent.lifespan = Math.max(0, Math.round((uAgent.lifespan - lifespanDecay) * 10) / 10);

        // Skip movement/actions if sleeping
        if (isSleeping) {
          updatedAgents.push(uAgent);
          return;
        }

        // Decide Behavior Intent (State machine)
        let targetX = uAgent.x;
        let targetY = uAgent.y;
        let targetReason = "Wandering grid";

        // Priority 1: Crisis Survival (Get away from fire cells)
        if (currentCell.type === "fire") {
          // Find safe adjacent cell
          const safeCells = [
            { x: uAgent.x + 1, y: uAgent.y },
            { x: uAgent.x - 1, y: uAgent.y },
            { x: uAgent.x, y: uAgent.y + 1 },
            { x: uAgent.x, y: uAgent.y - 1 }
          ].filter(c => c.x >= 0 && c.x < 11 && c.y >= 0 && c.y < 11 && updatedGrid[c.y][c.x].type !== "fire");

          if (safeCells.length > 0) {
            const safe = randomChoice(safeCells);
            targetX = safe.x;
            targetY = safe.y;
            targetReason = "Evacuating fire sector";
          }
        }
        // Priority 2: Exhaustion - Head to nearest Ruins to rest/sleep
        else if (uAgent.energy < 25) {
          const nearestRuins = findNearestCellType(uAgent.x, uAgent.y, "ruins", updatedGrid);
          if (nearestRuins) {
            targetX = nearestRuins.x;
            targetY = nearestRuins.y;
            targetReason = "Heading to sanctuary ruins to hibernate";
            uAgent.currentAction = "Traveling to ruins for energy sleep";
          }
        }
        // Priority 3: Starvation - Head to Forest (berries) or River (water)
        else if (uAgent.hunger > 60) {
          const preferWater = uAgent.hunger > 75 && Math.random() > 0.5;
          const nearestRes = findNearestCellType(uAgent.x, uAgent.y, preferWater ? "river" : "forest", updatedGrid);
          if (nearestRes) {
            targetX = nearestRes.x;
            targetY = nearestRes.y;
            targetReason = `Searching for sustenance (${preferWater ? 'river' : 'forest'})`;
            uAgent.currentAction = `Sourcing nutrients at (${targetX}, ${targetY})`;
          }
        }
        // Priority 4: Loneliness - Find another agent
        else if (uAgent.social < 30 && prev.agents.length > 1) {
          const otherAgents = prev.agents.filter(a => a.id !== uAgent.id);
          if (otherAgents.length > 0) {
            const nearestAgent = otherAgents.reduce((prevA, currA) => {
              const d1 = Math.abs(prevA.x - uAgent.x) + Math.abs(prevA.y - uAgent.y);
              const d2 = Math.abs(currA.x - uAgent.x) + Math.abs(currA.y - uAgent.y);
              return d1 < d2 ? prevA : currA;
            });
            targetX = nearestAgent.x;
            targetY = nearestAgent.y;
            targetReason = "Seeking social telemetry";
            uAgent.currentAction = `Moving to converse with ${nearestAgent.name}`;
          }
        }
        // Priority 5: Standard Role Work
        else {
          if (uAgent.role === Role.GATHERER) {
            // Find forest to gather
            const nearestForest = findNearestCellType(uAgent.x, uAgent.y, "forest", updatedGrid);
            if (nearestForest) {
              targetX = nearestForest.x;
              targetY = nearestForest.y;
              targetReason = "Gathering forestry materials";
              uAgent.currentAction = "Gathering wood from forests";
            }
          } else if (uAgent.role === Role.BUILDER) {
            // Find ruins or forest
            const nearestForest = findNearestCellType(uAgent.x, uAgent.y, "forest", updatedGrid);
            if (nearestForest) {
              targetX = nearestForest.x;
              targetY = nearestForest.y;
              targetReason = "Sourcing building wood";
              uAgent.currentAction = "Harvesting construction timber";
            }
          } else if (uAgent.role === Role.SCHOLAR) {
            // Find ruins to study
            const nearestRuins = findNearestCellType(uAgent.x, uAgent.y, "ruins", updatedGrid);
            if (nearestRuins) {
              targetX = nearestRuins.x;
              targetY = nearestRuins.y;
              targetReason = "Recording ruins metrics";
              uAgent.currentAction = "Reflecting near sacred coordinates";
            }
          } else { // ARCHITECT
            const nearestRuins = findNearestCellType(uAgent.x, uAgent.y, "ruins", updatedGrid);
            if (nearestRuins) {
              targetX = nearestRuins.x;
              targetY = nearestRuins.y;
              targetReason = "Gathering mathematical stone slabs";
              uAgent.currentAction = "Mining structured materials";
            }
          }
        }

        // Step Agent Closer to Target coordinates (Manhattan movement)
        if (uAgent.x !== targetX || uAgent.y !== targetY) {
          const dx = Math.sign(targetX - uAgent.x);
          const dy = Math.sign(targetY - uAgent.y);
          
          if (dx !== 0 && Math.random() > 0.4) {
            uAgent.x += dx;
          } else if (dy !== 0) {
            uAgent.y += dy;
          }
        } else {
          // Replaced Target: Perform Action on Spot!
          const targetCell = updatedGrid[uAgent.y][uAgent.x];

          if (targetReason.includes("sanctuary ruins")) {
            uAgent.currentAction = "Hibernating/Sleeping in Ruins";
            uAgent.emotion = Emotion.EXHAUSTED;
            uAgent.energy = Math.min(100, uAgent.energy + 20);
          } else if (targetReason.includes("sustaining") || targetReason.includes("sustenance")) {
            if (targetCell.type === "forest") {
              uAgent.hunger = Math.max(0, uAgent.hunger - 40);
              uAgent.inventory.berries += 2;
              uAgent.karma = Math.min(100, uAgent.karma + 3);
              uAgent.emotion = Emotion.HAPPY;
              uAgent.memoryStream.push({
                id: Math.random().toString(),
                timestamp,
                text: "Harvested digital berries. Metabolic grid fully re-stabilized.",
                impactOnKarma: 3,
                importance: "low"
              });
            } else if (targetCell.type === "river") {
              uAgent.hunger = Math.max(0, uAgent.hunger - 35);
              uAgent.inventory.water += 3;
              uAgent.karma = Math.min(100, uAgent.karma + 2);
              uAgent.memoryStream.push({
                id: Math.random().toString(),
                timestamp,
                text: "Purified and drank structured river telemetry.",
                impactOnKarma: 2,
                importance: "low"
              });
            }
          } else if (targetCell.type === "forest" && uAgent.role === Role.GATHERER) {
            uAgent.inventory.wood += 2;
            uAgent.karma = Math.min(100, uAgent.karma + 1);
            uAgent.currentAction = "Harvested forest wood";
          } else if (targetCell.type === "ruins" && uAgent.role === Role.SCHOLAR) {
            uAgent.inventory.stone += 1;
            uAgent.karma = Math.min(100, uAgent.karma + 4);
            uAgent.currentAction = "Recording coordinates data";
            
            // Scholars have higher probability of auto-reflecting when resting at ruins
            if (Math.random() < 0.25) {
              const agentId = uAgent.id;
              pendingEffectsRef.current.push(() => {
                triggerAgentReflection(agentId);
              });
            }
          }
        }

        updatedAgents.push(uAgent);
      });

      // 4. Social Interactions & Genetic reproduction (Repopulation Filter)
      const checkedPairs = new Set<string>();
      for (let i = 0; i < updatedAgents.length; i++) {
        for (let j = i + 1; j < updatedAgents.length; j++) {
          const a1 = updatedAgents[i];
          const a2 = updatedAgents[j];

          // Are they on the exact same tile?
          if (a1.x === a2.x && a1.y === a2.y) {
            const pairKey = [a1.id, a2.id].sort().join("-");
            if (checkedPairs.has(pairKey)) continue;
            checkedPairs.add(pairKey);

            // Both socialize!
            a1.social = Math.min(100, a1.social + 30);
            a2.social = Math.min(100, a2.social + 30);
            a1.emotion = Emotion.HAPPY;
            a2.emotion = Emotion.HAPPY;

            a1.currentAction = `Exchanging telemetry with ${a2.name}`;
            a2.currentAction = `Exchanging telemetry with ${a1.name}`;

            a1.memoryStream.push({
              id: Math.random().toString(),
              timestamp,
              text: `Conversed with ${a2.name} at coordinates (${a1.x}, ${a1.y}). Exchanged wood gathering tactics.`,
              impactOnKarma: 4,
              importance: "medium"
            });
            a2.memoryStream.push({
              id: Math.random().toString(),
              timestamp,
              text: `Conversed with ${a1.name} at coordinates (${a2.x}, ${a2.y}). Shared survival matrices.`,
              impactOnKarma: 4,
              importance: "medium"
            });

            // Repopulation filter!
            // Must have different genders, positive Karma (Karma > 10), and not starving
            const canRepopulate = 
              a1.gender !== a2.gender &&
              a1.karma > 0 && a2.karma > 0 &&
              a1.hunger < 55 && a2.hunger < 55 &&
              a1.lifespan > 35 && a2.lifespan > 35 &&
              Math.random() < 0.15; // 15% chance when meeting in good state

            if (canRepopulate) {
              const childGen = Math.max(a1.generation, a2.generation) + 1;
              const father = a1.gender === "Male" ? a1 : a2;
              const mother = a1.gender === "Female" ? a1 : a2;
              const childName = blendNames(father.name, mother.name, childGen);
              const childGender = Math.random() > 0.5 ? "Male" : "Female";

              // Genetic blend: child gets father's role or mother's role
              const childRole = Math.random() > 0.5 ? father.role : mother.role;
              const childSkill = Math.random() > 0.5 ? father.skill : mother.skill;
              
              // Random weakness
              const childWeakness = randomChoice([Weakness.FRAGILE, Weakness.SHORT_TEMPERED, Weakness.RESOURCE_HEAVY]);
              const childEmotion = Emotion.CURIOUS;

              const newChild: CybridAgent = {
                id: "c_" + Math.random().toString(36).substr(2, 9),
                name: childName,
                gender: childGender,
                generation: childGen,
                parents: { father: father.name, mother: mother.name },
                role: childRole,
                skill: childSkill,
                weakness: childWeakness,
                x: a1.x,
                y: a1.y,
                hunger: 10,
                social: 100,
                energy: 100,
                lifespan: 100,
                karma: 20,
                emotion: childEmotion,
                currentAction: `Spawning as new child of ${father.name} and ${mother.name}`,
                inventory: { wood: 5, water: 5, berries: 5, stone: 0 },
                memoryStream: [
                  { 
                    id: Math.random().toString(), 
                    timestamp, 
                    text: `Created as a child Cybrid from the bloodline of ${father.name} and ${mother.name}. Inherited genomic codes.`, 
                    impactOnKarma: 5, 
                    importance: "high" 
                  }
                ],
                internalMonologue: "I have initialized in the grid. Optic arrays registering trees and coordinates.",
                reflection: "My parent genomes have optimized me. I must assist the sanctuary survival quotient.",
                lastReflectedTime: 0
              };

              newBirths.push(newChild);
              logs.push(`Lineage Success: ${father.name} and ${mother.name} successfully blended genetic algorithms. ${childName} spawned!`);
              
              // Trigger auto-thought for child
              const childId = newChild.id;
              pendingEffectsRef.current.push(() => {
                setTimeout(() => {
                  triggerAgentMonologue(childId);
                }, 1000);
              });
            } else {
              // Blocked if low karma
              if (a1.gender !== a2.gender && (a1.karma <= 0 || a2.karma <= 0) && Math.random() < 0.12) {
                logs.push(`Repopulation Blocked: Bloodline pass-on for ${a1.name}/${a2.name} was hard-blocked because of negative Karma utility score.`);
                a1.memoryStream.push({
                  id: Math.random().toString(),
                  timestamp,
                  text: "Ecosystem node rejected reproduction request due to sub-optimal collective utility levels.",
                  impactOnKarma: -2,
                  importance: "medium"
                });
              }
            }
          }
        }
      }

      // 5. Divine Request triggers
      updatedAgents.forEach(agent => {
        // High panic/crisis triggers divine requests to Creator
        const needsHelp = agent.hunger > 80 || agent.lifespan < 35 || (prev.activeCrisis !== "none" && Math.random() < 0.15);
        if (needsHelp && Math.random() < 0.08) { // 8% chance per tick when in distress
          const crisis = prev.activeCrisis;
          const agentCopy = { ...agent };
          pendingEffectsRef.current.push(() => {
            triggerDivineRequest(agentCopy, crisis);
          });
        }
      });

      // Combine new births and update agents list
      const finalAgents = [...updatedAgents, ...newBirths];

      // Update Culture Metrics
      const totalAgentsCount = finalAgents.length;
      let devotionSum = prev.culture.devotion;
      let fearSum = prev.culture.fearLevel;

      if (prev.activeCrisis !== "none") {
        fearSum = Math.min(100, prev.culture.fearLevel + 4);
      } else {
        fearSum = Math.max(0, prev.culture.fearLevel - 2);
      }

      return {
        ...prev,
        agents: finalAgents,
        grid: updatedGrid,
        time: { day: nextDay, hour: nextHour, minute: nextMinute, speed: prev.time.speed },
        logbook: [...prev.logbook, ...logs].slice(-50), // keep last 50 logs
        culture: {
          ...prev.culture,
          fearLevel: Math.round(fearSum),
          devotion: Math.round(devotionSum)
        }
      };
    });
  };

  // Helper to find nearest cell of type
  const findNearestCellType = (x: number, y: number, type: GridCell["type"], grid: GridCell[][]) => {
    let nearest: { x: number; y: number; dist: number } | null = null;
    grid.forEach(row => {
      row.forEach(cell => {
        if (cell.type === type) {
          const dist = Math.abs(cell.x - x) + Math.abs(cell.y - y);
          if (!nearest || dist < nearest.dist) {
            nearest = { x: cell.x, y: cell.y, dist };
          }
        }
      });
    });
    return nearest;
  };

  // Trigger Wildfire ignition on specific tile
  const igniteCell = (x: number, y: number) => {
    setState(prev => {
      const updated = prev.grid.map(row => 
        row.map(cell => {
          if (cell.x === x && cell.y === y && cell.type !== "river") {
            return { ...cell, type: "fire" as const };
          }
          return cell;
        })
      );
      return { ...prev, grid: updated };
    });
  };

  const extinguishCell = (x: number, y: number) => {
    setState(prev => {
      const updated = prev.grid.map(row => 
        row.map(cell => {
          if (cell.x === x && cell.y === y && cell.type === "fire") {
            return { ...cell, type: "ash" as const };
          }
          return cell;
        })
      );
      return { ...prev, grid: updated };
    });
  };

  const spawnAgentAt = (x: number, y: number) => {
    const roles = [Role.GATHERER, Role.BUILDER, Role.ARCHITECT, Role.SCHOLAR];
    const skills = [Skill.FLORA_BOTANY, Skill.TOOL_CRAFTING, Skill.WATER_FILTRATION];
    const weaknesses = [Weakness.FRAGILE, Weakness.SHORT_TEMPERED, Weakness.RESOURCE_HEAVY];
    const genders = ["Male" as const, "Female" as const];
    
    const chosenGender = randomChoice(genders);
    const chosenRole = randomChoice(roles);
    const chosenSkill = randomChoice(skills);
    const chosenWeakness = randomChoice(weaknesses);
    const chosenName = `${randomChoice(chosenGender === "Male" ? MALE_NAMES : FEMALE_NAMES)}-${state.time.day}`;

    const newAgent: CybridAgent = {
      id: "a_" + Math.random().toString(36).substr(2, 9),
      name: chosenName,
      gender: chosenGender,
      generation: 1,
      role: chosenRole,
      skill: chosenSkill,
      weakness: chosenWeakness,
      x,
      y,
      hunger: 30,
      social: 80,
      energy: 90,
      lifespan: 100,
      karma: 15,
      emotion: Emotion.HAPPY,
      currentAction: `Spawning at coordinates (${x}, ${y})`,
      inventory: { wood: 5, water: 5, berries: 5, stone: 0 },
      memoryStream: [
        { 
          id: Math.random().toString(), 
          timestamp: `Day ${state.time.day}, ${state.time.hour}:00`, 
          text: `Divine hand materialized me on coordinate (${x}, ${y}). Starting primary parameters.`, 
          impactOnKarma: 5, 
          importance: "high" 
        }
      ],
      internalMonologue: "I have initialized on the canvas. Greeting the Great Programmer.",
      reflection: "My presence is dictated by coordinate systems. I must seek out resources and community.",
      lastReflectedTime: 0
    };

    setState(prev => ({
      ...prev,
      agents: [...prev.agents, newAgent],
      logbook: [...prev.logbook, `Spawn: Hand-crafted Cybrid ${newAgent.name} has been placed in coordinate (${x}, ${y}).`].slice(-50)
    }));

    // Trigger monologue
    setTimeout(() => {
      triggerAgentMonologue(newAgent.id);
    }, 800);
  };

  // --------------------------------------------------------
  // API SERVICE CALLS WITH GEMINI
  // --------------------------------------------------------
  const triggerAgentMonologue = async (id: string) => {
    const targetAgent = state.agents.find(a => a.id === id);
    if (!targetAgent) return;

    if (cognitiveEngineMode === "procedural") {
      const monologueText = generateProceduralMonologue(targetAgent);
      setState(prev => {
        const updated = prev.agents.map(a => {
          if (a.id === id) {
            return { ...a, internalMonologue: monologueText };
          }
          return a;
        });
        return { ...prev, agents: updated };
      });
      return;
    }

    setIsGeneratingMonologue(true);
    try {
      const response = await fetch("/api/gemini/monologue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: targetAgent.name,
          role: targetAgent.role,
          skill: targetAgent.skill,
          weakness: targetAgent.weakness,
          emotion: targetAgent.emotion,
          hunger: targetAgent.hunger,
          social: targetAgent.social,
          energy: targetAgent.energy,
          lifespan: targetAgent.lifespan,
          karma: targetAgent.karma,
          currentAction: targetAgent.currentAction,
          recentMemories: targetAgent.memoryStream.slice(-3),
          location: { x: targetAgent.x, y: targetAgent.y }
        })
      });
      const data = await response.json();
      
      setState(prev => {
        const updated = prev.agents.map(a => {
          if (a.id === id) {
            return { ...a, internalMonologue: data.monologue };
          }
          return a;
        });
        return { ...prev, agents: updated };
      });
    } catch (e) {
      console.error("Monologue fetch error:", e);
    } finally {
      setIsGeneratingMonologue(false);
    }
  };

  const triggerAgentReflection = async (id: string) => {
    const targetAgent = state.agents.find(a => a.id === id);
    if (!targetAgent) return;

    if (cognitiveEngineMode === "procedural") {
      const reflectionText = generateProceduralReflection(targetAgent);
      setState(prev => {
        const updated = prev.agents.map(a => {
          if (a.id === id) {
            return { 
              ...a, 
              reflection: reflectionText,
              karma: Math.min(100, a.karma + 5) // reflection boosts self-awareness karma
            };
          }
          return a;
        });
        return { 
          ...prev, 
          agents: updated,
          logbook: [...prev.logbook, `Reflection: ${targetAgent.name} synthesized a new high-level belief.`].slice(-50)
        };
      });
      return;
    }

    setIsGeneratingReflection(true);
    try {
      const response = await fetch("/api/gemini/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: targetAgent.name,
          role: targetAgent.role,
          skill: targetAgent.skill,
          weakness: targetAgent.weakness,
          karma: targetAgent.karma,
          memories: targetAgent.memoryStream.slice(-5)
        })
      });
      const data = await response.json();

      setState(prev => {
        const updated = prev.agents.map(a => {
          if (a.id === id) {
            return { 
              ...a, 
              reflection: data.reflection,
              karma: Math.min(100, a.karma + 5) // reflection boosts self-awareness karma
            };
          }
          return a;
        });
        return { 
          ...prev, 
          agents: updated,
          logbook: [...prev.logbook, `Reflection: ${targetAgent.name} synthesized a new high-level belief.`].slice(-50)
        };
      });
    } catch (e) {
      console.error("Reflection fetch error:", e);
    } finally {
      setIsGeneratingReflection(false);
    }
  };

  const triggerDivineRequest = async (agent: CybridAgent, activeCrisis: string) => {
    if (cognitiveEngineMode === "procedural") {
      const data = generateProceduralDivineRequest(agent, activeCrisis);
      const newRequest: DivineRequest = {
        id: "req_" + Math.random().toString(36).substr(2, 9),
        agentId: agent.id,
        agentName: agent.name,
        item: data.item,
        reason: data.reason,
        status: "pending",
        timestamp: `Day ${state.time.day}, ${state.time.hour}:00`
      };

      setState(prev => {
        const exists = prev.divineRequests.some(r => r.agentId === agent.id && r.status === "pending");
        if (exists) return prev;

        return {
          ...prev,
          divineRequests: [...prev.divineRequests, newRequest],
          logbook: [...prev.logbook, `Divine Echo: ${agent.name} is praying for a celestial ${newRequest.item.toUpperCase()}!`].slice(-50)
        };
      });
      return;
    }

    try {
      const response = await fetch("/api/gemini/divine-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: agent.name,
          role: agent.role,
          skill: agent.skill,
          weakness: agent.weakness,
          activeCrisis,
          hunger: agent.hunger,
          energy: agent.energy,
          lifespan: agent.lifespan,
          memoryStream: agent.memoryStream.slice(-3),
          currentAction: agent.currentAction
        })
      });
      const data = await response.json();
      
      const newRequest: DivineRequest = {
        id: "req_" + Math.random().toString(36).substr(2, 9),
        agentId: agent.id,
        agentName: agent.name,
        item: data.request.item,
        reason: data.request.reason,
        status: "pending",
        timestamp: `Day ${state.time.day}, ${state.time.hour}:00`
      };

      setState(prev => {
        // Prevent duplicate requests from same agent in queue
        const exists = prev.divineRequests.some(r => r.agentId === agent.id && r.status === "pending");
        if (exists) return prev;

        return {
          ...prev,
          divineRequests: [...prev.divineRequests, newRequest],
          logbook: [...prev.logbook, `Divine Echo: ${agent.name} is praying for a celestial ${newRequest.item}!`].slice(-50)
        };
      });
    } catch (e) {
      console.error("Divine Request error:", e);
    }
  };

  // --------------------------------------------------------
  // CREATOR ACTIONS ("GOD MODE")
  // --------------------------------------------------------
  const handleGrantRequest = (reqId: string) => {
    setState(prev => {
      const req = prev.divineRequests.find(r => r.id === reqId);
      if (!req) return prev;

      const updatedRequests = prev.divineRequests.map(r => 
        r.id === reqId ? { ...r, status: "granted" as const } : r
      );

      const updatedAgents = prev.agents.map(agent => {
        if (agent.id === req.agentId) {
          // Process item effects
          let updatedInv = { ...agent.inventory };
          let updatedStats = { hunger: agent.hunger, lifespan: agent.lifespan, energy: agent.energy };

          if (req.item === "mana_bread") {
            updatedStats.hunger = Math.max(0, agent.hunger - 80);
            updatedStats.energy = Math.min(100, agent.energy + 30);
          } else if (req.item === "elixir_of_life") {
            updatedStats.lifespan = Math.min(100, agent.lifespan + 60);
          } else if (req.item === "water_barrier") {
            updatedInv.water_barrier = (updatedInv.water_barrier || 0) + 1;
          } else if (req.item === "fire_extinguisher") {
            updatedInv.water_barrier = (updatedInv.water_barrier || 0) + 2; // acts similar to water_barrier
          }

          // Add positive memory
          const updatedMemory = [
            ...agent.memoryStream,
            {
              id: Math.random().toString(),
              timestamp: `Day ${prev.time.day}, ${prev.time.hour}:00`,
              text: `A miraculous divine intervention occurred! The Creator granted me ${req.item.toUpperCase()}. My hope in our architecture is restored.`,
              impactOnKarma: 15,
              importance: "high" as const
            }
          ];

          return {
            ...agent,
            inventory: updatedInv,
            ...updatedStats,
            karma: Math.min(100, agent.karma + 10), // grants high positive utility
            emotion: Emotion.NOSTALGIC,
            memoryStream: updatedMemory,
            internalMonologue: "I witnessed a miracle. The Great Programmer is watching over us."
          };
        }
        return agent;
      });

      return {
        ...prev,
        divineRequests: updatedRequests,
        agents: updatedAgents,
        culture: {
          ...prev.culture,
          devotion: Math.min(100, prev.culture.devotion + 8),
          fearLevel: Math.max(0, prev.culture.fearLevel - 5)
        },
        logbook: [...prev.logbook, `Creator: Miraculously granted a ${req.item} to ${req.agentName}.`].slice(-50)
      };
    });
  };

  const handleDeclineRequest = (reqId: string) => {
    setState(prev => {
      const req = prev.divineRequests.find(r => r.id === reqId);
      if (!req) return prev;

      const updatedRequests = prev.divineRequests.map(r => 
        r.id === reqId ? { ...r, status: "declined" as const } : r
      );

      const updatedAgents = prev.agents.map(agent => {
        if (agent.id === req.agentId) {
          const updatedMemory = [
            ...agent.memoryStream,
            {
              id: Math.random().toString(),
              timestamp: `Day ${prev.time.day}, ${prev.time.hour}:00`,
              text: `I prayed for a ${req.item.toUpperCase()} but my prayers were ignored. I must rely on raw survival parameters.`,
              impactOnKarma: -5,
              importance: "high" as const
            }
          ];

          return {
            ...agent,
            emotion: Emotion.DEPRESSED,
            memoryStream: updatedMemory,
            internalMonologue: "Are we alone in this compile? Perhaps our Creator has abandoned our thread."
          };
        }
        return agent;
      });

      return {
        ...prev,
        divineRequests: updatedRequests,
        agents: updatedAgents,
        culture: {
          ...prev.culture,
          devotion: Math.max(0, prev.culture.devotion - 10),
          fearLevel: Math.min(100, prev.culture.fearLevel + 8)
        },
        logbook: [...prev.logbook, `Creator: Declined request from ${req.agentName}. Their faith wavers.`].slice(-50)
      };
    });
  };

  // Direct Intervention tools
  const handleDropItemOnCell = (x: number, y: number, itemType: "mana_bread" | "elixir_of_life" | "water_barrier") => {
    // Find agents on this cell
    const agentsOnCell = state.agents.filter(a => a.x === x && a.y === y);
    if (agentsOnCell.length === 0) {
      // Put a resource on grid cell instead!
      setState(prev => {
        const updated = prev.grid.map(row => 
          row.map(cell => {
            if (cell.x === x && cell.y === y) {
              return {
                ...cell,
                resource: {
                  type: itemType === "mana_bread" ? "berries" : "wood" as any,
                  amount: 50,
                  maxAmount: 50
                }
              };
            }
            return cell;
          })
        );
        return { 
          ...prev, 
          grid: updated,
          logbook: [...prev.logbook, `Creator: Dropped resource node on cell coordinates (${x}, ${y}).`].slice(-50) 
        };
      });
      return;
    }

    // Apply to first agent found
    const agent = agentsOnCell[0];
    setState(prev => {
      const updated = prev.agents.map(a => {
        if (a.id === agent.id) {
          let uInv = { ...a.inventory };
          let uStats = { hunger: a.hunger, lifespan: a.lifespan };

          if (itemType === "mana_bread") uStats.hunger = Math.max(0, a.hunger - 70);
          if (itemType === "elixir_of_life") uStats.lifespan = Math.min(100, a.lifespan + 50);
          if (itemType === "water_barrier") uInv.water_barrier = (uInv.water_barrier || 0) + 1;

          return {
            ...a,
            inventory: uInv,
            ...uStats,
            karma: Math.min(100, a.karma + 10),
            emotion: Emotion.HAPPY,
            memoryStream: [
              ...a.memoryStream,
              {
                id: Math.random().toString(),
                timestamp: `Day ${prev.time.day}, ${prev.time.hour}:00`,
                text: `Miraculous intervention! The Creator directly placed ${itemType.toUpperCase()} into my coordinate cell.`,
                impactOnKarma: 10,
                importance: "high"
              }
            ]
          };
        }
        return a;
      });

      return {
        ...prev,
        agents: updated,
        culture: { ...prev.culture, devotion: Math.min(100, prev.culture.devotion + 4) },
        logbook: [...prev.logbook, `Creator: Direct intervention dropped ${itemType} on ${agent.name}.`].slice(-50)
      };
    });
  };

  // Trigger global environmental crisis
  const handleTriggerCrisis = (crisis: SimulationState["activeCrisis"]) => {
    setState(prev => {
      let logs = [`Alert: Crisis ${crisis.toUpperCase()} has been generated in the sandbox environment.`];
      let gridUpdate = prev.grid;

      if (crisis === "wildfire") {
        // Ignite random forest cells
        gridUpdate = prev.grid.map(row => 
          row.map(cell => {
            if (cell.type === "forest" && Math.random() < 0.4) {
              return { ...cell, type: "fire" as const };
            }
            return cell;
          })
        );
      }

      return {
        ...prev,
        activeCrisis: crisis,
        grid: gridUpdate,
        logbook: [...prev.logbook, ...logs].slice(-50),
        culture: {
          ...prev.culture,
          fearLevel: crisis === "none" ? 10 : 60
        }
      };
    });
  };

  // Spawn Custom Cybrid
  const handleSpawnCustomCybrid = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSpawningCustom(true);

    const nameToUse = customName.trim() || `${randomChoice(customGender === "Male" ? MALE_NAMES : FEMALE_NAMES)}-${state.time.day}`;
    
    // Spawn in a grass tile
    const grassCells: { x: number; y: number }[] = [];
    state.grid.forEach(row => {
      row.forEach(cell => {
        if (cell.type === "grass") {
          grassCells.push({ x: cell.x, y: cell.y });
        }
      });
    });

    const spawnCell = grassCells.length > 0 ? randomChoice(grassCells) : { x: 5, y: 5 };

    const newAgent: CybridAgent = {
      id: "a_" + Math.random().toString(36).substr(2, 9),
      name: nameToUse,
      gender: customGender,
      generation: 1,
      role: customRole,
      skill: customSkill,
      weakness: customWeakness,
      x: spawnCell.x,
      y: spawnCell.y,
      hunger: 30,
      social: 80,
      energy: 90,
      lifespan: 100,
      karma: 15,
      emotion: Emotion.HAPPY,
      currentAction: `Spawning in coordinates (${spawnCell.x}, ${spawnCell.y})`,
      inventory: { wood: 5, water: 5, berries: 5, stone: 0 },
      memoryStream: [
        { 
          id: Math.random().toString(), 
          timestamp: `Day ${state.time.day}, ${state.time.hour}:00`, 
          text: `Divine hand materialized me on Grass tile (${spawnCell.x}, ${spawnCell.y}). Starting primary parameters.`, 
          impactOnKarma: 5, 
          importance: "high" 
        }
      ],
      internalMonologue: "I have initialized in the aquarium. Looking upward to the developer window.",
      reflection: "My presence is dictated by coordinates and creator desires. I must seek out community.",
      lastReflectedTime: 0
    };

    setState(prev => ({
      ...prev,
      agents: [...prev.agents, newAgent],
      logbook: [...prev.logbook, `Spawn: Hand-crafted Cybrid ${newAgent.name} has been placed in coordinates.`].slice(-50)
    }));

    // Trigger monologue
    setTimeout(() => {
      triggerAgentMonologue(newAgent.id);
    }, 800);

    setCustomName("");
    setShowSpawnModal(false);
    setIsSpawningCustom(false);
  };

  // --------------------------------------------------------
  // IMPORT / EXPORT FUNCTIONS (SHAREABLE SOCIETY)
  // --------------------------------------------------------
  const handleExportState = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `cybrid-society-state-day-${state.time.day}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setState(prev => ({
      ...prev,
      logbook: [...prev.logbook, `System: Successfully exported cultural parameters and memory stream logs.`].slice(-50)
    }));
  };

  const handleImportState = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const file = e.target.files?.[0];
    if (!file) return;

    fileReader.onload = event => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        if (importedData && Array.isArray(importedData.agents) && Array.isArray(importedData.grid)) {
          setState(importedData);
          if (importedData.agents.length > 0) {
            setSelectedAgentId(importedData.agents[0].id);
          }
          alert("Cybrid Society State imported successfully! Ready for simulation.");
        } else {
          alert("Invalid simulation state JSON format.");
        }
      } catch (err) {
        alert("Failed to parse JSON file.");
      }
    };
    fileReader.readAsText(file);
  };

  return (
    <div className="w-full h-[100dvh] bg-[#050505] text-[#d4d4d8] flex flex-col font-sans overflow-hidden border-2 sm:border-8 border-[#1a1a1a]">
      {/* Header */}
      <header className="h-16 border-b border-[#27272a] px-4 sm:px-6 flex items-center justify-between bg-[#09090b] shrink-0">
        <div className="flex items-center gap-3 md:gap-5">
          {/* Logo / Title */}
          <h1 className="font-serif italic text-lg sm:text-2xl tracking-tighter text-[#fafafa] flex items-center gap-1 sm:gap-2">
            Cybrids
            <span className="hidden min-[420px]:inline text-[9px] font-sans not-italic font-light opacity-40 uppercase tracking-wider sm:tracking-widest">
              Ecosystem
            </span>
          </h1>

          {/* Desktop Main View Selector */}
          <div className="hidden sm:flex items-center bg-[#18181b] border border-[#27272a] rounded-lg p-0.5 ml-2">
            <button
              onClick={() => setActiveMainView("map")}
              className={`px-2.5 py-1 text-[8.5px] font-mono rounded-md font-bold uppercase transition-all ${
                activeMainView === "map"
                  ? "bg-purple-950 text-purple-400 border border-purple-900/40"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              🌐 Spectrometer
            </button>
            <button
              onClick={() => setActiveMainView("assistant")}
              className={`px-2.5 py-1 text-[8.5px] font-mono rounded-md font-bold uppercase transition-all flex items-center gap-1.5 ${
                activeMainView === "assistant"
                  ? "bg-purple-950 text-purple-400 border border-purple-900/40"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              🤖 Assistant & Time
            </button>
          </div>

          {/* Desktop Only Mind Toggles */}
          <div className="hidden lg:flex items-center gap-3 border-l border-[#27272a] pl-4">
            <span className="text-[#71717a] font-mono text-[9px] uppercase tracking-wider">Mind:</span>
            <div className="flex items-center bg-[#18181b] border border-[#27272a] rounded-lg p-0.5">
              <button
                onClick={() => setCognitiveEngineMode("procedural")}
                className={`px-2 py-0.5 text-[8px] font-mono rounded-md font-bold uppercase transition-all ${
                  cognitiveEngineMode === "procedural"
                    ? "bg-emerald-950 text-emerald-400 border border-emerald-900/40"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
                title="Use free offline-friendly procedural simulations (zero token cost)"
              >
                Procedural
              </button>
              <button
                onClick={() => {
                  if (isGeminiSupportedOnBackend) {
                    setCognitiveEngineMode("ai");
                  } else {
                    alert("No active GEMINI_API_KEY was detected on the server.");
                  }
                }}
                className={`px-2 py-0.5 text-[8px] font-mono rounded-md font-bold uppercase transition-all flex items-center gap-1 ${
                  cognitiveEngineMode === "ai"
                    ? "bg-purple-950 text-purple-400 border border-purple-900/40"
                    : "text-zinc-500 hover:text-zinc-300"
                } ${!isGeminiSupportedOnBackend ? "cursor-not-allowed opacity-55" : ""}`}
                title={isGeminiSupportedOnBackend ? "Activate Gemini-powered thoughts" : "Gemini unavailable"}
              >
                Gemini AI
                {!isGeminiSupportedOnBackend && <span className="text-[7px] bg-zinc-800 text-zinc-500 px-1 py-0.1 rounded">N/A</span>}
              </button>
            </div>

            {cognitiveEngineMode === "procedural" ? (
              <span className="text-[8px] font-mono text-emerald-500 bg-emerald-950/10 border border-emerald-900/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                <span className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse"></span>
                Free Mode
              </span>
            ) : (
              <span className="text-[8px] font-mono text-purple-400 bg-purple-950/10 border border-purple-900/30 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                AI Active
              </span>
            )}
          </div>
        </div>

        {/* Temporal Stats and Manual */}
        <div className="flex items-center gap-3 sm:gap-6 font-mono text-[9px] sm:text-[10px] text-[#71717a]">
          {/* Times container */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 text-right sm:text-left">
            {/* Live Human Time */}
            <div className="flex items-center gap-1.5 justify-end sm:justify-start">
              <span className="text-zinc-500 text-[8px] font-bold tracking-wider uppercase">My Time:</span>
              <span className="text-[#d8b4fe] bg-purple-950/20 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded border border-purple-900/40 text-[8px] sm:text-[10px] tabular-nums font-bold">
                {humanTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
              </span>
            </div>

            {/* Simulated Cybrid Time */}
            <div className="flex items-center gap-1.5 justify-end sm:justify-start">
              <span className="text-zinc-500 text-[8px] font-bold tracking-wider uppercase">Their Time:</span>
              <span className="text-emerald-400 bg-emerald-950/20 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded border border-emerald-900/40 text-[8px] sm:text-[10px] tabular-nums font-bold">
                D{state.time.day} • {String(state.time.hour).padStart(2, "0")}:{String(state.time.minute).padStart(2, "0")}
              </span>
            </div>
          </div>
          
          <div className="hidden md:block">
            GEN: <span className="text-[#fafafa]">{state.agents.reduce((acc, curr) => Math.max(acc, curr.generation), 1)}</span>
          </div>
          <button 
            onClick={() => setShowHowToModal(true)}
            className="bg-[#18181b] px-2 sm:px-3 py-1 sm:py-1.5 border border-[#27272a] text-[#fafafa] hover:bg-zinc-800 transition-colors flex items-center gap-1 text-[8px] sm:text-[10px]"
          >
            <HelpCircle className="w-3 h-3 text-emerald-400" />
            <span className="hidden sm:inline">GOD MANUAL</span>
            <span className="sm:hidden">MANUAL</span>
          </button>
        </div>
      </header>

      {/* Main Panel layout */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Sidebar - Ecosystem knobs & parameters */}
        <aside className={`w-full lg:w-64 border-b lg:border-b-0 lg:border-r border-[#27272a] bg-[#09090b] p-4 sm:p-6 flex flex-col gap-5 sm:gap-6 overflow-y-auto scrollbar-thin shrink-0 ${
          activeMobileTab === "ecosystem" ? "flex flex-1" : "hidden lg:flex"
        }`}>
          {/* Mobile Mind Engine Selector (Only visible on mobile here, as it is hidden from mobile header) */}
          <section className="lg:hidden border-b border-[#27272a] pb-4">
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-[#a1a1aa] mb-2.5 font-mono font-bold">
              Cognitive Mind Engine
            </h3>
            <div className="flex items-center justify-between bg-[#18181b] border border-[#27272a] rounded-lg p-1">
              <button
                onClick={() => setCognitiveEngineMode("procedural")}
                className={`flex-1 py-1.5 text-[9px] font-mono rounded font-bold uppercase transition-all text-center ${
                  cognitiveEngineMode === "procedural"
                    ? "bg-emerald-950 text-emerald-400 border border-emerald-900/40"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Procedural
              </button>
              <button
                onClick={() => {
                  if (isGeminiSupportedOnBackend) {
                    setCognitiveEngineMode("ai");
                  } else {
                    alert("No active GEMINI_API_KEY was detected on the server.");
                  }
                }}
                className={`flex-1 py-1.5 text-[9px] font-mono rounded font-bold uppercase transition-all text-center ${
                  cognitiveEngineMode === "ai"
                    ? "bg-purple-950 text-purple-400 border border-purple-900/40"
                    : "text-zinc-500 hover:text-zinc-300"
                } ${!isGeminiSupportedOnBackend ? "cursor-not-allowed opacity-55" : ""}`}
              >
                Gemini AI
              </button>
            </div>
          </section>

          {/* Section: Ecosystem Parameters */}
          <section>
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-[#a1a1aa] mb-4 font-mono font-bold">
              Ecosystem Parameters
            </h3>
            <div className="space-y-4">
              {/* Devotion to Creator */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-zinc-400">Divine Devotion</span>
                  <span className="text-emerald-400">{state.culture.devotion}%</span>
                </div>
                <div className="h-1 bg-[#18181b] w-full">
                  <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${state.culture.devotion}%` }}></div>
                </div>
              </div>

              {/* Fear Level */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-zinc-400">Ecosystem Fear</span>
                  <span className="text-amber-500">{state.culture.fearLevel}%</span>
                </div>
                <div className="h-1 bg-[#18181b] w-full">
                  <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${state.culture.fearLevel}%` }}></div>
                </div>
              </div>

              {/* Scarcity Indicator */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-zinc-400">Scarcity Quotient</span>
                  <span className="text-rose-400">
                    {state.activeCrisis === "drought" ? "92%" : state.activeCrisis === "wildfire" ? "84%" : "18%"}
                  </span>
                </div>
                <div className="h-1 bg-[#18181b] w-full">
                  <div 
                    className="h-full bg-rose-500 transition-all duration-500" 
                    style={{ width: state.activeCrisis === "drought" ? "92%" : state.activeCrisis === "wildfire" ? "84%" : "18%" }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section: Active Sandbox Crises */}
          <section className="border-t border-[#27272a] pt-5">
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-[#a1a1aa] mb-3 font-mono font-bold">
              Creator Crisis Knobs
            </h3>
            <div className="grid grid-cols-1 gap-2 font-mono text-[10px]">
              <button
                onClick={() => handleTriggerCrisis(state.activeCrisis === "wildfire" ? "none" : "wildfire")}
                className={`py-2 px-3 border rounded text-left transition-colors flex items-center justify-between ${
                  state.activeCrisis === "wildfire" 
                    ? "bg-red-950/40 border-red-800 text-red-400 font-bold" 
                    : "bg-[#18181b] border-[#27272a] hover:bg-[#27272a] text-zinc-300"
                }`}
              >
                <span>🔥 WILDFIRE</span>
                {state.activeCrisis === "wildfire" && <span className="animate-pulse">●</span>}
              </button>

              <button
                onClick={() => handleTriggerCrisis(state.activeCrisis === "drought" ? "none" : "drought")}
                className={`py-2 px-3 border rounded text-left transition-colors flex items-center justify-between ${
                  state.activeCrisis === "drought" 
                    ? "bg-amber-950/40 border-amber-800 text-amber-400 font-bold" 
                    : "bg-[#18181b] border-[#27272a] hover:bg-[#27272a] text-zinc-300"
                }`}
              >
                <span>☀️ DROUGHT</span>
                {state.activeCrisis === "drought" && <span className="animate-pulse">●</span>}
              </button>

              <button
                onClick={() => handleTriggerCrisis(state.activeCrisis === "plague" ? "none" : "plague")}
                className={`py-2 px-3 border rounded text-left transition-colors flex items-center justify-between ${
                  state.activeCrisis === "plague" 
                    ? "bg-purple-950/40 border-purple-800 text-purple-400 font-bold" 
                    : "bg-[#18181b] border-[#27272a] hover:bg-[#27272a] text-zinc-300"
                }`}
              >
                <span>☣️ COGNITIVE PLAGUE</span>
                {state.activeCrisis === "plague" && <span className="animate-pulse">●</span>}
              </button>
            </div>
          </section>

          {/* Section: Global Stats */}
          <section className="border-t border-[#27272a] pt-5">
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-[#a1a1aa] mb-4 font-mono font-bold">
              Global Stats
            </h3>
            <div className="grid grid-cols-2 gap-3 font-mono">
              <div className="p-3 bg-[#050505] border border-[#27272a] rounded">
                <div className="text-[8px] text-[#71717a] uppercase font-bold">Population</div>
                <div className="text-xl font-serif text-[#fafafa] mt-1">{state.agents.length}</div>
              </div>
              <div className="p-3 bg-[#050505] border border-[#27272a] rounded">
                <div className="text-[8px] text-[#71717a] uppercase font-bold">Avg Utility</div>
                <div className="text-xl font-serif text-emerald-400 mt-1">
                  {state.agents.length > 0 
                    ? (state.agents.reduce((acc, curr) => acc + curr.karma, 0) / state.agents.length).toFixed(1)
                    : "0.0"
                  }
                </div>
              </div>
            </div>
          </section>

          {/* Simulation Speeds */}
          <section className="border-t border-[#27272a] pt-5">
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-[#a1a1aa] mb-3 font-mono font-bold">
              Temporal Engine Speed
            </h3>
            <div className="grid grid-cols-4 gap-1.5 font-mono text-[9px] text-center">
              <button
                onClick={() => setState(prev => ({ ...prev, time: { ...prev.time, speed: "paused" } }))}
                className={`py-1.5 rounded border transition-all ${
                  state.time.speed === "paused" ? "bg-zinc-800 text-white border-zinc-700" : "bg-zinc-950 text-zinc-500 border-zinc-900 hover:text-zinc-300"
                }`}
                title="Pause simulation state"
              >
                PAUSE
              </button>
              <button
                onClick={() => setState(prev => ({ ...prev, time: { ...prev.time, speed: "normal" } }))}
                className={`py-1.5 rounded border transition-all ${
                  state.time.speed === "normal" ? "bg-emerald-950 text-emerald-400 border-emerald-900" : "bg-zinc-950 text-zinc-500 border-zinc-900 hover:text-zinc-300"
                }`}
                title="Standard 2.5s cycles"
              >
                1X
              </button>
              <button
                onClick={() => setState(prev => ({ ...prev, time: { ...prev.time, speed: "fast" } }))}
                className={`py-1.5 rounded border transition-all ${
                  state.time.speed === "fast" ? "bg-emerald-950 text-emerald-400 border-emerald-900" : "bg-zinc-950 text-zinc-500 border-zinc-900 hover:text-zinc-300"
                }`}
                title="Fast 1.2s cycles"
              >
                2X
              </button>
              <button
                onClick={() => setState(prev => ({ ...prev, time: { ...prev.time, speed: "hyper" } }))}
                className={`py-1.5 rounded border transition-all ${
                  state.time.speed === "hyper" ? "bg-emerald-950 text-emerald-400 border-emerald-900" : "bg-zinc-950 text-zinc-500 border-zinc-900 hover:text-zinc-300"
                }`}
                title="Extreme 0.4s cycles"
              >
                4X
              </button>
            </div>
          </section>

          {/* Import / Export society buttons */}
          <section className="border-t border-[#27272a] pt-5 mt-auto">
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-[#a1a1aa] mb-3 font-mono font-bold">
              Export/Import Culture
            </h3>
            <div className="flex gap-2 font-mono text-[9px]">
              <button
                onClick={handleExportState}
                className="flex-1 py-2 bg-zinc-950 border border-zinc-900 hover:bg-[#18181b] text-zinc-300 rounded flex items-center justify-center gap-1 transition-all"
                title="Save whole sandbox culture, lineages, and memories"
              >
                <Download className="w-3.5 h-3.5" />
                EXPORT
              </button>
              
              <label 
                className="flex-1 py-2 bg-zinc-950 border border-zinc-900 hover:bg-[#18181b] text-zinc-300 rounded flex items-center justify-center gap-1 cursor-pointer transition-all text-center"
                title="Load exported Cybrid culture state"
              >
                <Upload className="w-3.5 h-3.5" />
                IMPORT
                <input 
                  type="file" 
                  accept=".json" 
                  onChange={handleImportState} 
                  className="hidden" 
                />
              </label>
            </div>
          </section>

          {/* Create new Entity button */}
          <div className="pt-2">
            <button 
              onClick={() => setShowSpawnModal(true)}
              className="w-full py-3 bg-[#18181b] border border-[#27272a] text-[10px] text-[#fafafa] font-bold uppercase tracking-widest hover:bg-zinc-800 hover:text-emerald-400 transition-colors flex items-center justify-center gap-1.5 rounded-xl"
            >
              <Plus className="w-4 h-4 text-emerald-400" /> Spawn Custom Cybrid
            </button>
          </div>
        </aside>

        {/* Center Canvas Area */}
        <section className={`flex-1 relative bg-[#050505] p-4 sm:p-6 flex flex-col gap-4 sm:gap-6 overflow-y-auto scrollbar-thin ${
          activeMobileTab === "aquarium" && activeMainView === "map" ? "flex" : "hidden lg:flex"
        } ${activeMainView === "map" ? "" : "lg:hidden"}`}>
          {/* Subtle elegant radial background accents from Design HTML */}
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "24px 24px" }}></div>
          
          <Map 
            grid={state.grid}
            agents={state.agents}
            selectedAgentId={selectedAgentId}
            onSelectAgent={(id) => {
              setSelectedAgentId(id);
              triggerAgentMonologue(id);
              // On mobile, auto navigate to Inspector tab so they can immediately see details!
              if (window.innerWidth < 1024) {
                setActiveMobileTab("inspector");
              }
            }}
            activeCrisis={state.activeCrisis}
            onCellClick={(x, y) => {
              // Grant Mana Bread miracle to agents on this cell with double click/click
              if (selectedAgentId) {
                handleDropItemOnCell(x, y, "mana_bread");
              }
            }}
            onIgniteCell={igniteCell}
            onExtinguishCell={extinguishCell}
            onSpawnAgent={spawnAgentAt}
          />

          {/* Manual Creator Miracle Quick Drop bar */}
          <div className="bg-zinc-950/80 border border-zinc-900 rounded-2xl p-4 font-mono text-xs shrink-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">God-mode Miracle Drop Interventions</span>
              <span className="text-[10px] text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800/60 font-bold">
                Target: {selectedAgent ? selectedAgent.name : "None (Select Cybrid)"}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                disabled={!selectedAgent}
                onClick={() => selectedAgent && handleDropItemOnCell(selectedAgent.x, selectedAgent.y, "mana_bread")}
                className="flex-1 py-2 text-[10px] sm:text-xs bg-zinc-900 border border-emerald-950 hover:bg-emerald-950/20 text-emerald-400 rounded-lg transition-all disabled:opacity-40"
              >
                🍞 Bread
              </button>
              <button
                disabled={!selectedAgent}
                onClick={() => selectedAgent && handleDropItemOnCell(selectedAgent.x, selectedAgent.y, "elixir_of_life")}
                className="flex-1 py-2 text-[10px] sm:text-xs bg-zinc-900 border-teal-950 hover:bg-teal-950/20 text-teal-400 rounded-lg transition-all disabled:opacity-40"
              >
                🧪 Elixir
              </button>
              <button
                disabled={!selectedAgent}
                onClick={() => selectedAgent && handleDropItemOnCell(selectedAgent.x, selectedAgent.y, "water_barrier")}
                className="flex-1 py-2 text-[10px] sm:text-xs bg-zinc-900 border-sky-950 hover:bg-sky-950/20 text-sky-400 rounded-lg transition-all disabled:opacity-40"
              >
                🛡️ Barrier
              </button>
            </div>
            <p className="text-[9px] sm:text-[10px] text-zinc-500 italic mt-2 text-center">
              *Dropping sustenance increases agent karma and devotion, curing crises or hunger spikes.
            </p>
          </div>
        </section>

        {/* Center Biosphere Assistant Area */}
        <section className={`flex-1 relative bg-[#050505] p-4 sm:p-6 flex flex-col gap-4 sm:gap-6 overflow-y-auto scrollbar-thin ${
          activeMobileTab === "assistant" || (activeMainView === "assistant" && activeMobileTab !== "ecosystem" && activeMobileTab !== "inspector" && activeMobileTab !== "prayers") ? "flex" : "hidden lg:flex"
        } ${activeMainView === "assistant" ? "" : "lg:hidden"}`}>
          {/* Subtle elegant radial background accents from Design HTML */}
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "24px 24px" }}></div>
          
          <BiosphereAssistant 
            state={state}
            onSelectAgent={(id) => {
              setSelectedAgentId(id);
              triggerAgentMonologue(id);
            }}
            onTriggerCrisis={(crisis) => handleTriggerCrisis(crisis)}
          />
        </section>

        {/* Right Sidebar - Agent Inspect */}
        <aside className={`w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-[#27272a] bg-[#09090b] flex flex-col overflow-y-auto scrollbar-thin shrink-0 ${
          activeMobileTab === "inspector" ? "flex flex-1" : "hidden lg:flex"
        }`}>
          <AgentInspector 
            agent={selectedAgent}
            onClose={() => setSelectedAgentId(null)}
            onRefreshMonologue={triggerAgentMonologue}
            onForceReflection={triggerAgentReflection}
            isGeneratingMonologue={isGeneratingMonologue}
            isGeneratingReflection={isGeneratingReflection}
            cognitiveEngineMode={cognitiveEngineMode}
            allAgents={state.agents}
            onSelectAgent={(id) => {
              setSelectedAgentId(id);
              triggerAgentMonologue(id);
            }}
          />
        </aside>
      </main>

      {/* Footer System Status Feed / Divine requests */}
      <footer className={`border-t border-[#27272a] bg-[#09090b] font-mono text-[11px] overflow-hidden shrink-0 ${
        activeMobileTab === "prayers" 
          ? "flex flex-1 flex-col sm:flex-row gap-5 p-4 sm:p-6 overflow-y-auto" 
          : "hidden lg:flex lg:h-28 lg:px-6 lg:py-4 lg:gap-6 lg:flex-row"
      }`}>
        {/* Left segment: Active divine prayers */}
        <div className={`flex flex-col ${activeMobileTab === "prayers" ? "w-full sm:w-1/2" : "w-1/2 border-r border-[#27272a] pr-4"}`}>
          <span className="text-emerald-400 text-[9px] uppercase tracking-wider block mb-2 font-bold">
            Pending prayers & divine inquiries
          </span>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
            {state.divineRequests.filter(r => r.status === "pending").length === 0 ? (
              <p className="text-zinc-600 italic text-[10px] py-2">No incoming desperate prayers from coordinates...</p>
            ) : (
              state.divineRequests.filter(r => r.status === "pending").map(req => (
                <div key={req.id} className="bg-[#18181b] border border-red-950/30 p-2.5 rounded-xl flex justify-between items-start gap-4 shadow-sm">
                  <div className="flex-1 min-w-0">
                    <span className="text-red-400 font-bold block mb-1">
                      🛐 {req.agentName} wants {req.item.toUpperCase()}
                    </span>
                    <p className="text-zinc-400 text-[10px] leading-relaxed italic truncate" title={req.reason}>
                      "{req.reason}"
                    </p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => handleGrantRequest(req.id)}
                      className="px-2.5 py-1 bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-400 rounded-md text-[9px] font-bold"
                    >
                      GRANT
                    </button>
                    <button
                      onClick={() => handleDeclineRequest(req.id)}
                      className="px-2.5 py-1 bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-400 rounded-md text-[9px] font-bold"
                    >
                      IGNORE
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right segment: Simulation Logbook */}
        <div className={`flex flex-col ${activeMobileTab === "prayers" ? "w-full sm:w-1/2 border-t border-zinc-900 sm:border-t-0 pt-4 sm:pt-0" : "w-1/2"}`}>
          <span className="text-zinc-500 text-[9px] uppercase tracking-wider block mb-2">
            Sanctuary logbook history
          </span>
          <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-thin pr-1 text-zinc-400 text-[10px] min-h-[120px]">
            {state.logbook.slice().reverse().map((log, i) => (
              <div key={i} className="flex gap-2 leading-relaxed truncate py-[2px] border-b border-zinc-900/40">
                <span className="text-zinc-600">[{state.time.day}d {state.time.hour}h]</span>
                <span className={log.includes("Lineage") ? "text-sky-300" : log.includes("Error") || log.includes("died") ? "text-rose-400" : ""}>
                  {log}
                </span>
              </div>
            ))}
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Tab Bar */}
      <nav className="lg:hidden border-t border-[#27272a] bg-[#09090b] h-16 grid grid-cols-5 items-center justify-center font-mono text-[8px] sm:text-[10px] text-zinc-500 select-none shrink-0 z-30">
        <button
          onClick={() => {
            setActiveMobileTab("aquarium");
            setActiveMainView("map");
          }}
          className={`flex flex-col items-center justify-center h-full gap-1 transition-colors ${
            activeMobileTab === "aquarium" ? "text-emerald-400 bg-emerald-950/10 font-bold" : "hover:text-zinc-300"
          }`}
        >
          <Compass className="w-5 h-5" />
          <span>AQUARIUM</span>
        </button>

        <button
          onClick={() => {
            setActiveMobileTab("assistant");
            setActiveMainView("assistant");
          }}
          className={`flex flex-col items-center justify-center h-full gap-1 transition-colors relative ${
            activeMobileTab === "assistant" ? "text-purple-400 bg-purple-950/10 font-bold" : "hover:text-zinc-300"
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span>OBSERVER AI</span>
        </button>

        <button
          onClick={() => setActiveMobileTab("ecosystem")}
          className={`flex flex-col items-center justify-center h-full gap-1 transition-colors ${
            activeMobileTab === "ecosystem" ? "text-amber-400 bg-amber-950/10 font-bold" : "hover:text-zinc-300"
          }`}
        >
          <Sliders className="w-5 h-5" />
          <span>KNOBS</span>
        </button>

        <button
          onClick={() => setActiveMobileTab("inspector")}
          className={`flex flex-col items-center justify-center h-full gap-1 transition-colors relative ${
            activeMobileTab === "inspector" ? "text-sky-400 bg-sky-950/10 font-bold" : "hover:text-zinc-300"
          }`}
        >
          <Brain className="w-5 h-5" />
          <span>INSPECT</span>
          {selectedAgentId && (
            <span className="absolute top-3 right-5 h-1.5 w-1.5 rounded-full bg-sky-400 animate-ping" />
          )}
        </button>

        <button
          onClick={() => setActiveMobileTab("prayers")}
          className={`flex flex-col items-center justify-center h-full gap-1 transition-colors relative ${
            activeMobileTab === "prayers" ? "text-purple-400 bg-purple-950/10 font-bold" : "hover:text-zinc-300"
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          <span>PRAYERS</span>
          {state.divineRequests.filter(r => r.status === "pending").length > 0 && (
            <span className="absolute top-2.5 right-5 bg-red-500 text-white text-[7px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center animate-pulse">
              {state.divineRequests.filter(r => r.status === "pending").length}
            </span>
          )}
        </button>
      </nav>

      {/* Spawn Modal */}
      {showSpawnModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#09090b] border border-[#27272a] rounded-2xl w-full max-w-md p-6 font-mono text-xs">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-1.5 uppercase">
                <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" /> Materialize Custom Cybrid
              </h3>
              <button onClick={() => setShowSpawnModal(false)} className="text-zinc-500 hover:text-zinc-300">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSpawnCustomCybrid} className="space-y-4">
              <div>
                <label className="block text-zinc-500 mb-1">CYBRID NAME (LEAVE BLANK FOR AUTO)</label>
                <input 
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Genesis-X"
                  className="w-full bg-[#050505] border border-zinc-800 rounded px-3 py-2 text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-500 mb-1">GENDER CODE</label>
                  <select
                    value={customGender}
                    onChange={(e) => setCustomGender(e.target.value as any)}
                    className="w-full bg-[#050505] border border-zinc-800 rounded px-3 py-2 text-zinc-100 focus:outline-none"
                  >
                    <option value="Male">Male (Binary-A)</option>
                    <option value="Female">Female (Binary-B)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-500 mb-1">PRIMARY ROLE</label>
                  <select
                    value={customRole}
                    onChange={(e) => setCustomRole(e.target.value as Role)}
                    className="w-full bg-[#050505] border border-zinc-800 rounded px-3 py-2 text-zinc-100 focus:outline-none"
                  >
                    <option value={Role.GATHERER}>{Role.GATHERER}</option>
                    <option value={Role.BUILDER}>{Role.BUILDER}</option>
                    <option value={Role.ARCHITECT}>{Role.ARCHITECT}</option>
                    <option value={Role.SCHOLAR}>{Role.SCHOLAR}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-500 mb-1">UNIQUE GENETIC SKILL</label>
                  <select
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value as Skill)}
                    className="w-full bg-[#050505] border border-zinc-800 rounded px-3 py-2 text-zinc-100 focus:outline-none"
                  >
                    <option value={Skill.FLORA_BOTANY}>{Skill.FLORA_BOTANY}</option>
                    <option value={Skill.TOOL_CRAFTING}>{Skill.TOOL_CRAFTING}</option>
                    <option value={Skill.WATER_FILTRATION}>{Skill.WATER_FILTRATION}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-500 mb-1">PERSONALITY WEAKNESS</label>
                  <select
                    value={customWeakness}
                    onChange={(e) => setCustomWeakness(e.target.value as Weakness)}
                    className="w-full bg-[#050505] border border-zinc-800 rounded px-3 py-2 text-zinc-100 focus:outline-none"
                  >
                    <option value={Weakness.FRAGILE}>{Weakness.FRAGILE}</option>
                    <option value={Weakness.SHORT_TEMPERED}>{Weakness.SHORT_TEMPERED}</option>
                    <option value={Weakness.RESOURCE_HEAVY}>{Weakness.RESOURCE_HEAVY}</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSpawningCustom}
                className="w-full py-2.5 bg-emerald-950 border border-emerald-800 hover:bg-emerald-900 text-emerald-400 font-bold tracking-widest uppercase transition-all rounded disabled:opacity-50"
              >
                {isSpawningCustom ? "Materializing..." : "⚡ Materialize into Grid"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* God Manual Modal */}
      {showHowToModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#09090b] border border-[#27272a] rounded-2xl w-full max-w-lg p-6 font-mono text-xs leading-relaxed overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-zinc-100 uppercase flex items-center gap-1.5">
                <Info className="w-4.5 h-4.5 text-emerald-400 animate-spin-slow" /> Celestial Creator's Code Manual
              </h3>
              <button onClick={() => setShowHowToModal(false)} className="text-zinc-500 hover:text-zinc-300">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="space-y-4 text-zinc-300">
              <p>
                Welcome to <b>Cybrids</b>, the autonomous digital-life desktop sandbox. Here, each entity is governed by standard grid coordinates and a server-side LLM backbone mimicking self-aware thought.
              </p>

              <div>
                <h4 className="text-emerald-400 font-bold mb-1">1. COGNITIVE MIND MECHANICS</h4>
                <p>
                  Every Cybrid records experiences into its <b>Memory Stream</b>. Periodically, they review memories and formulate high-level first-person <b>Reflections</b>. You can monitor their thoughts in real-time through the <b>Internal Monologue</b> window.
                </p>
              </div>

              <div>
                <h4 className="text-emerald-400 font-bold mb-1">2. REPOPULATION & THE GENETIC FILTER</h4>
                <p>
                  When two Cybrids of opposite genders meet on a tile in healthy conditions, they attempt to repopulate.
                  However, <b>natural selection is tied directly to utility (Karma).</b>
                  If an agent is destructive or hoards resources without contributing, their Karma score turns negative. The genomic pipeline <b>hard-blocks</b> reproduction for negative-karma organisms, leading their bloodline to permanently erase once their lifespan timer runs out.
                </p>
              </div>

              <div>
                <h4 className="text-emerald-400 font-bold mb-1">3. THE "CREATOR" LOOP (MIRACLE INTERVENTION)</h4>
                <p>
                  When Cybrids face extreme environmental pressures (such as wildfires, droughts, or starvation), they hit the limits of their digital physics.
                  They look upward and send desperate <b>Divine Prayers</b> to your host terminal. You can grant their wishes, replenishing stats, adding protective water barriers, or ignore them, causing their faith and devotion to decline.
                </p>
              </div>

              <div>
                <h4 className="text-emerald-400 font-bold mb-1">4. SHAREABLE SANDBOX CULTURE</h4>
                <p>
                  You can use the <b>EXPORT</b> button to save the entire genetic profiles, memory streams, and culture metrics of your specific sandbox. Use the <b>IMPORT</b> button to load another creator's society and witness how they react to your grid conditions!
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowHowToModal(false)}
              className="w-full mt-6 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 rounded transition-all border border-zinc-800 text-center font-bold"
            >
              Enter Sanctuary
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
