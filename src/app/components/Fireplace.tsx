"use client";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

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

  // Clone the scene to avoid issues with multiple instances
  const clonedScene = scene.clone();

  // Enable shadows on all meshes
  clonedScene.traverse((child: THREE.Object3D) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return (
    <group position={position} scale={scale} rotation={rotation}>
      <primitive castShadow receiveShadow object={clonedScene} />
    </group>
  );
}

// Preload the model for better performance
useGLTF.preload("/fireplace.glb");

