"use client";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export function Painting() {
  const { nodes, materials } = useGLTF("/painting.glb");

  return (
    <group dispose={null}>
      <mesh
        name="paint"
        castShadow
        receiveShadow
        geometry={(nodes.paint as THREE.Mesh).geometry}
        material={materials['Material.001']}
        position={[-4.899, 7.309, -0.262]}
        rotation={[Math.PI / 2, 0, Math.PI / 2]}
        scale={[1.163, 1, 1.163]}
      />
      <mesh
        name="frame"
        castShadow
        receiveShadow
        geometry={(nodes.frame as THREE.Mesh).geometry}
        material={materials.Material}
        position={[-4.899, 7.309, -0.262]}
        rotation={[Math.PI / 2, 0, Math.PI / 2]}
        scale={[1.163, 1, 1.163]}
      />
    </group>
  );
}

// Preload the model for better performance
useGLTF.preload("/painting.glb");



