import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Sparkles, Box, Activity } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { time: "00:00", flagged: 12, resolved: 8, confidence: 88 },
  { time: "04:00", flagged: 19, resolved: 14, confidence: 91 },
  { time: "08:00", flagged: 24, resolved: 20, confidence: 85 },
  { time: "12:00", flagged: 38, resolved: 29, confidence: 94 },
  { time: "16:00", flagged: 27, resolved: 23, confidence: 89 },
  { time: "20:00", flagged: 45, resolved: 37, confidence: 96 },
  { time: "24:00", flagged: 52, resolved: 44, confidence: 98 },
];

export const TrendChart = () => {
  const [is3D, setIs3D] = useState(true);

  return (
    <Card className="p-6 bg-gradient-to-b from-card via-card/95 to-background border-2 border-primary/30 rounded-3xl shadow-2xl relative overflow-hidden backdrop-blur-xl transition-all duration-500">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-purple-500/15 blur-3xl" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6 border-b border-border/50 pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            <TrendingUp className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-orbitron font-extrabold text-foreground tracking-wide">
                3D Misinformation Velocity
              </h2>
              <Badge variant="outline" className="bg-cyan-500/15 text-cyan-400 border-cyan-500/40 text-xs font-orbitron">
                Live 3D Telemetry
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Real-time detection velocity & resolution throughput over 24 hours
            </p>
          </div>
        </div>

        {/* 3D View Mode Toggle */}
        <button
          onClick={() => setIs3D(!is3D)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-orbitron font-semibold transition-all duration-300 ${
            is3D
              ? "bg-primary text-primary-foreground border-primary shadow-[0_0_15px_rgba(6,182,212,0.5)]"
              : "border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          <Box className="h-3.5 w-3.5" />
          {is3D ? "3D Isometric View" : "2D Flat View"}
        </button>
      </div>

      {/* 3D Perspective Chart Canvas */}
      <div
        className="transition-all duration-700 relative z-10"
        style={{
          transform: is3D ? "perspective(1000px) rotateX(15deg) rotateY(-4deg) scale(0.97)" : "none",
          transformStyle: "preserve-3d",
        }}
      >
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
            <defs>
              {/* Electric Cyan to Neon Purple Gradient */}
              <linearGradient id="colorFlagged" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                <stop offset="50%" stopColor="#a855f7" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#a855f7" stopOpacity={0.0} />
              </linearGradient>
              {/* Emerald Glow Gradient */}
              <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.7} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.07)" />

            <XAxis
              dataKey="time"
              stroke="#94a3b8"
              tick={{ fontSize: 12, fontFamily: "Orbitron" }}
            />
            <YAxis
              stroke="#94a3b8"
              tick={{ fontSize: 12, fontFamily: "Orbitron" }}
            />

            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="p-3 bg-card/95 border-2 border-cyan-500/40 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.8)] backdrop-blur-xl text-xs font-orbitron space-y-1">
                      <p className="font-bold text-cyan-400 border-b border-border/50 pb-1 mb-1">
                        Time Slot: {label}
                      </p>
                      <p className="text-cyan-400 flex items-center justify-between gap-4">
                        <span>Flagged Claims:</span>
                        <span className="font-bold text-sm">{payload[0].value}</span>
                      </p>
                      <p className="text-emerald-400 flex items-center justify-between gap-4">
                        <span>Verified Resolved:</span>
                        <span className="font-bold text-sm">{payload[1].value}</span>
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />

            {/* Resolved Claims Area */}
            <Area
              type="monotone"
              dataKey="resolved"
              stroke="#10b981"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorResolved)"
            />

            {/* Flagged Claims Primary Area */}
            <Area
              type="monotone"
              dataKey="flagged"
              stroke="#06b6d4"
              strokeWidth={4}
              fillOpacity={1}
              fill="url(#colorFlagged)"
              style={{
                filter: is3D ? "drop-shadow(0px 12px 16px rgba(6,182,212,0.7))" : "none",
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Legend */}
      <div className="mt-4 pt-3 border-t border-border/50 flex flex-wrap items-center justify-between text-xs text-muted-foreground relative z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-cyan-400 shadow-[0_0_8px_#06b6d4]" />
            <span className="font-orbitron text-foreground text-xs font-medium">Flagged Misinformation</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
            <span className="font-orbitron text-foreground text-xs font-medium">Verified & Cleared</span>
          </div>
        </div>
        <span className="text-[11px] font-mono text-cyan-400 flex items-center gap-1">
          <Activity className="h-3.5 w-3.5" /> Peak Detection Velocity: +52/hr
        </span>
      </div>
    </Card>
  );
};
