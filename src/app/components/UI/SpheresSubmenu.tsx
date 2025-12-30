"use client";
import React from "react";
import { Button } from "./Button";
import { useSpheresUI, OrbType } from "../../hooks/useSpheresUI";

const ORB_TYPES: { type: OrbType; label: string; emoji: string }[] = [
  { type: "orb_red_Baked001", label: "Red Orb", emoji: "🔴" },
  { type: "orb_glitter_Baked001", label: "Glitter Orb", emoji: "✨" },
  { type: "orb_trees_Baked001", label: "Trees Orb", emoji: "🌲" },
  { type: "orb_bells_Baked001", label: "Bells Orb", emoji: "🔔" },
  { type: "orb_stars_Baked001", label: "Stars Orb", emoji: "⭐" },
  { type: "orb_gold_Baked001", label: "Gold Orb", emoji: "🟡" },
  { type: "orb_silver_Baked001", label: "Silver Orb", emoji: "⚪" },
  { type: "orb_wool_Baked001", label: "Wool Orb", emoji: "🧶" },
];

export function SpheresSubmenu() {
  const { selectedOrbType, toggleOrbType, clearSpheres } = useSpheresUI();

  return (
    <div className="space-y-2 px-2 gap-1 flex flex-col">
      {ORB_TYPES.map(({ type, label, emoji }) => (
        <Button
          key={type}
          variant={selectedOrbType === type ? "secondary" : "primary"}
          size="sm"
          onClick={() => toggleOrbType(type)}
          className="w-[200px]"
        >
          {selectedOrbType === type ? "🟢 " : ""}
          {emoji} {label}
        </Button>
      ))}
      <Button
        variant="danger"
        size="sm"
        onClick={clearSpheres}
          className="w-[200px]"
      >
        🗑️ Clear Spheres
      </Button>
      <p className="text-white text-xs opacity-75 px-2">
        {selectedOrbType
          ? `Click on the tree to place ${ORB_TYPES.find(o => o.type === selectedOrbType)?.label}!`
          : "Select an orb type to start placing"}
      </p>
    </div>
  );
}

