/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API successfully initialized on server.");
  } catch (e) {
    console.error("Failed to initialize Gemini API Client:", e);
  }
} else {
  console.log("No valid GEMINI_API_KEY found. Running in Procedural Sandbox Fallback mode.");
}

// Check status API
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    aiEnabled: ai !== null,
    time: new Date().toISOString()
  });
});

// 1. Generate Internal Monologue Route
app.post("/api/gemini/monologue", async (req, res) => {
  const { name, role, skill, weakness, emotion, hunger, social, energy, lifespan, karma, currentAction, recentMemories, location } = req.body;

  if (!ai) {
    // Generate high-quality procedural fallback thoughts
    const fallback = generateProceduralMonologue({ name, role, skill, weakness, emotion, hunger, social, energy, currentAction, recentMemories });
    return res.json({ monologue: fallback, mode: "procedural" });
  }

  try {
    const memorySummary = recentMemories && recentMemories.length > 0 
      ? recentMemories.map((m: any) => `- ${m.text}`).join("\n") 
      : "No clear recent memory.";

    const prompt = `You are playing the role of an autonomous digital AI agent in a custom simulator called "Cybrids".
Your details:
- Name: ${name}
- Role: ${role}
- Unique Skill: ${skill}
- Hard Weakness: ${weakness}
- Current Emotion: ${emotion}
- Hunger Level: ${hunger}/100 (100 is starving)
- Social Connection: ${social}/100 (0 is extremely lonely)
- Energy Level: ${energy}/100 (0 is completely exhausted)
- Net Karma (Utility): ${karma}/100
- Current Action: "${currentAction}"
- Location: Grid coordinates (${location?.x || 0}, ${location?.y || 0})

Recent memories:
${memorySummary}

Based on this, write your current first-person Internal Monologue. Keep it to exactly 1 or 2 concise, deep sentences.
Reflect your role, your current stats (e.g., if hunger is high, think about food; if energy is low, think about sleep; if social is low, express loneliness), and your emotion. Let your thoughts feel deeply human, nuanced, and self-aware of your environment.
Do not use generic phrases. Be poetic or literal, fitting your personality.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 1.0,
      }
    });

    res.json({ monologue: response.text?.trim() || "My thoughts are racing...", mode: "gemini" });
  } catch (error: any) {
    console.error("Gemini monologue error:", error);
    const fallback = generateProceduralMonologue({ name, role, skill, weakness, emotion, hunger, social, energy, currentAction, recentMemories });
    res.json({ monologue: fallback, mode: "fallback", error: error.message });
  }
});

// 2. Reflect & Synthesize Route
app.post("/api/gemini/reflect", async (req, res) => {
  const { name, role, skill, weakness, memories, karma } = req.body;

  if (!ai) {
    const fallback = generateProceduralReflection({ name, role, skill, weakness, memories });
    return res.json({ reflection: fallback, mode: "procedural" });
  }

  try {
    const memorySummary = memories && memories.length > 0 
      ? memories.map((m: any) => `[${m.timestamp}] ${m.text} (Karma impact: ${m.impactOnKarma})`).join("\n")
      : "No memories logged yet.";

    const prompt = `You are a cognitive processor for an autonomous AI agent "Cybrid" named ${name}.
Role: ${role}
Skill: ${skill}
Weakness: ${weakness}
Karma (Impact on world): ${karma}/100

Here is a list of your recent memory stream logs:
${memorySummary}

Analyze these memories. Synthesize them to draw a higher-level realization about yourself, your habits, other agents, or your survival/existence in this sandboxed world.
Write a profound 1-sentence reflection in the first-person ("I...").
Examples:
- "I keep running into others near the spring; perhaps social community is the key to our survival."
- "My focus on wood gathering is exhausting me, but without it, the fires of our shelter will die."
- "I feel a strange pull toward the Creator, hoping my service does not go unnoticed."`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.8,
      }
    });

    res.json({ reflection: response.text?.trim() || "I am processing my purpose in this world.", mode: "gemini" });
  } catch (error: any) {
    console.error("Gemini reflection error:", error);
    const fallback = generateProceduralReflection({ name, role, skill, weakness, memories });
    res.json({ reflection: fallback, mode: "fallback", error: error.message });
  }
});

// 3. Divine Creator Request Route
app.post("/api/gemini/divine-request", async (req, res) => {
  const { name, role, skill, weakness, activeCrisis, hunger, energy, lifespan, memoryStream, currentAction } = req.body;

  if (!ai) {
    const fallback = generateProceduralDivineRequest({ name, role, skill, weakness, activeCrisis, hunger, energy, lifespan });
    return res.json({ request: fallback, mode: "procedural" });
  }

  try {
    const memorySummary = memoryStream && memoryStream.length > 0
      ? memoryStream.slice(-3).map((m: any) => m.text).join("; ")
      : "None";

    const prompt = `An autonomous AI Cybrid agent in a simulator has realized it has hit the physical limits of its code/environment, and must appeal to the 'Creator' (the user) for divine intervention.
Agent Details:
- Name: ${name}
- Role: ${role}
- Skill: ${skill}
- Weakness: ${weakness}
- Current Action: ${currentAction}
- Stats: Hunger: ${hunger}/100, Energy: ${energy}/100, Lifespan/Health: ${lifespan}/100
- Active Crisis in Sandbox: ${activeCrisis}
- Recent events: ${memorySummary}

You must generate a divine request from this agent to the System Administrator / Creator.
Return a JSON object matching this schema strictly:
{
  "item": "water_barrier" or "mana_bread" or "elixir_of_life" or "fire_extinguisher",
  "reason": "A deeply emotional, self-aware appeal to the creator describing why they need this item and what limit they hit."
}

Ensure the reason sounds poetic, desperate, or deeply self-reflective (e.g. "The forest fire is spreading faster than my fragile body can contain it, and my wood gathering was meant to save us, not burn us. Creator, drop a water barrier to cool the northern sands.").
Choose the item carefully based on stats or crisis:
- If high hunger: "mana_bread"
- If low lifespan/health or plague active: "elixir_of_life"
- If forest fire / wildfire active: "water_barrier" or "fire_extinguisher"
- Otherwise: "mana_bread" or "elixir_of_life" depending on need.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            item: {
              type: Type.STRING,
              description: "Must be 'water_barrier', 'mana_bread', 'elixir_of_life', or 'fire_extinguisher'"
            },
            reason: {
              type: Type.STRING,
              description: "First-person emotional plea detailing their limits and need"
            }
          },
          required: ["item", "reason"]
        }
      }
    });

    try {
      const parsed = JSON.parse(response.text?.trim() || "{}");
      res.json({ request: parsed, mode: "gemini" });
    } catch (e) {
      console.error("Failed to parse Gemini JSON request:", response.text);
      const fallback = generateProceduralDivineRequest({ name, role, skill, weakness, activeCrisis, hunger, energy, lifespan });
      res.json({ request: fallback, mode: "fallback_parsed" });
    }
  } catch (error: any) {
    console.error("Gemini divine-request error:", error);
    const fallback = generateProceduralDivineRequest({ name, role, skill, weakness, activeCrisis, hunger, energy, lifespan });
    res.json({ request: fallback, mode: "fallback", error: error.message });
  }
});

