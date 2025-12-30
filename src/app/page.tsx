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
import { Bloom } from "@react-three/postprocessing";
import { KernelSize, Resolution } from "postprocessing";

// function WebGPUEnvironment() {
//   const { scene, gl } = useThree();

//   useEffect(() => {
//     const loader = new RGBELoader();
//     loader.load("/envmap/snowy_park_01_1k.hdr", (texture) => {
//       // Set texture mapping for equirectangular HDR
//       texture.mapping = THREE.EquirectangularReflectionMapping;

//       // For WebGPU, use texture directly as environment map
//       // PMREMGenerator is primarily for WebGL optimization
//       scene.background = texture;
//       scene.environment = texture;
//     });
//   }, [scene, gl]);

//   return null;
// }

export default function Home() {
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const treeRef = useRef<THREE.Group | null>(null);
  const [treeHeight, setTreeHeight] = useState(0);
  const [treeLevelsHeight, setTreeLevelsHeight] = useState(0);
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
      <Menu />
      <div className="z-50 absolute overflow-auto top-1 right-1 rounded-md max-w-[370px] max-h-full ">
        <Leva fill />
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
        {/* <WebGPUEnvironment /> */}
        <Lights />
        {/* <ModelControls /> */}
        <CameraController treeHeight={treeHeight} />
        <ChristmasTree 
          onTreeHeightChange={handleTreeHeightChange}
          onTreeLevelsHeightChange={handleTreeLevelsHeightChange}
          treeRef={treeRef}
        />
        <ChristmasScenery />
        <Bloom
          intensity={10.0} // The bloom intensity.
          blurPass={undefined} // A blur pass.
          kernelSize={KernelSize.LARGE} // blur kernel size
          luminanceThreshold={0.9} // luminance threshold. Raise this value to mask out darker elements in the scene.
          luminanceSmoothing={0.025} // smoothness of the luminance threshold. Range is [0, 1]
          mipmapBlur={false} // Enables or disables mipmap blur.
          resolutionX={Resolution.AUTO_SIZE} // The horizontal resolution.
          resolutionY={Resolution.AUTO_SIZE} // The vertical resolution.
        />
        {/* <RandomOrbs /> */}
      </Canvas>
    </div>
  );
}
