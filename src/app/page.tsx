"use client";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { WebGPURenderer } from "three/webgpu";
import { useRef, useState, useCallback } from "react";
import { useDebugUI } from "./hooks/useDebugUI";
import { useStarsPosition } from "./hooks/useStarsPosition";
import { Leva } from "leva";
import { Lights } from "./components/Lights";
import { ChristmasTree } from "./components/ChristmasTree";
import { CameraController } from "./components/CameraController";
import { ChristmasScenery } from "./components/ChristmasScenery";
import { Menu } from "./components/UI/Menu";
import { Environment } from "@react-three/drei";
import { LoadingScreen } from "./components/UI/LoadingScreen";

export default function Home() {
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const treeRef = useRef<THREE.Group | null>(null);
  const [treeHeight, setTreeHeight] = useState(0);
  const [, setTreeLevelsHeight] = useState(0);
  useDebugUI();
  useStarsPosition(treeRef);

  const handleTreeHeightChange = useCallback((height: number) => {
    setTreeHeight(height);
  }, []);

  const handleTreeLevelsHeightChange = useCallback((height: number) => {
    setTreeLevelsHeight(height);
  }, []);

  return (
    <div className="w-full h-screen">
      <LoadingScreen />
      <Menu />
      <div className="z-50 absolute overflow-auto top-1 right-1 rounded-md max-w-[370px] max-h-full ">
        <Leva hidden fill />
      </div>

      <Canvas
        shadows
        dpr={[1.0, 2.0]}
        camera={{ position: [5, 5, 5], fov: 45, near: 0.1, far: 500 }}
        gl={async (props) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const renderer = new WebGPURenderer(props as any);
          await renderer.init();
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.outputColorSpace = THREE.SRGBColorSpace;
          return renderer;
        }}
        onCreated={({ camera }) => {
          cameraRef.current = camera as THREE.PerspectiveCamera;
        }}
      >
        <Environment preset="night" />
        <Lights />
        <CameraController treeHeight={treeHeight} />
        <ChristmasTree 
          onTreeHeightChange={handleTreeHeightChange}
          onTreeLevelsHeightChange={handleTreeLevelsHeightChange}
          treeRef={treeRef}
        />
        <ChristmasScenery />
      </Canvas>
    </div>
  );
}
