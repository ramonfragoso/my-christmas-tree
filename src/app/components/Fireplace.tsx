"use client";
import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useDebugUI } from "../hooks/useDebugUI";

interface FireplaceProps {
  position?: [number, number, number];
  scale?: [number, number, number];
  rotation?: [number, number, number];
}

export function Fireplace({
  position = [0, 0, 0],
  scale = [1, 1, 1],
  rotation = [0, 0, 0],
}: FireplaceProps) {
  const { scene } = useGLTF("/fireplace.glb");
  const { fire: fireControls } = useDebugUI();

  // Clone the scene to avoid issues with multiple instances
  const clonedScene = useMemo(() => {
    const cloned = scene.clone();

    // Enable shadows and apply emissive material to fire meshes
    cloned.traverse((child: THREE.Object3D) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        
        // Apply emissive material to meshes with 'fire' in their name
        if (child.name.toLowerCase().includes("fire") && child.name !== 'fireplace') {
          const originalMaterial = child.material as THREE.MeshStandardMaterial;
          
          const fireMaterial = new THREE.MeshStandardMaterial({
            emissive: new THREE.Color(fireControls.emissive),
            emissiveIntensity: fireControls.emissiveIntensity,
          });
          
          if (originalMaterial) {
            fireMaterial.color = originalMaterial.color;
          }
          child.material = fireMaterial;
        }
      }
    });

    return cloned;
  }, [scene, fireControls.emissive, fireControls.emissiveIntensity]);

  return (
    <group position={position} scale={scale} rotation={rotation}>
      <primitive castShadow receiveShadow object={clonedScene} />
    </group>
  );
}

// Preload the model for better performance
useGLTF.preload("/fireplace.glb");

