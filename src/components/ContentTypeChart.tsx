import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PieChart as PieIcon, Box, Sparkles, Layers } from "lucide-react";
import {
  PieChart as RechartPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const data = [
  { name: "Text Claims", value: 450, color: "#06b6d4", glow: "rgba(6, 182, 212, 0.6)" },
  { name: "Image Posts", value: 280, color: "#10b981", glow: "rgba(16, 185, 129, 0.6)" },
  { name: "Video Deepfakes", value: 150, color: "#a855f7", glow: "rgba(168, 85, 247, 0.6)" },
  { name: "Audio Clips", value: 80, color: "#f59e0b", glow: "rgba(245, 158, 11, 0.6)" },
];

export const ContentTypeChart = () => {
  const [is3D, setIs3D] = useState(true);
  const totalScanned = data.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <Card className="p-6 bg-gradient-to-b from-card via-card/95 to-background border-2 border-primary/30 rounded-3xl shadow-2xl relative overflow-hidden backdrop-blur-xl transition-all duration-500">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-purple-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -left-16 -bottom-16 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6 border-b border-border/50 pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
            <PieIcon className="h-5 w-5 text-purple-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-orbitron font-extrabold text-foreground tracking-wide">
                3D Content Modality Share
              </h2>
              <Badge variant="outline" className="bg-purple-500/15 text-purple-400 border-purple-500/40 text-xs font-orbitron">
                Multimodal AI
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Breakdown of incoming misinformation types across modalities
            </p>
          </div>
        </div>

        {/* 3D View Toggle */}
        <button
          onClick={() => setIs3D(!is3D)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-orbitron font-semibold transition-all duration-300 ${
            is3D
              ? "bg-purple-600 text-white border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]"
              : "border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          <Box className="h-3.5 w-3.5" />
          {is3D ? "3D Donut Ring" : "2D View"}
        </button>
      </div>

      {/* 3D Donut Chart Container */}
      <div className="relative z-10 flex items-center justify-center">
        <div
          className="w-full relative transition-all duration-700"
          style={{
            transform: is3D ? "perspective(1000px) rotateX(25deg) rotateY(0deg) scale(0.95)" : "none",
            transformStyle: "preserve-3d",
          }}
        >
          <ResponsiveContainer width="100%" height={290}>
            <RechartPieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={105}
                paddingAngle={6}
                cornerRadius={8}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    stroke="rgba(0,0,0,0.4)"
                    strokeWidth={2}
                    style={{
                      filter: is3D ? `drop-shadow(0px 10px 14px ${entry.glow})` : "none",
                    }}
                  />
                ))}
              </Pie>

              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload;
                    const percent = ((item.value / totalScanned) * 100).toFixed(1);
                    return (
                      <div className="p-3 bg-card/95 border-2 border-purple-500/40 rounded-2xl shadow-2xl backdrop-blur-xl text-xs font-orbitron space-y-1">
                        <p className="font-bold text-foreground flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          {item.name}
                        </p>
                        <p className="text-muted-foreground">
                          Volume: <span className="text-foreground font-bold">{item.value} items</span>
                        </p>
                        <p className="text-purple-400 font-bold">
                          Share: {percent}%
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </RechartPieChart>
          </ResponsiveContainer>

          {/* Center 3D Badge Overlay */}
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center [transform:translateZ(30px)]">
            <span className="text-2xl font-orbitron font-extrabold text-foreground tracking-tight block">
              {totalScanned}
            </span>
            <span className="text-[10px] uppercase font-orbitron text-muted-foreground font-semibold">
              Total Scanned
            </span>
          </div>
        </div>
      </div>

      {/* Legend Cards */}
      <div className="mt-4 pt-3 border-t border-border/50 grid grid-cols-2 sm:grid-cols-4 gap-2 relative z-10 text-xs">
        {data.map((item) => (
          <div
            key={item.name}
            className="p-2.5 rounded-xl bg-card/80 border border-border/60 flex items-center gap-2 hover:border-primary/40 transition-colors"
          >
            <span
              className="h-3 w-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}` }}
            />
            <div className="min-w-0">
              <p className="font-orbitron font-semibold text-foreground truncate text-[11px]">
                {item.name}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {item.value} ({((item.value / totalScanned) * 100).toFixed(0)}%)
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
