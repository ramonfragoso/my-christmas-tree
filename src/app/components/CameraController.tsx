"use client";
import { useRef, useMemo, useEffect } from "react";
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
  const baseDistance = useRef(20); // Base distance calculated from tree height
  const currentDistance = useRef(10);
  const targetCenter = useRef(new THREE.Vector3(0, 0, 0));
  const isInitialized = useRef(false);
  
  // Track user's zoom multiplier (ratio of current distance to base distance)
  // This allows manual zoom to work relative to the base zoom level
  const zoomMultiplier = useRef(1.0);
  const previousBaseDistance = useRef(20);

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
  useEffect(() => {
    if (!calculatedTargets) return;
    
    // When base distance changes (tree level change), preserve the zoom multiplier
    // by adjusting it to maintain the same visual zoom level
    if (isInitialized.current && previousBaseDistance.current !== calculatedTargets.distance) {
      // Calculate what the zoom multiplier should be to maintain current visual distance
      const currentVisualDistance = currentDistance.current;
      zoomMultiplier.current = currentVisualDistance / calculatedTargets.distance;
      
      // Clamp zoom multiplier to reasonable bounds (0.3x to 3x)
      zoomMultiplier.current = Math.max(0.3, Math.min(3.0, zoomMultiplier.current));
    }
    
    previousBaseDistance.current = calculatedTargets.distance;
    baseDistance.current = calculatedTargets.distance;
    targetCenter.current.copy(calculatedTargets.center);
    
    // On first initialization, snap to position immediately
    if (!isInitialized.current) {
      currentDistance.current = calculatedTargets.distance;
      zoomMultiplier.current = 1.0;
      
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
  }, [calculatedTargets, camera]);

  useFrame(() => {
    if (!isInitialized.current || !controlsRef.current) return;
    
    const controls = controlsRef.current;
    
    // Update OrbitControls first to let it apply any pending zoom/rotation changes
    controls.update();
    
    // Get the distance that OrbitControls has set (after its update)
    // This reflects user zoom input
    const controlsDistance = controls.getDistance();
    const expectedDistance = baseDistance.current * zoomMultiplier.current;
    
    // If OrbitControls distance differs significantly from our expected distance,
    // it means the user is manually zooming - update the zoom multiplier
    const distanceDiff = Math.abs(controlsDistance - expectedDistance);
    if (distanceDiff > 0.1) {
      // User is zooming - update multiplier based on OrbitControls' distance
      zoomMultiplier.current = controlsDistance / baseDistance.current;
      // Clamp zoom multiplier to reasonable bounds (0.3x to 3x)
      zoomMultiplier.current = Math.max(0.3, Math.min(3.0, zoomMultiplier.current));
      // Update currentDistance to match immediately when user zooms
      currentDistance.current = controlsDistance;
    }
    
    // Calculate target distance with zoom multiplier applied
    const targetDistanceWithZoom = baseDistance.current * zoomMultiplier.current;
    
    // Smoothly lerp the current distance toward target distance (with zoom)
    currentDistance.current += (targetDistanceWithZoom - currentDistance.current) * lerpSpeed;
    
    // Get current direction from target to camera (preserves user's rotation)
    const direction = new THREE.Vector3();
    direction.subVectors(camera.position, controls.target).normalize();
    
    // Apply the smoothed distance while keeping the rotation direction
    const newPosition = new THREE.Vector3();
    newPosition.copy(controls.target).addScaledVector(direction, currentDistance.current);
    camera.position.copy(newPosition);
    
    // Smoothly lerp the orbit center (target)
    controls.target.lerp(targetCenter.current, lerpSpeed);
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minAzimuthAngle={Math.PI/2}
      maxAzimuthAngle={Math.PI}
      maxPolarAngle={Math.PI/1.8}
      minPolarAngle={Math.PI/5}
      makeDefault
    />
  );
}
