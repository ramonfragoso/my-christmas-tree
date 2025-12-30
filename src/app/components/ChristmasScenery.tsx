"use client";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { Fireplace } from "./Fireplace";
import { FivePointStar } from "./FivePointStar";
import { SixPointStar } from "./SixPointStar";
import { Staryu } from "./Staryu";
import { MarioStar } from "./MarioStar";
import { Glass } from "./Glass";
import { Painting } from "./Painting";

export function ChristmasScenery() {
  const { nodes, materials } = useGLTF("/christmas_scenery.glb");

  return (
    <group dispose={null}>
      <group name="scenery">
        <Fireplace/>
        <FivePointStar/>
        <SixPointStar/>
        <Staryu/>
        <MarioStar/>
        <Glass/>
        <Painting/>
        
        {/* Invisible roof plane that casts shadows */}
        <mesh
          position={[0, 9, -4]}
          rotation={[-Math.PI / 2, 0, 0]}
          castShadow
          receiveShadow={false}
        >
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial
            transparent
            opacity={0}
            side={THREE.DoubleSide}
          />
        </mesh>
        
        <mesh
          name="shelf_Baked"
          castShadow
          receiveShadow
          geometry={(nodes.shelf_Baked as THREE.Mesh).geometry}
          material={materials.shelf_Baked}
        />
        <mesh
          name="walls_Baked001"
          castShadow
          receiveShadow
          geometry={(nodes.walls_Baked001 as THREE.Mesh).geometry}
          material={materials['Material.002']}
        />
        <mesh
          name="walls_details001_Baked001"
          castShadow
          receiveShadow
          geometry={(nodes.walls_details001_Baked001 as THREE.Mesh).geometry}
          material={materials['Material.022']}
        />
        <mesh
          name="mat_baked001"
          castShadow
          receiveShadow
          geometry={(nodes.mat_baked001 as THREE.Mesh).geometry}
          material={materials['Material.025']}
        />
        <mesh
          name="trunk_Baked001"
          castShadow
          receiveShadow
          geometry={(nodes.trunk_Baked001 as THREE.Mesh).geometry}
          material={materials.trunk_Baked}
        />
        <mesh
          name="window_Baked001"
          castShadow
          receiveShadow
          geometry={(nodes.window_Baked001 as THREE.Mesh).geometry}
          material={materials['Material.006']}
        />
        <mesh
          name="floor_Baked001"
          castShadow
          receiveShadow
          geometry={(nodes.floor_Baked001 as THREE.Mesh).geometry}
          material={materials['Material.007']}
        />
      </group>
    </group>
  )
}

// Preload the model for better performance
useGLTF.preload("/christmas_scenery.glb");

