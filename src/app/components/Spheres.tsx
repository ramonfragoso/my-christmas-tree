"use client";
import { useRef, useState, useEffect, useMemo, useCallback } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useDebugUI } from "../hooks/useDebugUI";
import { useSpheresUI, OrbType } from "../hooks/useSpheresUI";

interface SphereData {
  position: THREE.Vector3;
  normal: THREE.Vector3;
  orbType: OrbType;
}

interface SpheresProps {
  treeRef: React.RefObject<THREE.Group | null>;
}

export function Spheres({ treeRef }: SpheresProps) {
  const { camera, raycaster, pointer, gl } = useThree();
  const { clickSpheres } = useDebugUI();
  const { selectedOrbType } = useSpheresUI();
  
  // Load the orbs model
  const { nodes, materials } = useGLTF("/orbs.glb");
  
  const [sphereDataList, setSphereDataList] = useState<SphereData[]>([]);
  const sphereDataListRef = useRef<SphereData[]>([]);
  const prevClearSpheresRef = useRef(false);
  const previewRef = useRef<THREE.Group>(null);
  const previewNormalRef = useRef<THREE.Vector3>(new THREE.Vector3());
  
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

  useEffect(() => {
    sphereDataListRef.current = sphereDataList;
  }, [sphereDataList]);

  const isTreeLevel = useCallback((object: THREE.Object3D): boolean => {
    let current: THREE.Object3D | null = object;
    while (current) {
      if (current.name && current.name.toLowerCase().includes("tree_level")) {
        return true;
      }
      current = current.parent;
    }
    return false;
  }, []);

  const getAllMeshes = useCallback((): THREE.Mesh[] => {
    const meshes: THREE.Mesh[] = [];
    if (treeRef.current) {
      treeRef.current.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          meshes.push(child);
        }
      });
    }
    return meshes;
  }, [treeRef]);

  useFrame((state) => {
    // Only show preview when placement mode is active and an orb type is selected
    if (!clickSpheres.placementMode || !selectedOrbType) {
      if (previewRef.current) {
        previewRef.current.visible = false;
      }
      return;
    }

    pointer.x = state.mouse.x;
    pointer.y = state.mouse.y;

    raycaster.setFromCamera(pointer, camera);

    const meshes = getAllMeshes();

    const intersects = raycaster.intersectObjects(meshes, true);

    if (intersects.length > 0) {
      const firstIntersect = intersects[0];
      
      let isPreviewObject = false;
      if (previewRef.current) {
        let current: THREE.Object3D | null = firstIntersect.object;
        while (current) {
          if (current === previewRef.current) {
            isPreviewObject = true;
            break;
          }
          current = current.parent;
        }
      }
      
      if (!isPreviewObject && isTreeLevel(firstIntersect.object) && firstIntersect.face) {
        const intersectionPoint = firstIntersect.point;
        
        // Get the world normal from the face
        const normal = firstIntersect.face.normal.clone();
        const normalMatrix = new THREE.Matrix3().getNormalMatrix(firstIntersect.object.matrixWorld);
        normal.applyMatrix3(normalMatrix).normalize();
        
        // Calculate offset position (sphere center placed so edge touches surface)
        const offsetPosition = intersectionPoint.clone().add(
          normal.clone().multiplyScalar(clickSpheres.sphereSize)
        );
        
        const minDistance = clickSpheres.sphereSize * 2;
        const isTooClose = sphereDataListRef.current.some((data) => {
          const existingOffsetPos = data.position.clone().add(
            data.normal.clone().multiplyScalar(clickSpheres.sphereSize)
          );
          const distance = offsetPosition.distanceTo(existingOffsetPos);
          return distance < minDistance;
        });
        
        if (!isTooClose && previewRef.current) {
          previewRef.current.position.copy(offsetPosition);
          previewNormalRef.current.copy(normal);
          previewRef.current.visible = true;
        }
      }
    } else if (previewRef.current) {
      previewRef.current.visible = false;
    }
  });

  useEffect(() => {
    // Only handle clicks when placement mode is active and an orb type is selected
    if (!clickSpheres.placementMode || !selectedOrbType) {
      return;
    }

    const handleClick = (event: MouseEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);

      const meshes = getAllMeshes();

      // Filter out intersects that are part of the preview group
      const intersects = raycaster.intersectObjects(meshes, true).filter((intersect) => {
        if (!previewRef.current) return true;
        let current: THREE.Object3D | null = intersect.object;
        while (current) {
          if (current === previewRef.current) {
            return false; // This intersect is part of the preview, filter it out
          }
          current = current.parent;
        }
        return true; // This intersect is not part of the preview
      });

      if (intersects.length > 0) {
        const firstIntersect = intersects[0];
        
        if (!isTreeLevel(firstIntersect.object) || !firstIntersect.face) {
          return;
        }

        const intersectionPoint = firstIntersect.point.clone();
        
        // Get the world normal from the face
        const normal = firstIntersect.face.normal.clone();
        const normalMatrix = new THREE.Matrix3().getNormalMatrix(firstIntersect.object.matrixWorld);
        normal.applyMatrix3(normalMatrix).normalize();
        
        // Calculate offset position for collision checking
        const offsetPosition = intersectionPoint.clone().add(
          normal.clone().multiplyScalar(clickSpheres.sphereSize)
        );
        
        setSphereDataList((prev) => {
          const minDistance = clickSpheres.sphereSize * 1.5;
          const isTooClose = prev.some((data) => {
            const existingOffsetPos = data.position.clone().add(
              data.normal.clone().multiplyScalar(clickSpheres.sphereSize)
            );
            const distance = offsetPosition.distanceTo(existingOffsetPos);
            return distance < minDistance;
          });
          
          if (!isTooClose) {
            return [...prev, { position: intersectionPoint, normal: normal, orbType: selectedOrbType }];
          }
          return prev;
        });
      }
    };

    gl.domElement.addEventListener("click", handleClick);
    return () => {
      gl.domElement.removeEventListener("click", handleClick);
    };
  }, [camera, raycaster, pointer, gl, clickSpheres.sphereSize, clickSpheres.placementMode, selectedOrbType, getAllMeshes, isTreeLevel]);

  useEffect(() => {
    if (clickSpheres.clearSpheres && !prevClearSpheresRef.current) {
      setSphereDataList([]);
    }
    prevClearSpheresRef.current = clickSpheres.clearSpheres;
  }, [clickSpheres.clearSpheres]);

  // Create preview orb when selected
  useEffect(() => {
    if (!previewRef.current || !selectedOrbType || !orbMeshes[selectedOrbType]) {
      return;
    }

    // Clear existing children
    while (previewRef.current.children.length > 0) {
      previewRef.current.remove(previewRef.current.children[0]);
    }

    const orbMesh = orbMeshes[selectedOrbType];
    const previewMesh = new THREE.Mesh(orbMesh.geometry, orbMesh.material.clone());
    previewMesh.material.transparent = true;
    previewMesh.material.opacity = 0.5;
    // Scale: original orb scale is 0.339, so to get sphereSize radius, scale by sphereSize / 0.8
    const scaleFactor = clickSpheres.sphereSize / 0.8;
    previewMesh.scale.set(scaleFactor, scaleFactor, scaleFactor);
    previewRef.current.add(previewMesh);
  }, [selectedOrbType, orbMeshes, clickSpheres.sphereSize]);

  // Always render placed orbs, regardless of placement mode
  return (
    <>
      {sphereDataList.map((data, index) => {
        if (!data.orbType || !orbMeshes[data.orbType]) {
          return null;
        }

        // Calculate offset position: move orb center outward by radius along normal
        const offsetPosition = data.position.clone().add(
          data.normal.clone().multiplyScalar(clickSpheres.sphereSize)
        );
        
        const orbMesh = orbMeshes[data.orbType];
        // Scale: original orb scale is 0.339, so to get sphereSize radius, scale by sphereSize / 0.8
        const scaleFactor = clickSpheres.sphereSize / 0.8;
        
        return (
          <group key={index} position={offsetPosition}>
            <mesh
              geometry={orbMesh.geometry}
              material={orbMesh.material}
              scale={[scaleFactor, scaleFactor, scaleFactor]}
              castShadow
              receiveShadow
            />
          </group>
        );
      })}
      
      <group ref={previewRef} visible={false} raycast={() => {}} />
    </>
  );
}

// Preload the model
useGLTF.preload("/orbs.glb");

