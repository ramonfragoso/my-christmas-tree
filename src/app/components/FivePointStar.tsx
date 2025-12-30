"use client";
import { useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDebugUI } from "../hooks/useDebugUI";

export function FivePointStar() {
  const { nodes, materials } = useGLTF("/christmas_scenery.glb");
  const { stars: starsControls } = useDebugUI();
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  if (!starsControls.showFivePointStar) {
    return null;
  }

  return (
    <group ref={groupRef} position={[0, starsControls.yPosition, 0]}>
      <mesh
        name="5_point_star_Baked001"
        castShadow
        receiveShadow
        geometry={(nodes["5_point_star_Baked001"] as THREE.Mesh).geometry}
        material={materials["Material.010"]}
      />
    </group>
  );
}
