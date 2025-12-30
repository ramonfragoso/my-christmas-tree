"use client";
import { useRef, useMemo } from "react";
import { useHelper } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDebugUI } from "../hooks/useDebugUI";

export function Lights() {
  const { lighting } = useDebugUI();
  const {
    ambientIntensity,
    directionalIntensity,
    directionalPosition,
    directionalColor,
    pointIntensity,
    pointPosition,
    pointColor,
    rotatingLightColor,
    pointLight1Intensity,
    pointLight1Color,
    pointLight3Intensity,
    pointLight3Color,
    pointLightAnimationRange,
    pointLightAnimationVelocity,
    showHelpers,
  } = lighting;

  const directionalLightRef = useRef<THREE.DirectionalLight>(null!);
  const pointLightRef = useRef<THREE.PointLight>(null!);
  const rotatingLightRef = useRef<THREE.PointLight>(null!);
  const pointLight1Ref = useRef<THREE.PointLight>(null!);
  const pointLight3Ref = useRef<THREE.PointLight>(null!);
  
  // Store initial base Y positions for animation
  const baseY1 = useMemo(() => pointPosition[1], [pointPosition]);
  const baseY2 = useMemo(() => 3, []); // Base Y for pointLight1Ref (from position [-5, 3, -1])
  
  // Animation for point lights - vertical movement
  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    
    // Animate pointLightRef - moves up and down
    if (pointLightRef.current) {
      const offset = Math.sin(time * pointLightAnimationVelocity) * pointLightAnimationRange;
      const offsetZ = Math.cos(time * pointLightAnimationVelocity) * pointLightAnimationRange * 0.5;
      pointLightRef.current.position.y = baseY1 + offset;
      // Preserve X and Z positions
      pointLightRef.current.position.x = pointPosition[0];
      pointLightRef.current.position.z = offsetZ ;
    }
    
    // Animate pointLight1Ref - moves in opposite direction
    if (pointLight1Ref.current) {
      const offset = Math.sin(time * pointLightAnimationVelocity + Math.PI) * pointLightAnimationRange; // + Math.PI for opposite phase
      const offsetZ2 = Math.cos(time * pointLightAnimationVelocity * 0.8) * pointLightAnimationRange * 0.5;
      pointLight1Ref.current.position.y = baseY2 + offset;
      // Preserve X and Z positions
      pointLight1Ref.current.position.x = -5;
      pointLight1Ref.current.position.z = offsetZ2;
    }
  });

  useHelper(
    showHelpers ? directionalLightRef : null,
    THREE.DirectionalLightHelper,
    1,
    directionalColor
  );
  useHelper(
    showHelpers ? pointLightRef : null,
    THREE.PointLightHelper,
    0.5,
    pointColor
  );
  useHelper(
    showHelpers ? rotatingLightRef : null,
    THREE.PointLightHelper,
    0.5,
    rotatingLightColor
  );
  useHelper(
    showHelpers ? pointLight1Ref : null,
    THREE.PointLightHelper,
    0.5,
    pointLight1Color
  );
  useHelper(
    showHelpers ? pointLight3Ref : null,
    THREE.PointLightHelper,
    0.5,
    pointLight3Color
  );

  return (
    <>
      <ambientLight intensity={ambientIntensity} />

      <directionalLight
        ref={directionalLightRef}
        position={directionalPosition as [number, number, number]}
        intensity={directionalIntensity}
        color={directionalColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      <pointLight
        ref={pointLightRef}
        position={pointPosition as [number, number, number]}
        intensity={pointIntensity}
        color={pointColor}
      />
      {/* <pointLight
        ref={rotatingLightRef}
        intensity={rotatingLightIntensity}
        color={rotatingLightColor}
      /> */}
      <pointLight
        ref={pointLight1Ref}
        position={[-5, 3, -1]}
        intensity={pointLight1Intensity}
        color={pointLight1Color}
      />
      <pointLight
        ref={pointLight3Ref}
        position={[5, 10, -4]}
        intensity={pointLight3Intensity}
        color={pointLight3Color}
      />
    </>
  );
}
