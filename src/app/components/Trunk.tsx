"use client";
import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useDebugUI } from "../hooks/useDebugUI";

export function Trunk() {
  const { scene } = useGLTF("/christmas_scenery.glb");
  const { trunk: trunkControls } = useDebugUI();

  // Extract the trunk object from the scene
  const trunkObject = useMemo((): THREE.Object3D | null => {
    let trunk: THREE.Object3D | null = null;
    scene.traverse((child) => {
      if (child.name.includes("trunk")) {
        trunk = child;
      }
    });
    return trunk;
  }, [scene]);

  // Create trunk material
  const trunkMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: trunkControls.color,
      roughness: 0.8,
      metalness: 0.1,
    });
  }, [trunkControls.color]);

  if (!trunkObject) {
    return null;
  }

  const clonedTrunk = trunkObject.clone();
  clonedTrunk.traverse((child: THREE.Object3D) => {
    if (child instanceof THREE.Mesh) {
      child.material = trunkMaterial;
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return (
    <group
      position={[0, trunkControls.yPosition, 0]}
      scale={[1, trunkControls.yScale, 1]}
    >
      <primitive object={clonedTrunk} />
    </group>
  );
}

