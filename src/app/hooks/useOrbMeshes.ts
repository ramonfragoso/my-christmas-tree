import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export function useOrbMeshes() {
  const { nodes, materials } = useGLTF("/orbs.glb");

  // Extract orb meshes (excluding chain meshes)
  const orbMeshes = useMemo(() => {
    const orbs: Record<string, { geometry: THREE.BufferGeometry; material: THREE.Material }> = {};
    Object.keys(nodes).forEach((key) => {
      const node = nodes[key as keyof typeof nodes];
      if (node instanceof THREE.Mesh && key.startsWith("orb_") && !key.includes("chain")) {
        let material: THREE.Material;
        if (node.material instanceof THREE.Material) {
          material = node.material;
        } else if (Array.isArray(node.material) && node.material.length > 0) {
          material = node.material[0];
        } else {
          // Try to get material from materials object
          const materialName = (node.material as { name?: string })?.name || 'Material.011';
          material = materials[materialName as keyof typeof materials] as THREE.Material || node.material as THREE.Material;
        }
        orbs[key] = {
          geometry: node.geometry,
          material: material,
        };
      }
    });
    return orbs;
  }, [nodes, materials]);

  // Extract chain meshes with their names for sorting
  const chainMeshes = useMemo(() => {
    const chains: Array<{ name: string; geometry: THREE.BufferGeometry; material: THREE.Material }> = [];
    Object.keys(nodes).forEach((key) => {
      const node = nodes[key as keyof typeof nodes];
      if (node instanceof THREE.Mesh && key.includes("chain")) {
        let material: THREE.Material;
        if (node.material instanceof THREE.Material) {
          material = node.material;
        } else if (Array.isArray(node.material) && node.material.length > 0) {
          material = node.material[0];
        } else {
          // Try to get material from materials object
          const materialName = (node.material as { name?: string })?.name || 'Material.011';
          material = materials[materialName as keyof typeof materials] as THREE.Material || node.material as THREE.Material;
        }
        chains.push({
          name: key,
          geometry: node.geometry,
          material: material,
        });
      }
    });
    
    // Sort chains in order: chain_pin001 (base) -> chain -> chain001 -> chain002 -> chain003 -> chain004 (top)
    chains.sort((a, b) => {
      const order = ['chain_pin001', 'chain', 'chain001', 'chain002', 'chain003', 'chain004'];
      const aIndex = order.findIndex(o => a.name.includes(o));
      const bIndex = order.findIndex(o => b.name.includes(o));
      if (aIndex === -1 && bIndex === -1) return 0;
      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;
      return aIndex - bIndex;
    });
    
    return chains;
  }, [nodes, materials]);

  return { orbMeshes, chainMeshes };
}

