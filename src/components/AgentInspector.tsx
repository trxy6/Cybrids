/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CybridAgent, Memory, Role, Skill, Weakness, Emotion } from "../types";
import { 
  Heart, Compass, Brain, Eye, Sparkles, MessageSquare, 
  Trash2, Award, Zap, AlertCircle, RefreshCw, Layers 
} from "lucide-react";
import { motion } from "motion/react";

interface AgentInspectorProps {
  agent: CybridAgent | null;
  onClose: () => void;
  onRefreshMonologue: (id: string) => Promise<void>;
  onForceReflection: (id: string) => Promise<void>;
  isGeneratingMonologue: boolean;
  isGeneratingReflection: boolean;
  cognitiveEngineMode?: "ai" | "procedural";
  allAgents?: CybridAgent[];
  onSelectAgent?: (id: string) => void;
}

export default function AgentInspector({
  agent,
  onClose,
  onRefreshMonologue,
  onForceReflection,
  isGeneratingMonologue,
  isGeneratingReflection,
  cognitiveEngineMode = "procedural",
  allAgents = [],
  onSelectAgent,
}: AgentInspectorProps) {
  if (!agent) {
    return (
      <div className="border border-zinc-800/50 bg-zinc-950/40 rounded-2xl p-6 backdrop-blur-md shadow-2xl flex flex-col h-full min-h-[480px]">
        <div className="flex flex-col items-center justify-center text-center py-6 border-b border-zinc-900 mb-5">
          <Eye className="w-10 h-10 text-zinc-600 mb-3 animate-pulse" />
          <h3 className="text-zinc-300 font-semibold font-mono text-sm mb-1 uppercase tracking-wider">
            No Cybrid Selected
          </h3>
          <p className="text-zinc-500 text-[11px] max-w-xs">
            Tap on any digital agent in the aquarium, or choose a node from the registry below to inspect its cognitive stream.
          </p>
        </div>

        {/* List of all live Cybrids */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 scrollbar-thin">
          <span className="text-[10px] uppercase font-mono text-zinc-500 tracking-wider block font-bold mb-1">
            Active Cybrid Registry ({allAgents.length})
          </span>
          {allAgents.length === 0 ? (
            <p className="text-zinc-600 text-xs italic">The sanctuary is currently uninhabited...</p>
          ) : (
            allAgents.map((a) => (
              <div
                key={a.id}
                onClick={() => onSelectAgent?.(a.id)}
                className="bg-zinc-900/50 border border-zinc-800 hover:border-emerald-500/40 hover:bg-zinc-900/80 p-3 rounded-xl transition-all duration-300 cursor-pointer flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-mono font-bold text-xs text-zinc-200 group-hover:bg-emerald-950 group-hover:border-emerald-800 group-hover:text-emerald-400 transition-all shrink-0">
                    {a.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono font-bold text-zinc-300 truncate">{a.name}</span>
                      <span className="text-[8px] bg-zinc-800 text-zinc-400 px-1 py-[1px] rounded">G{a.generation}</span>
                    </div>
                    <span className="text-[10px] text-zinc-500 font-mono block truncate">{a.role} • {a.emotion}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex flex-col items-end">
                    <span className="text-[9px] font-mono text-zinc-500">HP: {a.lifespan}%</span>
                    <div className="w-12 h-1 bg-zinc-800 rounded-full overflow-hidden mt-0.5">
                      <div 
                        className={`h-full ${a.lifespan > 50 ? 'bg-emerald-500' : a.lifespan > 25 ? 'bg-amber-500' : 'bg-red-500'}`}
                        style={{ width: `${a.lifespan}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // Get color for stats
  const getStatColor = (value: number, type: "hunger" | "energy" | "social" | "lifespan" | "karma") => {
    if (type === "hunger") {
      // For hunger, higher is worse (starving)
      if (value > 75) return "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]";
      if (value > 45) return "bg-amber-400";
      return "bg-emerald-400";
    }
    if (type === "karma") {
      if (value > 20) return "bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.4)]";
      if (value < -20) return "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.4)]";
      return "bg-zinc-400";
    }
    // For others, higher is better
    if (value < 25) return "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]";
    if (value < 55) return "bg-amber-400";
    return "bg-emerald-400";
  };

  return (
    <div className="border border-zinc-800/50 bg-zinc-950/40 rounded-2xl p-6 backdrop-blur-md shadow-2xl overflow-y-auto max-h-[640px] scrollbar-thin scrollbar-thumb-zinc-800">
      {/* Header Info */}
      <div className="flex items-start justify-between border-b border-zinc-800/50 pb-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-zinc-100 font-mono tracking-tight">{agent.name}</span>
            <span className="text-xs bg-emerald-950 border border-emerald-800 text-emerald-400 px-2 py-0.5 rounded-full font-mono font-bold">
              Gen {agent.generation}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1 text-xs font-mono text-zinc-400">
            <span className="text-zinc-500">{agent.gender}</span>
            <span>•</span>
            <span className="text-zinc-300 font-semibold">{agent.role}</span>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="text-xs text-zinc-500 hover:text-zinc-300 font-mono px-2 py-1 rounded bg-zinc-900 border border-zinc-800"
        >
          Close
        </button>
      </div>

      {/* Dynamic Action & Emotion */}
      <div className="grid grid-cols-2 gap-3 mb-5 font-mono text-xs">
        <div className="bg-zinc-950/60 border border-zinc-900 rounded-xl p-3">
          <span className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">Emotion State</span>
          <span className="text-zinc-200 font-semibold flex items-center gap-1.5">
            <span className="animate-pulse">✨</span> {agent.emotion.toUpperCase()}
          </span>
        </div>
        <div className="bg-zinc-950/60 border border-zinc-900 rounded-xl p-3">
          <span className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">Current Action</span>
          <span className="text-emerald-400 font-semibold truncate block" title={agent.currentAction}>
            {agent.currentAction}
          </span>
        </div>
      </div>

      {/* Dynamic Stat Bars */}
      <div className="space-y-3.5 mb-6 border-b border-zinc-800/50 pb-5">
        <h4 className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono font-bold">
          Biological & Cognitive Telemetry
        </h4>

        {/* Lifespan/Health */}
        <div className="space-y-1 font-mono text-xs">
          <div className="flex justify-between text-zinc-400">
            <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-red-400" /> Lifespan / Thread</span>
            <span className="text-zinc-200">{agent.lifespan}/100</span>
          </div>
          <div className="h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/40">
            <div 
              className={`h-full transition-all duration-500 ${getStatColor(agent.lifespan, "lifespan")}`} 
              style={{ width: `${agent.lifespan}%` }} 
            />
          </div>
        </div>

        {/* Hunger */}
        <div className="space-y-1 font-mono text-xs">
          <div className="flex justify-between text-zinc-400">
            <span className="flex items-center gap-1">🍓 Hunger Quotient</span>
            <span className="text-zinc-200">{agent.hunger}/100</span>
          </div>
          <div className="h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/40">
            <div 
              className={`h-full transition-all duration-500 ${getStatColor(agent.hunger, "hunger")}`} 
              style={{ width: `${agent.hunger}%` }} 
            />
          </div>
        </div>

        {/* Social */}
        <div className="space-y-1 font-mono text-xs">
          <div className="flex justify-between text-zinc-400">
            <span className="flex items-center gap-1">💬 Social Connection</span>
            <span className="text-zinc-200">{agent.social}/100</span>
          </div>
          <div className="h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/40">
            <div 
              className={`h-full transition-all duration-500 ${getStatColor(agent.social, "social")}`} 
              style={{ width: `${agent.social}%` }} 
            />
          </div>
        </div>

        {/* Energy */}
        <div className="space-y-1 font-mono text-xs">
          <div className="flex justify-between text-zinc-400">
            <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-yellow-400" /> Energy Reserves</span>
            <span className="text-zinc-200">{agent.energy}/100</span>
          </div>
          <div className="h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/40">
            <div 
              className={`h-full transition-all duration-500 ${getStatColor(agent.energy, "energy")}`} 
              style={{ width: `${agent.energy}%` }} 
            />
          </div>
        </div>

        {/* Karma / Utility Score */}
        <div className="space-y-1 font-mono text-xs">
          <div className="flex justify-between text-zinc-400">
            <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5 text-sky-400" /> Karma Score (Bloodline Filter)</span>
            <span className={`font-semibold ${agent.karma > 0 ? "text-sky-400" : agent.karma < 0 ? "text-rose-400" : "text-zinc-400"}`}>
              {agent.karma > 0 ? `+${agent.karma}` : agent.karma}
            </span>
          </div>
          <div className="relative h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/40">
            {/* Center marker */}
            <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-zinc-700 z-10" />
            <div 
              className={`h-full absolute left-1/2 transition-all duration-500 ${getStatColor(agent.karma, "karma")}`} 
              style={{ 
                width: `${Math.abs(agent.karma) / 2}%`,
                transform: agent.karma < 0 ? "translateX(-100%)" : "translateX(0)"
              }} 
            />
          </div>
          {agent.karma < 0 && (
            <span className="text-[10px] text-rose-400 flex items-center gap-1 mt-1">
              <AlertCircle className="w-3 h-3" /> Net negative utility. Bloodline pass-on is strictly blocked!
            </span>
          )}
        </div>
      </div>

      {/* Genetic Traits */}
      <div className="mb-6 bg-zinc-950/70 border border-zinc-900 rounded-2xl p-4">
        <h4 className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono font-bold mb-3 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-emerald-400" /> Genomic Profile
        </h4>
        <div className="grid grid-cols-2 gap-3 font-mono text-xs">
          <div>
            <span className="text-zinc-500 block text-[9px] uppercase">Unique Skill</span>
            <span className="text-emerald-300 font-semibold">{agent.skill}</span>
          </div>
          <div>
            <span className="text-zinc-500 block text-[9px] uppercase">personality Weakness</span>
            <span className="text-rose-400 font-semibold">{agent.weakness}</span>
          </div>
          {agent.parents && (agent.parents.father || agent.parents.mother) && (
            <div className="col-span-2 border-t border-zinc-900 pt-2.5 mt-1.5">
              <span className="text-zinc-500 block text-[9px] uppercase mb-1">Genetic Lineage</span>
              <div className="flex gap-4 text-zinc-400 text-[11px]">
                {agent.parents.father && <span>Father: <b className="text-zinc-300 font-medium">{agent.parents.father}</b></span>}
                {agent.parents.mother && <span>Mother: <b className="text-zinc-300 font-medium">{agent.parents.mother}</b></span>}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Internal Monologue - Peeking in the head */}
      <div className="mb-6 border-b border-zinc-800/50 pb-5">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono font-bold flex items-center gap-1.5">
            <Brain className="w-3.5 h-3.5 text-purple-400" /> Peeking Into Mind
          </h4>
          <button
            onClick={() => onRefreshMonologue(agent.id)}
            disabled={isGeneratingMonologue}
            className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-purple-300 hover:bg-purple-950/20 border border-zinc-800 px-2 py-1 rounded-md font-mono transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isGeneratingMonologue ? "animate-spin text-purple-400" : ""}`} />
            Synthesize Cog Thought
          </button>
        </div>

        <div className="bg-purple-950/10 border border-purple-900/20 rounded-xl p-4 relative shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)]">
          <div className={`absolute top-2 right-3 text-[8px] border px-1.5 py-0.5 rounded font-mono uppercase tracking-widest scale-90 ${
            cognitiveEngineMode === "procedural"
              ? "bg-emerald-950/50 border-emerald-900/30 text-emerald-400"
              : "bg-purple-950/50 border-purple-900/30 text-purple-300"
          }`}>
            {cognitiveEngineMode === "procedural" ? "Procedural Engine" : "LLM Backbone (Gemini)"}
          </div>
          <p className="text-zinc-300 text-xs italic leading-relaxed pt-2">
            "{agent.internalMonologue || "Processing environmental vectors..."}"
          </p>
        </div>
      </div>

      {/* Reflection & Synthesized Belief */}
      <div className="mb-6 border-b border-zinc-800/50 pb-5">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono font-bold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" /> High-Level Reflected Belief
          </h4>
          <button
            onClick={() => onForceReflection(agent.id)}
            disabled={isGeneratingReflection}
            className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-sky-300 hover:bg-sky-950/20 border border-zinc-800 px-2 py-1 rounded-md font-mono transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isGeneratingReflection ? "animate-spin text-sky-400" : ""}`} />
            Review Memories
          </button>
        </div>

        <div className="bg-sky-950/10 border border-sky-900/20 rounded-xl p-4 relative shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)]">
          <div className={`absolute top-2 right-3 text-[8px] border px-1.5 py-0.5 rounded font-mono uppercase tracking-widest scale-90 ${
            cognitiveEngineMode === "procedural"
              ? "bg-emerald-950/50 border-emerald-900/30 text-emerald-400"
              : "bg-sky-950/50 border-sky-900/30 text-sky-300"
          }`}>
            {cognitiveEngineMode === "procedural" ? "Procedural Reflection" : "Reflection Stream (Gemini)"}
          </div>
          <p className="text-zinc-300 text-xs leading-relaxed pt-2">
            {agent.reflection || "Has not meditated yet in this lifecycle. Click 'Review Memories' to let them synthesize conclusions from their logbook."}
          </p>
        </div>
      </div>

      {/* Inventory Chest */}
      <div className="mb-6 border-b border-zinc-800/50 pb-5 font-mono">
        <h4 className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold mb-3">
          Cybrid Inventory (Foraging & Divine Gifts)
        </h4>
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          <div className="bg-zinc-950 border border-zinc-900 rounded-lg py-2">
            <span className="block text-lg">🪓</span>
            <span className="text-zinc-500 text-[10px] block">Wood</span>
            <span className="text-zinc-200 font-bold">{agent.inventory.wood}</span>
          </div>
          <div className="bg-zinc-950 border border-zinc-900 rounded-lg py-2">
            <span className="block text-lg">💧</span>
            <span className="text-zinc-500 text-[10px] block">Water</span>
            <span className="text-zinc-200 font-bold">{agent.inventory.water}</span>
          </div>
          <div className="bg-zinc-950 border border-zinc-900 rounded-lg py-2">
            <span className="block text-lg">🍓</span>
            <span className="text-zinc-500 text-[10px] block">Berries</span>
            <span className="text-zinc-200 font-bold">{agent.inventory.berries}</span>
          </div>
          <div className="bg-zinc-950 border border-zinc-900 rounded-lg py-2">
            <span className="block text-lg">🪨</span>
            <span className="text-zinc-500 text-[10px] block">Stone</span>
            <span className="text-zinc-200 font-bold">{agent.inventory.stone}</span>
          </div>
        </div>

        {/* Divine items if any */}
        {(agent.inventory.water_barrier || agent.inventory.mana_bread || agent.inventory.elixir_of_life) ? (
          <div className="mt-3 bg-emerald-950/10 border border-emerald-900/20 rounded-xl p-3 text-xs space-y-1.5 text-zinc-300">
            <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wide block">Divine Gifts Bound</span>
            <div className="flex gap-3">
              {agent.inventory.water_barrier ? <span>🛡️ Water Barrier: {agent.inventory.water_barrier}</span> : null}
              {agent.inventory.mana_bread ? <span>🍞 Mana Bread: {agent.inventory.mana_bread}</span> : null}
              {agent.inventory.elixir_of_life ? <span>🧪 Life Elixir: {agent.inventory.elixir_of_life}</span> : null}
            </div>
          </div>
        ) : null}
      </div>

      {/* Memory Stream list */}
      <div>
        <h4 className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono font-bold mb-3 flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-emerald-400" /> Continuous Memory Stream
        </h4>

        <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
          {agent.memoryStream.length === 0 ? (
            <p className="text-zinc-600 italic text-xs font-mono text-center py-4">No logged memories.</p>
          ) : (
            agent.memoryStream.slice().reverse().map((memory) => (
              <div 
                key={memory.id} 
                className={`p-3 rounded-xl border text-xs font-mono transition-all ${
                  memory.impactOnKarma > 0 
                    ? "bg-sky-950/10 border-sky-900/20 text-sky-200" 
                    : memory.impactOnKarma < 0 
                      ? "bg-rose-950/10 border-rose-900/20 text-rose-200"
                      : "bg-zinc-950 border-zinc-900 text-zinc-400"
                }`}
              >
                <div className="flex justify-between text-[10px] text-zinc-500 mb-1">
                  <span>{memory.timestamp}</span>
                  <span className={memory.impactOnKarma > 0 ? "text-sky-400" : memory.impactOnKarma < 0 ? "text-rose-400" : ""}>
                    {memory.impactOnKarma > 0 ? `+${memory.impactOnKarma} Utility` : memory.impactOnKarma < 0 ? `${memory.impactOnKarma} Utility` : "Neutral"}
                  </span>
                </div>
                <p className="leading-relaxed">{memory.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
