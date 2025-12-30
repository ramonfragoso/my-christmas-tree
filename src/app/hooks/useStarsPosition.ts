import { useEffect } from "react";
import * as THREE from "three";
import { useDebugUI } from "./useDebugUI";

export function useStarsPosition(treeRef: React.RefObject<THREE.Group | null>) {
  const { setStars, tree } = useDebugUI();

  useEffect(() => {
    if (!treeRef.current) return;

    // Use requestAnimationFrame to ensure the tree is fully rendered
    const timeoutId = setTimeout(() => {
      if (!treeRef.current) return;

      // Get all tree level groups
      const levelGroups: THREE.Group[] = [];
    treeRef.current.traverse((child) => {
      // Check if this is a level group (it's a group that contains tree_level geometry)
      if (child instanceof THREE.Group && child !== treeRef.current) {
        // Check if this group contains tree_level geometry
        let hasTreeLevel = false;
        child.traverse((descendant) => {
          if (descendant.name && descendant.name.includes("tree_level")) {
            hasTreeLevel = true;
          }
        });
        if (hasTreeLevel) {
          levelGroups.push(child);
        }
      }
    });

    if (levelGroups.length === 0) return;

    // Find the level with the highest y position in world coordinates
    let highestLevel: THREE.Group | null = null;
    let highestWorldY = -Infinity;

    levelGroups.forEach((levelGroup) => {
      // Get world position of this level group
      const worldPosition = new THREE.Vector3();
      levelGroup.getWorldPosition(worldPosition);
      
      if (worldPosition.y > highestWorldY) {
        highestWorldY = worldPosition.y;
        highestLevel = levelGroup;
      }
    });

    if (!highestLevel) return;

    // Get the bounding box of the highest level in world coordinates
    const boundingBox = new THREE.Box3();
    const levelToProcess: THREE.Group = highestLevel;
    levelToProcess.traverse((child: THREE.Object3D) => {
      if (child instanceof THREE.Mesh && child.geometry) {
        // Create a temporary box for this mesh in world space
        const meshBox = new THREE.Box3().setFromObject(child);
        boundingBox.union(meshBox);
      }
    });

    // Get the uppermost y position of the geometry
    const uppermostY = boundingBox.max.y;

      // Set the star y position to this point with offset
      if (uppermostY > 0) {
        setStars({ yPosition: uppermostY + 0.26 });
      }
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [treeRef, setStars, tree.levels]);
}

