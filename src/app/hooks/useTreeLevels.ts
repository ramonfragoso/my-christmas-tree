import { useCallback } from "react";
import { useDebugUI } from "./useDebugUI";

export interface UseTreeLevelsReturn {
  levels: number;
  increaseLevels: () => void;
  decreaseLevels: () => void;
  setLevels: (levels: number) => void;
}

const MIN_LEVELS = 3;
const MAX_LEVELS = 8;

/**
 * Hook to manage tree levels, coordinating UI interactions with the tree levels logic
 */
export function useTreeLevels(): UseTreeLevelsReturn {
  const { tree, setTree } = useDebugUI();

  const increaseLevels = useCallback(() => {
    if (tree.levels < MAX_LEVELS) {
      setTree({ levels: tree.levels + 1 });
    }
  }, [tree, setTree]);

  const decreaseLevels = useCallback(() => {
    if (tree.levels > MIN_LEVELS) {
      setTree({ levels: tree.levels - 1 });
    }
  }, [tree, setTree]);

  const setLevels = useCallback(
    (newLevels: number) => {
      const clamped = Math.max(MIN_LEVELS, Math.min(MAX_LEVELS, newLevels));
      setTree({ levels: clamped });
    },
    [setTree]
  );

  return {
    levels: tree.levels,
    increaseLevels,
    decreaseLevels,
    setLevels,
  };
}

