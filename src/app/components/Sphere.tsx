"use client";
import { useMemo, forwardRef, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { RigidBody, RapierRigidBody, useRopeJoint } from "@react-three/rapier";
import { OrbType } from "../hooks/useSpheresUI";

interface SphereProps {
  orbType: OrbType;
  position: THREE.Vector3;
  normal: THREE.Vector3;
  sphereSize: number;
  orbMeshes: Record<string, { geometry: THREE.BufferGeometry; material: THREE.Material }>;
  chainMeshes: Array<{ name: string; geometry: THREE.BufferGeometry; material: THREE.Material }>;
  opacity?: number;
  transparent?: boolean;
  chainYOffset?: number;
}

export interface SphereRef {
  applyForce: (force: THREE.Vector3) => void;
}

// Component to handle rope joint connection between two rigid bodies
function ChainConnector({
  body1,
  body2,
  anchor1,
  anchor2,
  length,
}: {
  body1: React.RefObject<RapierRigidBody | null>;
  body2: React.RefObject<RapierRigidBody | null>;
  anchor1: [number, number, number];
  anchor2: [number, number, number];
  length: number;
}) {
  // Type assertion needed because useRopeJoint expects non-null refs, but they may be null initially
  useRopeJoint(
    body1 as React.RefObject<RapierRigidBody>,
    body2 as React.RefObject<RapierRigidBody>,
    [anchor1, anchor2, length]
  );
  return null;
}

export const Sphere = forwardRef<SphereRef, SphereProps>(({
  orbType,
  position,
  normal,
  sphereSize,
  orbMeshes,
  chainMeshes,
  opacity = 1,
  transparent = false,
  chainYOffset = 0.19,
}, ref) => {
  const orbRigidBodyRef = useRef<RapierRigidBody>(null);
  const chainRigidBodyRefs = useRef<(RapierRigidBody | null)[]>([]);
  
  // Create individual refs for each chain (max 10 chains supported)
  const chainRef0 = useRef<RapierRigidBody>(null);
  const chainRef1 = useRef<RapierRigidBody>(null);
  const chainRef2 = useRef<RapierRigidBody>(null);
  const chainRef3 = useRef<RapierRigidBody>(null);
  const chainRef4 = useRef<RapierRigidBody>(null);
  const chainRef5 = useRef<RapierRigidBody>(null);
  const chainRef6 = useRef<RapierRigidBody>(null);
  const chainRef7 = useRef<RapierRigidBody>(null);
  const chainRef8 = useRef<RapierRigidBody>(null);
  const chainRef9 = useRef<RapierRigidBody>(null);
  
  const chainRefObjects = [chainRef0, chainRef1, chainRef2, chainRef3, chainRef4, chainRef5, chainRef6, chainRef7, chainRef8, chainRef9];

  useImperativeHandle(ref, () => ({
    applyForce: (force: THREE.Vector3) => {
      if (orbRigidBodyRef.current) {
        orbRigidBodyRef.current.applyImpulse(force, true);
      }
    },
  }));

  // Initialize chain refs array
  useMemo(() => {
    chainRigidBodyRefs.current = chainMeshes.map(() => null);
  }, [chainMeshes]);

  // Calculate offset position: move orb center outward by radius along normal
  const offsetPosition = useMemo(() => {
    return position.clone().add(normal.clone().multiplyScalar(sphereSize));
  }, [position, normal, sphereSize]);

  // Scale: original orb scale is 0.339, so to get sphereSize radius, scale by sphereSize / 0.8
  const scaleFactor = useMemo(() => {
    return sphereSize / 0.8;
  }, [sphereSize]);

  // Calculate chain position: at the topmost part of the orb (center + normal * radius)
  const chainBaseOffset = useMemo(() => {
    return normal.clone().multiplyScalar(sphereSize);
  }, [normal, sphereSize]);

  // Calculate stacked chain positions
  const chainPositions = useMemo(() => {
    if (chainMeshes.length === 0) return [];
    
    const positions: Array<{ y: number; minY: number; maxY: number }> = [];
    let currentTopY = 0;
    
    chainMeshes.forEach((chainMesh) => {
      // Compute bounding box for this chain mesh
      const geometry = chainMesh.geometry.clone();
      geometry.computeBoundingBox();
      const boundingBox = geometry.boundingBox;
      
      if (boundingBox) {
        const minY = boundingBox.min.y * scaleFactor;
        const maxY = boundingBox.max.y * scaleFactor;
        
        // Position this chain so its bottom (minY) aligns with the top of the previous chain
        const yPosition = currentTopY - minY;
        
        positions.push({
          y: yPosition,
          minY: minY,
          maxY: maxY,
        });
        
        // Update currentTopY to the top of this chain
        currentTopY = yPosition + maxY;
      } else {
        positions.push({
          y: currentTopY,
          minY: 0,
          maxY: 0,
        });
      }
    });
    
    return positions;
  }, [chainMeshes, scaleFactor]);

  const orbMaterial = useMemo(() => {
    if (!orbType || !orbMeshes[orbType]) {
      return null;
    }
    const orbMesh = orbMeshes[orbType];
    const mat = orbMesh.material.clone() as THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
    if ('wireframe' in mat) {
      mat.wireframe = true;
    }
    if (transparent || opacity < 1) {
      mat.transparent = true;
      mat.opacity = opacity;
    }
    return mat;
  }, [orbType, orbMeshes, transparent, opacity]);

  // Get orb mesh for anchor calculations (before early return)
  const orbMesh = orbType && orbMeshes[orbType] ? orbMeshes[orbType] : null;

  // Calculate anchor points for joints (before early return)
  const orbAnchor = useMemo(() => {
    if (!orbMesh) return normal.clone().multiplyScalar(sphereSize);
    // Anchor at the top of the orb in local space (along normal direction)
    // The orb is scaled by scaleFactor, so the anchor should be at the top
    // We need to compute the orb's bounding box to find the top point
    const geometry = orbMesh.geometry.clone();
    geometry.computeBoundingBox();
    const bbox = geometry.boundingBox;
    if (bbox) {
      // Top point in local space (scaled)
      const topY = bbox.max.y * scaleFactor;
      return normal.clone().multiplyScalar(topY);
    }
    return normal.clone().multiplyScalar(sphereSize);
  }, [orbMesh, normal, scaleFactor, sphereSize]);

  // Calculate chain anchor points (top and bottom of each chain in local space)
  const chainAnchors = useMemo(() => {
    return chainPositions.map((pos) => {
      const topAnchor = normal.clone().multiplyScalar(pos.maxY);
      const bottomAnchor = normal.clone().multiplyScalar(pos.minY);
      return { top: topAnchor, bottom: bottomAnchor, height: pos.maxY - pos.minY };
    });
  }, [chainPositions, normal]);

  if (!orbType || !orbMeshes[orbType] || !orbMaterial || !orbMesh) {
    return null;
  }

  return (
    <group position={offsetPosition}>
      <RigidBody
        ref={orbRigidBodyRef}
        type="dynamic"
        colliders="hull"
      >
        <mesh
          geometry={orbMesh.geometry}
          material={orbMaterial}
          scale={[scaleFactor, scaleFactor, scaleFactor]}
          castShadow
          receiveShadow
        />
      </RigidBody>
      {/* Render chain group on top of the orb */}
      {chainMeshes.length > 0 && (
        <group position={chainBaseOffset.clone().add(normal.clone().multiplyScalar(chainYOffset))}>
          {chainMeshes.map((chainMesh, chainIndex) => {
            const chainMaterial = chainMesh.material.clone() as THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
            if ('wireframe' in chainMaterial) {
              chainMaterial.wireframe = true;
            }
            if (transparent || opacity < 1) {
              chainMaterial.transparent = true;
              chainMaterial.opacity = opacity;
            }

            const chainPosition = chainPositions[chainIndex];
            const yPosition = chainPosition ? chainPosition.y : 0;
            // Position along the normal direction
            const chainOffset = normal.clone().multiplyScalar(yPosition);

            return (
              <RigidBody
                key={chainIndex}
                ref={(rb) => {
                  chainRigidBodyRefs.current[chainIndex] = rb;
                  if (chainIndex < chainRefObjects.length && chainRefObjects[chainIndex]) {
                    chainRefObjects[chainIndex].current = rb;
                  }
                }}
                type="dynamic"
                colliders="hull"
              >
                <mesh
                  geometry={chainMesh.geometry}
                  material={chainMaterial}
                  scale={[scaleFactor, scaleFactor, scaleFactor]}
                  position={chainOffset}
                  castShadow
                  receiveShadow
                />
              </RigidBody>
            );
          })}
        </group>
      )}
      {/* Connect orb to first chain */}
      {chainMeshes.length > 0 && chainAnchors[0] && chainRefObjects[0] && (
        <ChainConnector
          body1={orbRigidBodyRef}
          body2={chainRefObjects[0]}
          anchor1={[orbAnchor.x, orbAnchor.y, orbAnchor.z]}
          anchor2={[chainAnchors[0].bottom.x, chainAnchors[0].bottom.y, chainAnchors[0].bottom.z]}
          length={chainAnchors[0].height || 0.1}
        />
      )}
      {/* Connect chains to each other */}
      {chainMeshes.map((_, chainIndex) => {
        if (
          chainIndex < chainMeshes.length - 1 &&
          chainAnchors[chainIndex] &&
          chainAnchors[chainIndex + 1] &&
          chainRefObjects[chainIndex] &&
          chainRefObjects[chainIndex + 1]
        ) {
          return (
            <ChainConnector
              key={`chain-${chainIndex}`}
              body1={chainRefObjects[chainIndex]}
              body2={chainRefObjects[chainIndex + 1]}
              anchor1={[chainAnchors[chainIndex].top.x, chainAnchors[chainIndex].top.y, chainAnchors[chainIndex].top.z]}
              anchor2={[chainAnchors[chainIndex + 1].bottom.x, chainAnchors[chainIndex + 1].bottom.y, chainAnchors[chainIndex + 1].bottom.z]}
              length={chainAnchors[chainIndex + 1].height || 0.1}
            />
          );
        }
        return null;
      })}
    </group>
  );
});

Sphere.displayName = "Sphere";

