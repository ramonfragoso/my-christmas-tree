"use client";
import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useDebugUI } from "../hooks/useDebugUI";

export function Glass() {
  const { nodes, materials } = useGLTF("/glass.glb");
  const { glass: glassControls } = useDebugUI();

  // Create glass material with emissive, transparent, and reflective properties
  const glassMaterial = useMemo(() => {
    const originalMaterial = materials['Material.004'] as THREE.MeshStandardMaterial;
    
    const material = new THREE.MeshPhysicalMaterial({
      // Preserve original texture if it exists
      map: originalMaterial.map || null,
      normalMap: originalMaterial.normalMap || null,
      roughnessMap: originalMaterial.roughnessMap || null,
      metalnessMap: originalMaterial.metalnessMap || null,
      
      // Glass properties
      transparent: glassControls.transparent,
      opacity: glassControls.opacity,
      color: glassControls.color,
      emissive: glassControls.emissive,
      emissiveIntensity: glassControls.emissiveIntensity,
      
      // Reflectivity and transparency
      roughness: glassControls.roughness,
      metalness: glassControls.metalness,
      ior: glassControls.ior,
      reflectivity: glassControls.reflectivity,
      transmission: glassControls.transmission,
      thickness: glassControls.thickness,
      
      // Additional glass-like properties
      clearcoat: glassControls.clearcoat,
      clearcoatRoughness: glassControls.clearcoatRoughness,
      specularIntensity: glassControls.specularIntensity,
      specularColor: glassControls.specularColor,
    });
    
    // Adjust map intensity if map exists
    if (material.map) {
      material.map = material.map.clone();
      // Note: mapIntensity is not a direct property, we'll handle it via opacity/color adjustments
    }
    
    return material;
  }, [materials, glassControls]);

  return (
    <group dispose={null}>
      <mesh
        name="glass"
        castShadow
        receiveShadow
        geometry={(nodes.glass as THREE.Mesh).geometry}
        material={glassMaterial}
      />
    </group>
  );
}

// Preload the model for better performance
useGLTF.preload("/glass.glb");

