import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useLoader } from "@react-three/fiber";

interface OrbProps {
  position?: [number, number, number];
  scale?: [number, number, number];
  rotation?: [number, number, number];
  autoRotate?: boolean;
  rotationSpeed?: number;
  transparent?: boolean;
  opacity?: number;
  color?: string;
  emissive?: string;
  roughness?: number;
  metalness?: number;
  ior?: number;
  reflectivity?: number;
  iridescence?: number;
  iridescenceIOR?: number;
  sheen?: number;
  sheenColor?: string;
  sheenRoughness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  specularIntensity?: number;
  specularColor?: string;
  flatShading?: boolean;
  displacementScale?: number;
  normalScale?: number;
  aoMapIntensity?: number;
}

export function Orb({
  position = [0, 0, 0],
  scale = [1,1,1],
  rotation = [0, 0, 0],
  autoRotate = false,
  rotationSpeed = 0.01,
  transparent = false,
  opacity = 1,
  color = "#ffffff",
  emissive = "#000000",
  roughness = 0.5,
  metalness = 0,
  ior = 1.5,
  reflectivity = 0.5,
  iridescence = 0,
  iridescenceIOR = 1.3,
  sheen = 0,
  sheenColor = "#ffffff",
  sheenRoughness = 0.2,
  clearcoat = 0,
  clearcoatRoughness = 0,
  specularIntensity = 1,
  specularColor = "#ffffff",
  flatShading = false,
  displacementScale = 0.01,
  normalScale = 1,
  aoMapIntensity = 1,
}: OrbProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  // Load texture maps
  const [colorMap, heightMap, normalMap, aoMap, roughnessMap] = useLoader(
    THREE.TextureLoader,
    [
      "alien/Alien_flesh_002_COLOR.jpg",
      "alien/Alien_flesh_002_DISP.png",
      "alien/Alien_flesh_002_NRM.jpg",
      "alien/Alien_flesh_002_OCC.jpg",
      "alien/Alien_flesh_002_SPEC.jpg",
    ]
    // [
    //   "wood_tiles/Stylized_Wood_Tiles_002_basecolor.png",
    //   "wood_tiles/Stylized_Wood_Tiles_002_height.png",
    //   "wood_tiles/Stylized_Wood_Tiles_002_normal.png",
    //   "wood_tiles/Stylized_Wood_Tiles_002_ambientOcclusion.png",
    //   "wood_tiles/Stylized_Wood_Tiles_002_roughness.png",
    // ]
    // [
    //   "grass/Grass_002_COLOR.jpg",
    //   "grass/Grass_002_DISP.png",
    //   "grass/Grass_002_NRM.jpg",
    //   "grass/Grass_002_OCC.jpg",
    //   "grass/Grass_002_SPEC.jpg",
    // ]
    // [
    //   "woodcarving/Wood_Carved_Lattice_Panels_001_basecolor.png",
    //   "woodcarving/Wood_Carved_Lattice_Panels_001_height.png",
    //   "woodcarving/Wood_Carved_Lattice_Panels_001_normal.png",
    //   "woodcarving/Wood_Carved_Lattice_Panels_001_ambientOcclusion.png",
    //   "woodcarving/Wood_Carved_Lattice_Panels_001_roughness.png",
    // ]
    // [
    //   "blocks/Blocks_001_COLOR_A.jpg",
    //   "blocks/Blocks_001_DISP.png",
    //   "blocks/Blocks_001_NORM.jpg",
    //   "blocks/Blocks_001_OCC.jpg",
    //   "blocks/Blocks_001_ROUGH.jpg",
    // ]
    // [
    //   "/Fabric_Denim_Patch_001_ambientOcclusion.png",
    //   "/Fabric_Denim_Patch_001_basecolor.png",
    //   "/Fabric_Denim_Patch_001_height.png",
    //   "/Fabric_Denim_Patch_001_normal.png",
    //   "/Fabric_Denim_Patch_001_roughness.png",
    // ]
  );

  // Configure texture properties
  aoMap.wrapS = aoMap.wrapT = THREE.RepeatWrapping;
  colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping;
  heightMap.wrapS = heightMap.wrapT = THREE.RepeatWrapping;
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  // Create normal scale vector
  const normalScaleVector = useMemo(
    () => new THREE.Vector2(normalScale, normalScale),
    [normalScale]
  );

  useFrame(() => {
    if (meshRef.current && autoRotate) {
      meshRef.current.rotation.y += rotationSpeed;
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      scale={scale}
      rotation={rotation}
      receiveShadow
      castShadow
    >
      <sphereGeometry args={[1, 512,512]} />
      <meshPhysicalMaterial
        map={colorMap}
        aoMap={aoMap}
        aoMapIntensity={aoMapIntensity}
        normalMap={normalMap}
        normalScale={normalScaleVector}
        roughnessMap={roughnessMap}
        displacementMap={heightMap}
        displacementScale={displacementScale}
        transparent={transparent}
        opacity={opacity}
        color={color}
        emissive={emissive}
        roughness={roughness}
        metalness={metalness}
        ior={ior}
        reflectivity={reflectivity}
        iridescence={iridescence}
        iridescenceIOR={iridescenceIOR}
        sheen={sheen}
        sheenColor={sheenColor}
        sheenRoughness={sheenRoughness}
        clearcoat={clearcoat}
        clearcoatRoughness={clearcoatRoughness}
        specularIntensity={specularIntensity}
        specularColor={specularColor}
        flatShading={flatShading}
      />
    </mesh>
  );
}
