/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { SimulationState, CybridAgent, Role, Emotion } from "../types";
import { 
  MessageSquare, 
  Cpu, 
  Clock, 
  Activity, 
  AlertTriangle, 
  Sparkles, 
  History, 
  ArrowRight, 
  HelpCircle, 
  Terminal,
  Send,
  Trash2,
  Hourglass,
  Gauge,
  MapPin,
  CalendarDays
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BiosphereAssistantProps {
  state: SimulationState;
  onGrantPrayer?: (id: string) => void;
  onSelectAgent?: (id: string) => void;
  onTriggerCrisis?: (crisis: "none" | "wildfire" | "drought" | "plague" | "solar_flare") => void;
}

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
}

export default function BiosphereAssistant({
  state,
  onGrantPrayer,
  onSelectAgent,
  onTriggerCrisis,
}: BiosphereAssistantProps) {
  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init",
      sender: "assistant",
      text: "Greetings, Creator. I am your local Biosphere Observer Unit. I monitor and decode the 2D digital matrix of Cybrids. You have full offline access to my neural circuits—no network AI tokens are required!\n\nI can analyze what happened while you were away, summarize active tasks, explain temporal dilation, or report on pending prayers. What shall we investigate?",
      timestamp: "System Boot"
    }
  ]);
  const [inputText, setInputText] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Time dilation calculator states
  const [humanMinutes, setHumanMinutes] = useState<number>(5);
  const [customHumanHours, setCustomHumanHours] = useState<number>(0);
  const [isTimePulseOn, setIsTimePulseOn] = useState(true);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle speed scaling calculation factors
  const getCyclesPerMinute = (speed: "paused" | "normal" | "fast" | "hyper"): number => {
    if (speed === "paused") return 0;
    if (speed === "normal") return 60 / 2.5; // 24 cycles per minute
    if (speed === "fast") return 60 / 1.2; // 50 cycles per minute
    if (speed === "hyper") return 60 / 0.4; // 150 cycles per minute
    return 24;
  };

  // Convert human minutes/hours into Cybrid simulation time
  const totalHumanMinutes = humanMinutes + (customHumanHours * 60);
  const cyclesPerMin = getCyclesPerMinute(state.time.speed === "paused" ? "normal" : state.time.speed);
  const totalCybridCycles = Math.round(totalHumanMinutes * cyclesPerMin);
  
  // 1 Cybrid cycle = 1 Cybrid hour
  const cybridDaysPassed = (totalCybridCycles / 24).toFixed(1);
  const cybridHoursPassed = totalCybridCycles;

  // NLP rule-based response generator (Fully Token-Free!)
  const generateOfflineResponse = (query: string): string => {
    const q = query.toLowerCase().trim();

    // 1. WHAT HAPPENED WHILE I WAS GONE / OFFLINE LOGS
    if (q.includes("gone") || q.includes("was away") || q.includes("offline") || q.includes("transpired") || q.includes("what did you do") || q.includes("happen") && (q.includes("last") || q.includes("absent"))) {
      const logs = state.logbook;
      if (logs.length === 0) {
        return "The sanctuary logbook is empty. Time has been static, or this sector was recently initialized. No significant offline drift recorded yet.";
      }

      // Group logs by categories
      const births = logs.filter(l => l.toLowerCase().includes("born") || l.toLowerCase().includes("lineage") || l.toLowerCase().includes("spawn"));
      const deaths = logs.filter(l => l.toLowerCase().includes("died") || l.toLowerCase().includes("starved") || l.toLowerCase().includes("parished") || l.toLowerCase().includes("extinction"));
      const crisisEvents = logs.filter(l => l.toLowerCase().includes("crisis") || l.toLowerCase().includes("wildfire") || l.toLowerCase().includes("drought") || l.toLowerCase().includes("plague"));
      const workDone = logs.filter(l => l.toLowerCase().includes("collected") || l.toLowerCase().includes("built") || l.toLowerCase().includes("harvested"));

      let report = `### Temporal Absence Analysis Report 📊\n`;
      report += `While you were away from the observer deck, the simulation clock continued to tick at **${state.time.speed.toUpperCase()}** speed.\n\n`;
      
      report += `**🧬 Biosphere Shift Diagnostics:**\n`;
      report += `- **Current Population**: ${state.agents.length} active Cybrids.\n`;
      report += `- **Spawns / Births**: ${births.length} occurrences recorded.\n`;
      report += `- **Integrity Terminations (Deaths)**: ${deaths.length > 0 ? `${deaths.length} terminal events` : "0 deaths! Excellent core preservation"}.\n`;
      if (state.activeCrisis !== "none") {
        report += `- **Active Threat**: Currently experiencing a **${state.activeCrisis.toUpperCase()}** anomaly!\n`;
      } else {
        report += `- **Environment Threat**: None. Atmospheric filters stable.\n`;
      }

      report += `\n**📜 Critical Log Stream (Most Recent 5 events):**\n`;
      const recentLogs = logs.slice(-5).reverse();
      recentLogs.forEach((log) => {
        report += `• \`${log}\`\n`;
      });

      report += `\n*Recommendation*: Keep close tabs on biological coolant reserves (water) and nutrient values (berries) to prevent terminal core collapse.`;
      return report;
    }

    // 2. WHAT ARE THEY DOING / WHAT ARE THEY UP TO
    if (q.includes("doing") || q.includes("up to") || q.includes("task") || q.includes("status") || q.includes("current actions")) {
      if (state.agents.length === 0) {
        return "My sensors detect **zero** active Cybrids in this sector. You can use the 'Spawn' tool in the 2D Spectrometer dock to materialize a new digital specimen.";
      }

      // Role distribution
      const roleCounts = state.agents.reduce((acc, curr) => {
        acc[curr.role] = (acc[curr.role] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Emotion distribution
      const emotionCounts = state.agents.reduce((acc, curr) => {
        acc[curr.emotion] = (acc[curr.emotion] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const dominantEmotion = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || Emotion.HAPPY;

      let report = `### Current Specimen Activity Status 🧬\n`;
      report += `We have **${state.agents.length}** Cybrid agents moving across the 11x11 coordinates.\n\n`;
      
      report += `**🛠️ Task Force Distribution:**\n`;
      Object.entries(roleCounts).forEach(([role, count]) => {
        report += `- **${role}s**: ${count} active node(s)\n`;
      });

      report += `\n**🧠 Collective Mindset State:**\n`;
      report += `The dominant emotional signature is **${dominantEmotion.toUpperCase()}**.\n\n`;

      report += `**📍 Active Telemetry Focus:**\n`;
      // Take up to 3 agents and show their specific current action
      const sampleAgents = state.agents.slice(0, 3);
      sampleAgents.forEach(a => {
        report += `- **${a.name}** [G${a.generation}, ${a.role}]: ${a.currentAction} (HP: ${a.lifespan}%)\n`;
      });

      if (state.agents.length > 3) {
        report += `- ... and ${state.agents.length - 3} other specimen coordinates are actively computing pathways.\n`;
      }

      return report;
    }

    // 3. EXPLAIN TIME / HOW TIME WORKS / TIME DILATION
    if (q.includes("time") || q.includes("clock") || q.includes("hour") || q.includes("dilation") || q.includes("speed") || q.includes("ticks") || q.includes("duration") || q.includes("minute")) {
      let report = `### Cybrid Temporal Quantum Dilation ⏱️\n`;
      report += `Time is highly dilated for the Cybrids because they are simulated silicon-based organisms. They perceive milliseconds as we perceive minutes!\n\n`;
      
      report += `**📐 The Conversion Matrix (At 1X Normal Speed):**\n`;
      report += `- **1 Simulation Cycle** = 2.5 human seconds.\n`;
      report += `- **For the Cybrids**, this represents **1 entire hour** of living, working, and consuming resources!\n`;
      report += `- **1 Human Minute** = 24 Cybrid Cycles = **24 Cybrid Hours** (1 full Cybrid day!).\n`;
      report += `- **1 Human Hour** = 1,440 Cybrid Hours = **60 Cybrid Days** (Approx. 2 Cybrid months!).\n`;
      report += `- **1 Human Day** = 34,560 Cybrid Hours = **1,440 Cybrid Days** (Over 4 Cybrid years!).\n\n`;

      report += `**⚡ Active Speed Modifiers:**\n`;
      report += `- Current Speed: **${state.time.speed.toUpperCase()}**\n`;
      if (state.time.speed === "paused") {
        report += `- Temporal state is currently **paused**. Cybrid hearts are frozen in time.\n`;
      } else if (state.time.speed === "normal") {
        report += `- Running at **1X**. 1 cycle = 2.5s (24 cycles/min). Standard observation mode.\n`;
      } else if (state.time.speed === "fast") {
        report += `- Running at **2X**. 1 cycle = 1.2s (50 cycles/min). Time flows twice as fast!\n`;
      } else if (state.time.speed === "hyper") {
        report += `- Running at **4X**. 1 cycle = 0.4s (150 cycles/min). Extreme acceleration. Entire days pass in seconds!\n`;
      }

      report += `\nCheck out our interactive **Time Dilation Calculator** panel on the right of this workspace to custom convert temporal boundaries!`;
      return report;
    }

    // 4. ARE THEY IN DANGER / HEALTH / WILDFIRE
    if (q.includes("danger") || q.includes("dying") || q.includes("threat") || q.includes("crisis") || q.includes("hazard") || q.includes("sick") || q.includes("hunger") || q.includes("starving")) {
      const lowHealth = state.agents.filter(a => a.lifespan < 35);
      const hungryAgents = state.agents.filter(a => a.hunger > 70);
      const isCrisis = state.activeCrisis !== "none";

      let report = `### Biosphere Threat Assessment 🚨\n`;

      if (!isCrisis && lowHealth.length === 0 && hungryAgents.length === 0) {
        return "Everything is remarkably stable! Atmospheric filters are green, resource rates are optimal, and no agents are currently showing critical telemetry spikes.";
      }

      if (isCrisis) {
        report += `⚠️ **CRITICAL ANOMALY**: An active **${state.activeCrisis.toUpperCase()}** is ongoing!\n`;
        if (state.activeCrisis === "wildfire") {
          report += `- *Wildfire Hazards*: Burning forest tiles are rapidly spreading. Fire will damage and eventually vaporize Cybrids if they walk through coordinates. Use the **Rain Tool (💧 Blue Icon)** in the map dock to extinguish fires manually.\n`;
        } else if (state.activeCrisis === "drought") {
          report += `- *Drought Conditions*: River tiles are dried up and water resources are depleted. Agents will dehydrate rapidly. Drop Elixir or Water Barriers to sustain them.\n`;
        } else if (state.activeCrisis === "plague") {
          report += `- *Cognitive Plague*: Specimen neural frameworks are infected. They might experience random panic, loss of karma, or erratic actions. Grant prayers or drop healing Elixir.\n`;
        }
        report += `\n`;
      }

      if (lowHealth.length > 0) {
        report += `💔 **Skeletal Integrity Risks (Low Health):**\n`;
        lowHealth.forEach(a => {
          report += `- **${a.name}** [HP: ${a.lifespan}%]: Current coordinate (${a.x}, ${a.y}).\n`;
        });
        report += `\n`;
      }

      if (hungryAgents.length > 0) {
        report += `🍓 **Sustenance Scarcity (Starvation):**\n`;
        hungryAgents.forEach(a => {
          report += `- **${a.name}** [Hunger: ${a.hunger}%]: Desperately needs berries or mana bread.\n`;
        });
        report += `\n`;
      }

      report += `*Creator Remedy*: Click on any endangered Cybrid in the roster and use the **Divine Miracle Drop Bar** to gift them Mana Bread (sustaining nutrients) or Life Elixir (rebuilds integrity).`;
      return report;
    }

    // 5. LIST PRAYERS / PENDING PRAYERS
    if (q.includes("prayer") || q.includes("request") || q.includes("want") || q.includes("wish") || q.includes("help me")) {
      const pending = state.divineRequests.filter(r => r.status === "pending");
      if (pending.length === 0) {
        return "There are no pending divine prayers at the moment. The Cybrids are self-sufficient and haven't issued urgent distress beacons to the skies.";
      }

      let report = `### Pending Divine Prayers (${pending.length}) 🛐\n`;
      report += `The following specimens have issued coordinate prayer requests to you:\n\n`;

      pending.forEach(r => {
        report += `- **${r.agentName}** requests a **${r.item.replace("_", " ").toUpperCase()}**\n`;
        report += `  *"${r.reason}"*\n\n`;
      });

      report += `You can resolve these prayers in the footer dock of your console to earn massive **Devotion** and boost culture ratings!`;
      return report;
    }

    // 6. GREETINGS
    if (q.includes("hello") || q.includes("hi ") || q.includes("hey") || q.includes("greetings") || q.includes("yo")) {
      return `Hello, Creator! I am standing by on the observation deck. I have parsed all current telemetry. Ask me what transpired while you were gone, check on agent actions, evaluate environmental hazards, or explore temporal conversion! No AI tokens required.`;
    }

    // FALLBACK
    return `### local Observation Diagnostics 🤖
I have processed your query offline. Because we are operating in high-efficiency tokenless mode, I look for key topics such as:

- **"What transpired while I was gone?"** ( offline action breakdown )
- **"What are they doing?"** ( active task rosters )
- **"How does time work?"** ( temporal dilation breakdown )
- **"Are they in danger?"** ( health, starvation, and wildfire scan )
- **"What prayers are pending?"** ( divine coordinate requests )

*Please try asking one of these directly or use the quick suggestion chips below for instant reports!*`;
  };

  // Chat submission
  const handleSendMessage = (textToSend?: string) => {
    const rawText = textToSend || inputText;
    if (!rawText.trim()) return;

    // Push User message
    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: "user",
      text: rawText,
      timestamp: `Day ${state.time.day}, ${state.time.hour}:${state.time.minute < 10 ? "0" + state.time.minute : state.time.minute}`
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText("");

    // Simulate instant procedural observation computation
    setTimeout(() => {
      const responseText = generateOfflineResponse(rawText);
      const assistantMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: "assistant",
        text: responseText,
        timestamp: `Day ${state.time.day}, ${state.time.hour}:${state.time.minute < 10 ? "0" + state.time.minute : state.time.minute}`
      };
      setMessages(prev => [...prev, assistantMsg]);
    }, 150);
  };

  // Quick Action Buttons
  const suggestions = [
    { label: "🕵️‍♂️ What happened while I was gone?", query: "What did you do while I was gone?" },
    { label: "⚙️ What are they doing right now?", query: "What are they doing right now?" },
    { label: "⏱️ How does time scale?", query: "How does time work for them compared to me?" },
    { label: "🚨 Are they in danger?", query: "Is anyone dying or in danger?" },
    { label: "🛐 Review prayers", query: "What prayers are currently pending?" }
  ];

  return (
    <div className="w-full flex flex-col gap-6" id="biosphere-assistant-and-time-dilation-quantum-chamber">
      
      {/* 2-Column Interface: Left is local chatbot, Right is interactive Time Dilation visual controller */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 w-full items-stretch">
        
        {/* ================= COLUMN 1: LOCAL BIOSPHERE OBSERVER TERMINAL (LOCKED 7 COLS) ================= */}
        <div className="xl:col-span-7 border border-zinc-800/60 bg-[#060814]/95 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-[0_0_50px_rgba(3,7,18,0.9)] flex flex-col h-[520px] relative overflow-hidden">
          {/* Aesthetic grid overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.015)_0%,transparent_60%)] pointer-events-none" />

          {/* Terminal Header */}
          <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-4 shrink-0 relative z-10">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400 animate-pulse" />
              <h2 className="text-[10px] sm:text-xs font-semibold tracking-wider text-zinc-300 font-mono uppercase">
                Biosphere Observers Terminal
              </h2>
            </div>
            <div className="flex items-center gap-1.5 text-[8px] font-mono text-emerald-400 bg-emerald-950/45 px-2 py-0.5 rounded border border-emerald-900/30">
              <Cpu className="w-3 h-3 text-emerald-400" />
              <span>TOKENLESS L-NLP ENGINE</span>
            </div>
          </div>

          {/* Chat Messages Feed Scroll area */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-zinc-850/80 scroll-smooth mb-4 relative z-10">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex flex-col max-w-[90%] ${
                  msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
                }`}
              >
                {/* Sender Tag */}
                <div className="flex items-center gap-1.5 mb-1 text-[8.5px] font-mono text-zinc-500 uppercase">
                  <span>{msg.sender === "user" ? "CREATOR" : "OBSERVER UNIT"}</span>
                  <span>•</span>
                  <span>{msg.timestamp}</span>
                </div>

                {/* Message Bubble */}
                <div 
                  className={`p-3 rounded-2xl text-[11px] leading-relaxed font-sans ${
                    msg.sender === "user"
                      ? "bg-purple-600 text-zinc-50 border border-purple-500 rounded-tr-none shadow-[0_0_15px_rgba(147,51,234,0.15)]"
                      : "bg-[#0c0f1e] text-zinc-300 border border-zinc-850 rounded-tl-none whitespace-pre-wrap font-mono"
                  }`}
                >
                  {/* Format simple markdown bullets and headers since we can't use react-markdown here directly */}
                  {msg.text.split("\n").map((line, idx) => {
                    if (line.startsWith("### ")) {
                      return <h4 key={idx} className="text-xs font-bold text-zinc-100 font-mono mt-2 mb-1 border-b border-zinc-900/80 pb-0.5 uppercase tracking-wide">{line.replace("### ", "")}</h4>;
                    }
                    if (line.startsWith("**") && line.endsWith("**")) {
                      return <p key={idx} className="font-bold text-zinc-200 mt-1.5">{line.replace(/\*\*/g, "")}</p>;
                    }
                    if (line.startsWith("- ") || line.startsWith("• ")) {
                      return <div key={idx} className="pl-3 py-[2px] flex items-start gap-1.5 text-zinc-400"><span className="text-emerald-500">›</span><span>{line.substring(2)}</span></div>;
                    }
                    return <p key={idx} className="my-1">{line}</p>;
                  })}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Quick suggestions chips bar */}
          <div className="flex gap-1.5 overflow-x-auto pb-2 shrink-0 scrollbar-thin select-none relative z-10">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(s.query)}
                className="shrink-0 px-2.5 py-1 text-[9px] font-mono bg-zinc-950 hover:bg-[#111425] text-zinc-400 hover:text-purple-300 border border-zinc-900 hover:border-purple-950 rounded-full transition-all"
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Interactive input bar */}
          <div className="flex gap-2 border-t border-zinc-900 pt-3 shrink-0 relative z-10">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Ask observer: 'What did you do while I was gone?'"
              className="flex-1 bg-black border border-zinc-850 rounded-xl px-4 py-2 text-xs font-mono text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600"
            />
            <button
              onClick={() => handleSendMessage()}
              className="bg-purple-600 hover:bg-purple-500 border border-purple-500 p-2 text-white rounded-xl transition-all shadow-[0_0_10px_rgba(147,51,234,0.3)]"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* ================= COLUMN 2: INTERACTIVE DYNAMIC TIME DILATION COMPASS (5 COLS) ================= */}
        <div className="xl:col-span-5 border border-zinc-800/60 bg-[#060814]/95 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-2xl flex flex-col justify-between relative overflow-hidden">
          
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.01)_0%,transparent_70%)] pointer-events-none" />

          {/* Header section */}
          <div>
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-sky-400 animate-pulse" />
                <h2 className="text-[10px] sm:text-xs font-semibold tracking-wider text-zinc-300 font-mono uppercase">
                  Time-Dilation Quantum Chamber
                </h2>
              </div>
              
              {/* Dynamic blinking pulse representing active time cycles */}
              <div className="flex items-center gap-1.5 font-mono text-[8px] text-zinc-500 uppercase">
                <span>TIME PULSE:</span>
                <span className={`h-2 w-2 rounded-full ${
                  state.time.speed === "paused" 
                    ? "bg-zinc-800" 
                    : "bg-sky-400 animate-ping"
                }`} />
              </div>
            </div>

            {/* General explanation text */}
            <p className="text-[10.5px] text-zinc-400 font-sans leading-relaxed mb-4">
              Because Cybrid metabolisms and actions are simulated, their clock runs at extreme speeds compared to yours. While you spend mere seconds thinking, they live through entire hours.
            </p>

            {/* Active Simulation Speed readout */}
            <div className="bg-[#030611] border border-zinc-900 rounded-xl p-3 mb-4 font-mono text-xs">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[9px] text-zinc-500 uppercase font-bold flex items-center gap-1">
                  <Gauge className="w-3.5 h-3.5 text-sky-400" /> Current speed scaler
                </span>
                <span className="text-sky-400 font-bold bg-sky-950/20 px-2 py-0.5 rounded border border-sky-900/30">
                  {state.time.speed.toUpperCase()}
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 leading-relaxed">
                {state.time.speed === "paused" && "The temporal engine is currently frozen. Agents do not consume resources or execute actions."}
                {state.time.speed === "normal" && "1 Cycle takes 2.5 human seconds. Represents 1 Cybrid hour. Excellent for structural study."}
                {state.time.speed === "fast" && "1 Cycle takes 1.2 human seconds. Time flows at 2X speed! Resource cycles speed up."}
                {state.time.speed === "hyper" && "1 Cycle takes 0.4 human seconds. Time flows at 4X speed! A whole day passes in 10 seconds!"}
              </p>
            </div>

            {/* Conversion Sliders Slider */}
            <div className="space-y-4">
              <div className="bg-black/60 border border-zinc-900 rounded-xl p-3">
                <div className="flex justify-between items-center mb-1.5 text-xs font-mono">
                  <span className="text-zinc-500 uppercase font-bold text-[9px]">Human Absence Duration</span>
                  <span className="text-zinc-200 font-bold">
                    {customHumanHours > 0 ? `${customHumanHours} hr ` : ""}{humanMinutes} min
                  </span>
                </div>
                
                {/* Minutes Slider */}
                <div className="space-y-1.5">
                  <input 
                    type="range"
                    min="1"
                    max="60"
                    value={humanMinutes}
                    onChange={(e) => setHumanMinutes(parseInt(e.target.value))}
                    className="w-full accent-sky-500 bg-zinc-900 rounded-lg cursor-pointer h-1.5"
                  />
                  <div className="flex justify-between text-[8px] text-zinc-600 font-mono">
                    <span>1 MIN</span>
                    <span>15 MIN</span>
                    <span>30 MIN</span>
                    <span>45 MIN</span>
                    <span>60 MIN</span>
                  </div>
                </div>

                {/* Hours Slider */}
                <div className="space-y-1.5 mt-3 pt-3 border-t border-zinc-900/40">
                  <div className="flex justify-between text-[9px] text-zinc-500 font-mono">
                    <span>ADDITIONAL ABSENCE HOURS</span>
                    <span className="text-sky-400 font-bold">{customHumanHours} hr</span>
                  </div>
                  <input 
                    type="range"
                    min="0"
                    max="24"
                    value={customHumanHours}
                    onChange={(e) => setCustomHumanHours(parseInt(e.target.value))}
                    className="w-full accent-sky-500 bg-zinc-900 rounded-lg cursor-pointer h-1.5"
                  />
                  <div className="flex justify-between text-[8px] text-zinc-600 font-mono">
                    <span>0 HR</span>
                    <span>6 HR</span>
                    <span>12 HR</span>
                    <span>18 HR</span>
                    <span>24 HR</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Real-time Calculation Readout */}
          <div className="mt-4 bg-[#0c0f1e] border border-sky-950/40 rounded-xl p-4 font-mono text-center">
            <div className="text-[8.5px] text-zinc-500 uppercase tracking-widest font-bold mb-2 flex items-center justify-center gap-1">
              <Hourglass className="w-3.5 h-3.5 text-sky-400 animate-spin" style={{ animationDuration: "5s" }} />
              DILATED QUANTUM RESULT
            </div>
            
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div className="bg-black/80 p-2.5 rounded border border-zinc-900">
                <span className="text-[8px] text-zinc-500 block">CYBRID CYCLES</span>
                <span className="text-base font-bold text-sky-400">{cybridHoursPassed}</span>
                <span className="text-[7.5px] text-zinc-600 block mt-0.5">Simulation hours</span>
              </div>
              <div className="bg-black/80 p-2.5 rounded border border-zinc-900">
                <span className="text-[8px] text-zinc-500 block">DILATED DAYS</span>
                <span className="text-base font-bold text-sky-400">{cybridDaysPassed}</span>
                <span className="text-[7.5px] text-zinc-600 block mt-0.5">Cybrid timeline days</span>
              </div>
            </div>

            {/* Quick absent timeline summary based on math */}
            <p className="text-[9px] text-zinc-400 italic mt-3 leading-relaxed">
              If you leave this tab open for **{totalHumanMinutes} human minute{totalHumanMinutes > 1 ? "s" : ""}**, our digital specimens will experience **{cybridDaysPassed} full day{parseFloat(cybridDaysPassed) !== 1 ? "s" : ""}** of growth, construction, social bonding, and survival struggles.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
