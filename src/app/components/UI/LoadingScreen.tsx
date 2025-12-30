"use client";
import { useProgress } from "@react-three/drei";
import { useState, useEffect } from "react";
import { Button } from "./Button";

export function LoadingScreen() {
  const { progress, active } = useProgress();
  const [isComplete, setIsComplete] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Handle completion: either when active becomes false and progress is 100,
    // or when progress reaches 100 (for cached/instant loads)
    if ((!active && progress >= 100) || progress >= 100) {
      // Small delay to ensure smooth transition
      const timer = setTimeout(() => {
        setIsComplete(true);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [active, progress]);

  const handleCustomizeClick = () => {
    setIsFadingOut(true);
  };

  if (isFadingOut) {
    return null;
  }

  return (
    <div
      className={`fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center transition-opacity duration-500 ${
        isFadingOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="w-full max-w-md px-8">
        {!isComplete ? (
          <>
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-white text-center mb-2">
                Loading
              </h2>
              <p className="text-white/80 text-center text-lg">
                {Math.round(Math.max(0, Math.min(100, progress)))}%
              </p>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden shadow-inner">
              <div
                className="bg-gradient-to-r from-green-500 to-emerald-400 h-full rounded-full transition-all duration-300 ease-out shadow-lg"
                style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
              />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-6 animate-fade-in">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-white mb-2">
                Ready to Customize!
              </h2>
            </div>
            <Button
              variant="primary"
              size="lg"
              onClick={handleCustomizeClick}
              className="min-w-[200px]"
            >
              Customize Tree
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

