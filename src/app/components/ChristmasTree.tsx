"use client";
import { useRef, useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { useDebugUI } from "../hooks/useDebugUI";
import { Spheres } from "./Spheres";
import { Base } from "./Base";

interface ChristmasTreeProps {
  onTreeHeightChange?: (height: number) => void;
  onTreeLevelsHeightChange?: (height: number) => void;
  treeRef?: React.RefObject<THREE.Group | null>;
}

export function ChristmasTree({ 
  onTreeHeightChange,
  onTreeLevelsHeightChange,
  treeRef: externalTreeRef,
}: ChristmasTreeProps) {
  const { scene } = useGLTF("/christmas_tree.glb");
  const { scene: sceneryScene } = useGLTF("/christmas_scenery.glb");
  const internalTreeRef = useRef<THREE.Group>(null);
  const modelRef = internalTreeRef;
  
  // Sync external ref with internal ref
  useEffect(() => {
    if (externalTreeRef && internalTreeRef.current) {
      (externalTreeRef as React.MutableRefObject<THREE.Group | null>).current = internalTreeRef.current;
    }
  }, [externalTreeRef]);
  const { treeTexture, model, tree } = useDebugUI();
  
  // Use levels from debug UI, clamped to minimum of 3
  const clampedLevels = Math.max(3, tree.levels);
  
  // Persist rotation Y values for each level index
  const rotationsRef = useRef<Map<number, number>>(new Map());

  const [colorMap, heightMap, normalMap, aoMap, roughnessMap] = useLoader(
    THREE.TextureLoader,
    [
      "alien/Alien_flesh_002_COLOR.jpg",
      "alien/Alien_flesh_002_DISP.png",
      "alien/Alien_flesh_002_NRM.jpg",
      "alien/Alien_flesh_002_OCC.jpg",
      "alien/Alien_flesh_002_SPEC.jpg",
    ]
  );

  aoMap.wrapS = aoMap.wrapT = THREE.RepeatWrapping;
  colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping;
  heightMap.wrapS = heightMap.wrapT = THREE.RepeatWrapping;
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  
  heightMap.center.set(0.5, 0.5);

  useEffect(() => {
    const baseRepeatX = treeTexture.repeatX / treeTexture.mapScale;
    const baseRepeatY = treeTexture.repeatY / treeTexture.mapScale;
    
    const colorRepeatX = baseRepeatX / treeTexture.colorMapScale;
    const colorRepeatY = baseRepeatY / treeTexture.colorMapScale;
    const aoRepeatX = baseRepeatX / treeTexture.aoMapScale;
    const aoRepeatY = baseRepeatY / treeTexture.aoMapScale;
    const displacementRepeatX = baseRepeatX / treeTexture.displacementMapScale;
    const displacementRepeatY = baseRepeatY / treeTexture.displacementMapScale;
    const normalRepeatX = baseRepeatX / treeTexture.normalMapScale;
    const normalRepeatY = baseRepeatY / treeTexture.normalMapScale;
    const roughnessRepeatX = baseRepeatX / treeTexture.roughnessMapScale;
    const roughnessRepeatY = baseRepeatY / treeTexture.roughnessMapScale;
    
    colorMap.repeat.set(colorRepeatX, colorRepeatY);
    aoMap.repeat.set(aoRepeatX, aoRepeatY);
    heightMap.repeat.set(displacementRepeatX, displacementRepeatY);
    normalMap.repeat.set(normalRepeatX, normalRepeatY);
    roughnessMap.repeat.set(roughnessRepeatX, roughnessRepeatY);
    
    // Reset offset to ensure all maps align properly
    colorMap.offset.set(0, 0);
    aoMap.offset.set(0, 0);
    heightMap.offset.set(0, 0);
    normalMap.offset.set(0, 0);
    roughnessMap.offset.set(0, 0);
    
    heightMap.center.set(0.5, 0.5);
    
    colorMap.updateMatrix();
    aoMap.updateMatrix();
    heightMap.updateMatrix();
    normalMap.updateMatrix();
    roughnessMap.updateMatrix();
    
    colorMap.needsUpdate = true;
    aoMap.needsUpdate = true;
    heightMap.needsUpdate = true;
    normalMap.needsUpdate = true;
    roughnessMap.needsUpdate = true;
  }, [
    treeTexture.repeatX,
    treeTexture.repeatY,
    treeTexture.mapScale,
    treeTexture.colorMapScale,
    treeTexture.normalMapScale,
    treeTexture.aoMapScale,
    treeTexture.roughnessMapScale,
    treeTexture.displacementMapScale,
    colorMap,
    aoMap,
    heightMap,
    normalMap,
    roughnessMap,
  ]);

  const normalScaleVector = useMemo(
    () => new THREE.Vector2(treeTexture.normalScale, treeTexture.normalScale),
    [treeTexture.normalScale]
  );

  // Extract the tree_level object from the scene
  const treeLevelObject = useMemo((): THREE.Object3D | null => {
    let treeLevel: THREE.Object3D | null = null;
    scene.traverse((child) => {
      if (child.name.includes("tree_level")) {
        treeLevel = child;
      }
    });
    return treeLevel;
  }, [scene]);

  // Extract the trunk object from scenery to calculate its height
  const trunkHeight = useMemo(() => {
    let trunk: THREE.Object3D | null = null;
    sceneryScene.traverse((child) => {
      if (child.name.includes("trunk")) {
        trunk = child;
      }
    });
    if (!trunk) return 0;
    const box = new THREE.Box3().setFromObject(trunk);
    return box.max.y - box.min.y;
  }, [sceneryScene]);


  // Create material function
  const createMaterial = useMemo(() => {
    return () => new THREE.MeshPhysicalMaterial({
      map: colorMap,
      aoMap: aoMap,
      aoMapIntensity: treeTexture.aoMapIntensity,
      normalMap: normalMap,
      normalScale: normalScaleVector,
      roughnessMap: roughnessMap,
      displacementMap: heightMap,
      displacementScale: treeTexture.displacementScale,
      transparent: treeTexture.transparent,
      opacity: treeTexture.opacity,
      color: treeTexture.color,
      emissive: treeTexture.emissive,
      roughness: treeTexture.roughness,
      metalness: treeTexture.metalness,
      ior: treeTexture.ior,
      reflectivity: treeTexture.reflectivity,
      iridescence: treeTexture.iridescence,
      iridescenceIOR: treeTexture.iridescenceIOR,
      sheen: treeTexture.sheen,
      sheenColor: treeTexture.sheenColor,
      sheenRoughness: treeTexture.sheenRoughness,
      clearcoat: treeTexture.clearcoat,
      clearcoatRoughness: treeTexture.clearcoatRoughness,
      specularIntensity: treeTexture.specularIntensity,
      specularColor: treeTexture.specularColor,
      flatShading: treeTexture.flatShading,
    });
  }, [
    colorMap,
    aoMap,
    treeTexture.aoMapIntensity,
    normalMap,
    normalScaleVector,
    roughnessMap,
    heightMap,
    treeTexture.displacementScale,
    treeTexture.transparent,
    treeTexture.opacity,
    treeTexture.color,
    treeTexture.emissive,
    treeTexture.roughness,
    treeTexture.metalness,
    treeTexture.ior,
    treeTexture.reflectivity,
    treeTexture.iridescence,
    treeTexture.iridescenceIOR,
    treeTexture.sheen,
    treeTexture.sheenColor,
    treeTexture.sheenRoughness,
    treeTexture.clearcoat,
    treeTexture.clearcoatRoughness,
    treeTexture.specularIntensity,
    treeTexture.specularColor,
    treeTexture.flatShading,
  ]);

  const { levelConfigs, totalTreeHeight } = useMemo(() => {
    if (!treeLevelObject) return { levelConfigs: [], totalTreeHeight: 0 };
    
    const configs: Array<{ position: [number, number, number]; scale: number, rotationY: number }> = [];
    let currentY = 0;
    
    const box = new THREE.Box3().setFromObject(treeLevelObject);
    const treeLevelHeight = box.max.y - box.min.y;
    
    for (let i = 0; i < clampedLevels; i++) {
      const scale = Math.pow(.85, i); 
      const levelHeight = (treeLevelHeight/2.3) * scale;
      const position: [number, number, number] = [0, currentY + (levelHeight / 2), 0];
      
      // Get existing rotation or generate a new one for this level index
      if (!rotationsRef.current.has(i)) {
        rotationsRef.current.set(i, Math.random());
      }
      const rotationY = rotationsRef.current.get(i)!;
      
      configs.push({ position, scale, rotationY });
      
      currentY += levelHeight;
    }
    
    // Clean up rotations for levels that no longer exist
    if (rotationsRef.current.size > clampedLevels) {
      for (let i = clampedLevels; i < rotationsRef.current.size; i++) {
        rotationsRef.current.delete(i);
      }
    }
    
    return { levelConfigs: configs, totalTreeHeight: currentY };
  }, [treeLevelObject, clampedLevels]);

  useEffect(() => {
    const fullHeight = totalTreeHeight + trunkHeight;
    if (onTreeHeightChange && fullHeight > 0) {
      onTreeHeightChange(fullHeight);
    }
    if (onTreeLevelsHeightChange && totalTreeHeight > 0) {
      onTreeLevelsHeightChange(totalTreeHeight);
    }
  }, [totalTreeHeight, trunkHeight, onTreeHeightChange, onTreeLevelsHeightChange]);

  useFrame(() => {
    if (modelRef.current && model.autoRotate) {
      modelRef.current.rotation.y += model.rotationSpeed;
    }
  });


  if (!treeLevelObject) {
    return null;
  }

  const treeLevel = treeLevelObject;

  const applyMaterialToObject = (obj: THREE.Object3D) => {
    obj.traverse((child: THREE.Object3D) => {
      if (child instanceof THREE.Mesh) {
        child.material = createMaterial();
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  };

  return (
    <group 
      ref={modelRef}
      position={model.position}
      scale={model.scale}
      rotation={model.rotation}
      receiveShadow
      castShadow
    >
      {/* Render base */}
      <Base />

      {/* Render tree levels */}
      {levelConfigs.map((config, index) => {
        const clonedTreeLevel = treeLevel.clone();
        applyMaterialToObject(clonedTreeLevel);
        
        return (
          <group
            key={index}
            position={config.position}
            scale={[config.scale, config.scale, config.scale]}
            rotation={[0, config.rotationY, 0]}
          >
            <primitive object={clonedTreeLevel} />
          </group>
        );
      })}
      
      <Spheres treeRef={modelRef} />
    </group>
  );
}

// Preload the model for better performance
useGLTF.preload("/christmas_tree.glb");

