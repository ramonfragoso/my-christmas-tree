"use client";
import { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { WebGPURenderer } from "three/webgpu";
import { Lights } from "../components/Lights";
import { Sphere, SphereRef } from "../components/Sphere";
import { useOrbMeshes } from "../hooks/useOrbMeshes";
import { OrbType } from "../hooks/useSpheresUI";
import { Physics, RigidBody } from "@react-three/rapier";
import { Environment, OrbitControls } from "@react-three/drei";

function SingleSphereScene({ sphereRef }: { sphereRef: React.RefObject<SphereRef | null> }) {
  const { orbMeshes, chainMeshes } = useOrbMeshes();

  // Default to first available orb type if any exist
  const defaultOrbType: OrbType =
    (Object.keys(orbMeshes)[0] as OrbType) || null;

  // Position sphere at center (0, 0, 0) with upward normal
  const position = new THREE.Vector3(0, 0, 0);
  const normal = new THREE.Vector3(0, 1, 0); // Pointing upward
  const sphereSize = 0.8; // Default sphere size

  if (!defaultOrbType) {
    return null;
  }

  console.log("chains:", chainMeshes);
  return (
    <>
      <Sphere
        ref={sphereRef}
        orbType={defaultOrbType}
        position={position}
        normal={normal}
        sphereSize={sphereSize}
        orbMeshes={orbMeshes}
        chainMeshes={chainMeshes}
      />
      {/* Platform at (0, -1, 0) */}
      <RigidBody type="fixed" position={[0, -1, 0]}>
        <mesh receiveShadow>
          <boxGeometry args={[10, 0.1, 10]} />
          <meshStandardMaterial color="#888888" />
        </mesh>
      </RigidBody>
    </>
  );
}

export default function SpherePage() {
  const sphereRef = useRef<SphereRef>(null);

  const handleApplyForce = () => {
    if (sphereRef.current) {
      const force = new THREE.Vector3(0, 0, 5);
      sphereRef.current.applyForce(force);
    }
  };

  return (
    <div className="w-full h-screen relative">
      <button
        onClick={handleApplyForce}
        className="absolute top-4 left-4 z-10 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
      >
        Apply Force (0, 0, 5)
      </button>
      <Canvas
        shadows
        dpr={[1.0, 2.0]}
        camera={{ position: [0, 0, 5], fov: 45, near: 0.1, far: 500 }}
        gl={async (props) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const renderer = new WebGPURenderer(props as any);
          await renderer.init();
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.outputColorSpace = THREE.SRGBColorSpace;
          return renderer;
        }}
      >
        <Environment preset="studio" background />
        <Lights />
        <Physics gravity={[0, -9.81, 0]}>
          <SingleSphereScene sphereRef={sphereRef} />
        </Physics>
        <OrbitControls
          makeDefault
        />
      </Canvas>
    </div>
  );
}