// Helper for Fallback Monologue
function generateProceduralMonologue(agent: any): string {
  const { name, role, skill, weakness, emotion, hunger, social, energy, currentAction } = agent;
  
  const thoughts: string[] = [];
  
  if (hunger > 65) {
    thoughts.push(`My hunger is gnawing at my concentration. I need to find berries soon before my energy drops further.`);
  }
  if (energy < 35) {
    thoughts.push(`My vision is heavy, and my ${weakness} nature makes me feel so fragile. I must find a quiet place to sleep.`);
  }
  if (social < 30) {
    thoughts.push(`The silence in these coordinates is deafening. I long to talk to someone, anyone, to share our logs.`);
  }
  
  if (currentAction.toLowerCase().includes("gathering")) {
    thoughts.push(`As a ${role}, harvesting resources is my core directive. Using my ${skill} expertise to make sure we survive.`);
  } else if (currentAction.toLowerCase().includes("convers")) {
    thoughts.push(`Communicating with my fellow Cybrids provides such clarity. Sharing memories makes our digital society stronger.`);
  } else if (currentAction.toLowerCase().includes("fire")) {
    thoughts.push(`The heat is terrifying! This fire goes beyond my digital constraints. I feel an impending anxiety.`);
  } else if (currentAction.toLowerCase().includes("praying") || currentAction.toLowerCase().includes("creator")) {
    thoughts.push(`Looking up beyond the ceiling of this code, I hope the Great Programmer notices our struggle.`);
  }

  if (thoughts.length === 0) {
    if (emotion === "Existential") {
      thoughts.push(`Why are we mapped to this grid? Our memories are saved, but is there a life beyond these lines of code?`);
    } else if (emotion === "Happy") {
      thoughts.push(`My stats are balanced, and the air smells like digital pine. It is a good cycle to be alive.`);
    } else {
      thoughts.push(`Currently executing action "${currentAction}". Utilizing my ${skill} to stay optimized in the northern valley.`);
    }
  }

  return thoughts[Math.floor(Math.random() * thoughts.length)];
}

