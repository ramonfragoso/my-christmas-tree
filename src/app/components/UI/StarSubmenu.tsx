"use client";
import React from "react";
import { Button } from "./Button";
import { useDebugUI } from "../../hooks/useDebugUI";

export function StarSubmenu() {
  const { stars: starsControls, setStars } = useDebugUI();

  const starOptions = [
    {
      id: "fivePoint",
      label: "5 Point Star",
      key: "showFivePointStar" as const,
    },
    {
      id: "sixPoint",
      label: "6 Point Star",
      key: "showSixPointStar" as const,
    },
    {
      id: "mario",
      label: "Mario Star",
      key: "showMarioStar" as const,
    },
    {
      id: "staryu",
      label: "Staryu",
      key: "showStaryu" as const,
    },
  ];

  const handleStarClick = (clickedKey: typeof starOptions[number]["key"]) => {
    // Disable all stars first
    const updates: Record<string, boolean> = {
      showFivePointStar: false,
      showSixPointStar: false,
      showMarioStar: false,
      showStaryu: false,
    };
    
    // Enable only the clicked star (toggle if already active)
    if (starsControls[clickedKey]) {
      // If already active, keep it disabled (all off)
      setStars(updates);
    } else {
      // Enable the clicked star
      updates[clickedKey] = true;
      setStars(updates);
    }
  };

  return (
    <div className="space-y-2 px-2 flex flex-col gap-1">
      {starOptions.map((star) => (
        <Button
          key={star.id}
          variant={starsControls[star.key] ? "secondary" : "primary"}
          size="sm"
          onClick={() => handleStarClick(star.key)}
          className="w-[200px]"
        >
          {starsControls[star.key] ? "⭐" : "☆"} {star.label}
        </Button>
      ))}
    </div>
  );
}

