"use client";
import { useRef, useMemo } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsType } from "three-stdlib";

interface CameraControllerProps {
  treeHeight: number;
  padding?: number;
  lerpSpeed?: number;
}

export function CameraController({ 
  treeHeight, 
  padding = 1.4,
  lerpSpeed = 0.03,
}: CameraControllerProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsType>(null);
  
  // Store target values for smooth interpolation
  const targetDistance = useRef(20);
  const currentDistance = useRef(10);
  const targetCenter = useRef(new THREE.Vector3(0, 0, 0));
  const isInitialized = useRef(false);

  // Calculate target distance and center based on tree height
  const calculatedTargets = useMemo(() => {
    if (treeHeight <= 0) {
      return null;
    }
    
    const perspectiveCamera = camera as THREE.PerspectiveCamera;
    
    // Calculate the center of the tree (vertical center)
    const treeCenterY = treeHeight / 2;
    
    // Calculate distance needed to fit tree in view
    const fovRad = (perspectiveCamera.fov * Math.PI) / 180;
    const distance = (treeHeight * padding) / (2 * Math.tan(fovRad / 2));
    
    return {
      distance,
      center: new THREE.Vector3(0, treeCenterY, 0),
    };
  }, [treeHeight, padding, camera]);

  // Update target values when calculated targets change
  if (calculatedTargets) {
    targetDistance.current = calculatedTargets.distance;
    targetCenter.current.copy(calculatedTargets.center);
    
    // On first initialization, snap to position immediately
    if (!isInitialized.current) {
      currentDistance.current = calculatedTargets.distance;
      
      // Position camera at initial angle
      const angle = Math.PI / 4;
      const cameraX = calculatedTargets.distance * Math.cos(angle);
      const cameraY = calculatedTargets.center.y + calculatedTargets.distance * Math.sin(angle) * 0.3;
      const cameraZ = calculatedTargets.distance * Math.cos(angle);
      
      camera.position.set(cameraX, cameraY, cameraZ);
      camera.lookAt(calculatedTargets.center);
      
      if (controlsRef.current) {
        controlsRef.current.target.copy(calculatedTargets.center);
        controlsRef.current.update();
      }
      isInitialized.current = true;
    }
  }

  // Smooth camera animation on each frame
  // useFrame(() => {
  //   if (!isInitialized.current || !controlsRef.current) return;
    
  //   // Smoothly lerp the current distance toward target distance
  //   currentDistance.current += (targetDistance.current - currentDistance.current) * lerpSpeed;
    
  //   // Get current direction from target to camera (preserves user's rotation)
  //   const controls = controlsRef.current;
  //   const direction = new THREE.Vector3();
  //   direction.subVectors(camera.position, controls.target).normalize();
    
  //   // Apply the smoothed distance while keeping the rotation direction
  //   const newPosition = new THREE.Vector3();
  //   newPosition.copy(controls.target).addScaledVector(direction, currentDistance.current);
  //   camera.position.copy(newPosition);
    
  //   // Smoothly lerp the orbit center (target)
  //   controls.target.lerp(targetCenter.current, lerpSpeed);
  //   controls.update();
  // });

  return (
    <OrbitControls
      // ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      // minAzimuthAngle={Math.PI/2}
      // maxAzimuthAngle={Math.PI}
      // maxPolarAngle={Math.PI/1.8}
      // minPolarAngle={Math.PI/5}
      makeDefault
    />
  );
}