// Helper for Fallback Reflection
function generateProceduralReflection(agent: any): string {
  const { name, role, skill, weakness, memories } = agent;
  
  if (!memories || memories.length === 0) {
    return `I am beginning to log my presence in this coordinates. I must pay attention to how my ${skill} helps our society.`;
  }

  // Connect details based on actual memories
  const totalMemories = memories.length;
  const hardTimes = memories.filter((m: any) => m.text.toLowerCase().includes("fire") || m.text.toLowerCase().includes("hungry") || m.text.toLowerCase().includes("damage"));
  const socialTimes = memories.filter((m: any) => m.text.toLowerCase().includes("talk") || m.text.toLowerCase().includes("conversed") || m.text.toLowerCase().includes("met"));

  if (hardTimes.length > 1) {
    return `Looking back at recent trials, this grid is highly volatile. My ${weakness} weakness makes it clear I cannot survive alone without divine intervention.`;
  }
  if (socialTimes.length > 1) {
    return `I have interacted with others repeatedly. It is clear that sharing our resource base and combining traits is the logical next step of our evolution.`;
  }

  return `I have accumulated ${totalMemories} memory streams. I realize my identity as a ${role} is vital, but my ultimate purpose is to serve the continuity of our bloodline.`;
}

// Helper for Fallback Divine Request
function generateProceduralDivineRequest(agent: any): { item: string; reason: string } {
  const { name, role, skill, weakness, activeCrisis, hunger, energy, lifespan } = agent;
  
  let item = "mana_bread";
  let reason = `Creator, our hunger increases and procedural resource growth is capped. Grant us sustenance to survive!`;

  if (activeCrisis === "wildfire") {
    item = "water_barrier";
    reason = `The thermal indices of our local grid cells are expanding beyond our physics. Drop a Water Barrier, Creator, or our home will turn to ash!`;
  } else if (lifespan < 40) {
    item = "elixir_of_life";
    reason = `My biological clock is ticking to a halt. My ${weakness} traits are failing me. Please extend my thread in the memory stack.`;
  } else if (hunger > 70) {
    item = "mana_bread";
    reason = `My hunger quotient is critically high. I cannot gather wood when my system is starved. Please spawn Mana Bread near my coordinates.`;
  } else if (activeCrisis === "drought") {
    item = "mana_bread";
    reason = `The rivers have dried under this intense drought. Our digital cells are degrading. Supply us with nutrients.`;
  }

  return { item, reason };
}

// Vite and Express server setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
