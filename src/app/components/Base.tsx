"use client";
import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useDebugUI } from "../hooks/useDebugUI";

export function Base() {
  const { scene } = useGLTF("/christmas_tree.glb");
  const { base: baseControls } = useDebugUI();

  // Extract the base object from the scene
  const baseObject = useMemo((): THREE.Object3D | null => {
    let base: THREE.Object3D | null = null;
    scene.traverse((child) => {
      if (child.name.includes("base")) {
        base = child;
      }
    });
    return base;
  }, [scene]);

  // Create base material
  const baseMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: baseControls.color,
      roughness: 0.7,
      metalness: 0.2,
    });
  }, [baseControls.color]);

  if (!baseObject) {
    return null;
  }

  const clonedBase = baseObject.clone();
  clonedBase.traverse((child: THREE.Object3D) => {
    if (child instanceof THREE.Mesh) {
      child.material = baseMaterial;
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return (
    <group scale={[baseControls.xzScale, 1, baseControls.xzScale]}>
      <primitive object={clonedBase} />
    </group>
  );
}

