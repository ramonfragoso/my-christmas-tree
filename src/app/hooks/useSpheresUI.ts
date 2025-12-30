import { useCallback, useState, useEffect } from "react";
import { useDebugUI } from "./useDebugUI";

export type OrbType = 
  | "orb_red_Baked001"
  | "orb_glitter_Baked001"
  | "orb_trees_Baked001"
  | "orb_bells_Baked001"
  | "orb_stars_Baked001"
  | "orb_gold_Baked001"
  | "orb_silver_Baked001"
  | "orb_wool_Baked001"
  | null;

// Shared state across all hook instances
let sharedSelectedOrbType: OrbType = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach(listener => listener());
}

export interface UseSpheresUIReturn {
  selectedOrbType: OrbType;
  toggleOrbType: (orbType: OrbType) => void;
  clearSpheres: () => void;
}

/**
 * Hook to manage sphere placement UI, integrating with the Spheres component logic
 */
export function useSpheresUI(): UseSpheresUIReturn {
  const { clickSpheres, setClickSpheres } = useDebugUI();
  const [, forceUpdate] = useState({});
  
  // Subscribe to shared state changes
  useEffect(() => {
    const listener = () => forceUpdate({});
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const selectedOrbType = sharedSelectedOrbType;

  const toggleOrbType = useCallback((orbType: OrbType) => {
    // If clicking the same orb type, deselect it
    if (sharedSelectedOrbType === orbType) {
      sharedSelectedOrbType = null;
      setClickSpheres({ placementMode: false });
      notifyListeners();
      return;
    }
    // Otherwise, select the new orb type
    sharedSelectedOrbType = orbType;
    setClickSpheres({ placementMode: true });
    notifyListeners();
  }, [setClickSpheres]);

  const clearSpheres = useCallback(() => {
    setClickSpheres({ clearSpheres: !clickSpheres.clearSpheres });
  }, [clickSpheres, setClickSpheres]);

  return {
    selectedOrbType,
    toggleOrbType,
    clearSpheres,
  };
}
