"use client";
import React from "react";
import { Button } from "./Button";
import { useTreeLevels } from "../../hooks/useTreeLevels";

export function LevelsSubmenu() {
  const { levels, increaseLevels, decreaseLevels } = useTreeLevels();

  return (
    <div className="space-y-2 px-2">
      <div className="flex gap-2 items-center">
        <Button
          variant="secondary"
          size="sm"
          onClick={decreaseLevels}
          disabled={levels <= 3}
          className="flex-1"
        >
          − Decrease
        </Button>
        <div className="px-3 py-1.5 text-sm rounded-lg font-bold text-white border-2 bg-green-600 border-green-800 shadow-lg min-w-[3rem] text-center flex items-center justify-center">
          {levels}
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={increaseLevels}
          disabled={levels >= 8}
          className="flex-1"
        >
          + Increase
        </Button>
      </div>
    </div>
  );
}

