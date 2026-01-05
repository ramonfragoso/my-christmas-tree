import { useControls } from "leva";

export const useDebugUI = () => {
  const lightingControls = useControls(
    "Lighting",
    {
      ambientIntensity: { value: 1.27, min: 0, max: 10, step: 0.01 },
      directionalIntensity: { value: 9.6, min: 0, max: 10, step: 0.1 },
      directionalPosition: { value: [0, 10, 8], step: 0.5 },
      directionalColor: "#00ffef",
      pointIntensity: { value: 54.6, min: 0, max: 200, step: 0.1 },
      pointPosition: { value: [-5.0, 2.0, 0.29], step: 0.01 },
      pointColor: "#f27f00",
      rotatingLightIntensity: { value: 200.0, min: 0, max: 200, step: 0.1 },
      rotatingLightColor: "#834222",
      pointLight1Intensity: { value: 35.4, min: 0, max: 50, step: 0.1 },
      pointLight1Color: "#c10202",
      pointLight3Intensity: { value: 33.4, min: 0, max: 50, step: 0.1 },
      pointLight3Color: "#cb8d3e",
      pointLightAnimationRange: { value: 0.98, min: 0, max: 2, step: 0.01 },
      pointLightAnimationVelocity: { value: 2, min: 0, max: 50, step: 0.01 },
      showHelpers: false,
    },
    { collapsed: true }
  );

  const modelControls = useControls(
    "Model",
    {
      position: { value: [0, 0, 0], step: 0.1 },
      scale: { value: [1, 1, 1], min: 0.1, max: 3, step: 0.1 },
      rotation: { value: [0, 0, 0], step: 0.1 },
      autoRotate: false,
      rotationSpeed: { value: 0.005, min: 0, max: 0.02, step: 0.001 },
    },
    { collapsed: true }
  );

  const orbControls = useControls(
    "Orb Material",
    {
      transparent: false,
      opacity: { value: 1, min: 0, max: 1, step: 0.01 },
      color: "#ffffff",
      emissive: "#000000",
      roughness: { value: 0.5, min: 0, max: 1, step: 0.01 },
      metalness: { value: 0, min: 0, max: 1, step: 0.01 },
      ior: { value: 1.5, min: 1, max: 2.333, step: 0.01 },
      reflectivity: { value: 0.5, min: 0, max: 1, step: 0.01 },
      iridescence: { value: 0, min: 0, max: 1, step: 0.01 },
      iridescenceIOR: { value: 1.3, min: 1, max: 2.333, step: 0.01 },
      sheen: { value: 0, min: 0, max: 1, step: 0.01 },
      sheenColor: "#ffffff",
      sheenRoughness: { value: 0.2, min: 0, max: 1, step: 0.01 },
      clearcoat: { value: 0, min: 0, max: 1, step: 0.01 },
      clearcoatRoughness: { value: 0, min: 0, max: 1, step: 0.01 },
      specularIntensity: { value: 1, min: 0, max: 2, step: 0.01 },
      specularColor: "#ffffff",
      flatShading: false,
    },
    { collapsed: true }
  );

  const treeTextureControls = useControls(
    "Tree Material",
    {
      transparent: false,
      opacity: { value: 1, min: 0, max: 1, step: 0.01 },
      color: "#ffffff",
      emissive: "#012404",
      roughness: { value: 0.7, min: 0, max: 1, step: 0.01 },
      metalness: { value: 0.51, min: 0, max: 1, step: 0.01 },
      ior: { value: 1.65, min: 1, max: 2.333, step: 0.01 },
      reflectivity: { value: 0.26, min: 0, max: 1, step: 0.01 },
      iridescence: { value: 0.43, min: 0, max: 1, step: 0.01 },
      iridescenceIOR: { value: 2.15, min: 1, max: 2.333, step: 0.01 },
      sheen: { value: 0.1, min: 0, max: 1, step: 0.01 },
      sheenColor: "#d8e21c",
      sheenRoughness: { value: 0.21, min: 0, max: 1, step: 0.01 },
      clearcoat: { value: 0, min: 0, max: 1, step: 0.01 },
      clearcoatRoughness: { value: 0, min: 0, max: 1, step: 0.01 },
      specularIntensity: { value: 1.62, min: 0, max: 2, step: 0.01 },
      specularColor: "#ffffff",
      flatShading: false,
      displacementScale: { value: 0.21, min: -1, max: 1, step: 0.0001 },
      normalScale: { value: 1.0, min: 0, max: 2, step: 0.01 },
      aoMapIntensity: { value: 2.0, min: 0, max: 2, step: 0.01 },
      repeatX: { value: 10.0, min: 0.1, max: 10, step: 0.1 },
      repeatY: { value: 10.0, min: 0.1, max: 10, step: 0.1 },
      mapScale: { value: 1, min: 0.1, max: 10, step: 0.1 },
      colorMapScale: { value: 1, min: 0.1, max: 10, step: 0.1 },
      normalMapScale: { value: 1, min: 0.1, max: 10, step: 0.1 },
      aoMapScale: { value: 1, min: 0.1, max: 10, step: 0.1 },
      roughnessMapScale: { value: 1, min: 0.1, max: 10, step: 0.1 },
      displacementMapScale: { value: 0.0, min: -10, max: 10, step: 0.01 },
    },
    { collapsed: true }
  );

  const glassControls = useControls(
    "Glass Material",
    {
      transparent: true,
      opacity: { value: 0.05, min: 0, max: 1, step: 0.01 },
      color: "#ffffff",
      emissive: "#97f3ff",
      emissiveIntensity: { value: 3.06, min: 0, max: 5, step: 0.01 },
      roughness: { value: 0.1, min: 0, max: 1, step: 0.01 },
      metalness: { value: 0.1, min: 0, max: 1, step: 0.01 },
      ior: { value: 1.5, min: 1, max: 2.333, step: 0.01 },
      reflectivity: { value: 0.16, min: 0, max: 1, step: 0.01 },
      transmission: { value: 0.62, min: 0, max: 1, step: 0.01 },
      thickness: { value: 0.11, min: 0, max: 5, step: 0.01 },
      clearcoat: { value: 1, min: 0, max: 1, step: 0.01 },
      clearcoatRoughness: { value: 0.1, min: 0, max: 1, step: 0.01 },
      specularIntensity: { value: 1, min: 0, max: 2, step: 0.01 },
      specularColor: "#ffffff",
    },
    { collapsed: true }
  );

  const [clickSphereControls, setClickSpheres] = useControls(
    "Click Spheres",
    () => ({
      sphereSize: { value: 0.1, min: 0.01, max: 1, step: 0.01 },
      sphereColor: "#ff0000",
      placementMode: false,
      clearSpheres: false,
    }),
    { collapsed: true }
  );

  const trunkControls = useControls(
    "Trunk",
    {
      yPosition: { value: 0, min: -5, max: 5, step: 0.01 },
      yScale: { value: 1, min: 0.1, max: 5, step: 0.01 },
      color: "#8B4513",
    },
    { collapsed: true }
  );

  const baseControls = useControls(
    "Base",
    {
      xzScale: { value: 1, min: 0.1, max: 5, step: 0.01 },
      color: "#654321",
    },
    { collapsed: true }
  );

  const fireControls = useControls(
    "Fire",
    {
      emissive: "#580000",
      emissiveIntensity: { value: 4.9, min: 0, max: 10, step: 0.1 },
    },
    { collapsed: true }
  );

  const [starsControls, setStars] = useControls(
    "Stars",
    () => ({
      yPosition: { value: 6.54, min: 0, max: 10, step: 0.01 },
      showFivePointStar: true,
      fivePointStarColor: "#FFD700",
      showSixPointStar: false,
      sixPointStarColor: "#FFD700",
      showStaryu: false,
      staryuColor: "#FFD700",
      showMarioStar: false,
      marioStarColor: "#FFD700",
    }),
    // { collapsed: true }
  );

  const [treeControls, setTree] = useControls(
    "Tree",
    () => ({
      levels: { value: 3, min: 3, step: 1 },
    }),
    { collapsed: true }
  );

  const ssaoControls = useControls(
    "SSAO",
    {
      blendFunction: {
        value: "MULTIPLY",
        options: [
          "SKIP",
          "SET",
          "ADD",
          "ALPHA",
          "AVERAGE",
          "COLOR",
          "COLOR_BURN",
          "COLOR_DODGE",
          "DARKEN",
          "DIFFERENCE",
          "DIVIDE",
          "EXCLUSION",
          "LIGHTEN",
          "MULTIPLY",
          "NEGATION",
          "NORMAL",
          "OVERLAY",
          "REFLECT",
          "SCREEN",
          "SOFT_LIGHT",
          "SUBTRACT",
        ],
      },
      samples: { value: 30, min: 1, max: 64, step: 1 },
      rings: { value: 4, min: 1, max: 10, step: 1 },
      distanceThreshold: { value: 1.0, min: 0, max: 1, step: 0.01 },
      distanceFalloff: { value: 0.0, min: 0, max: 1, step: 0.01 },
      rangeThreshold: { value: 0.5, min: 0, max: 1, step: 0.01 },
      rangeFalloff: { value: 0.1, min: 0, max: 1, step: 0.01 },
      luminanceInfluence: { value: 0.9, min: 0, max: 1, step: 0.01 },
      radius: { value: 20, min: 1, max: 100, step: 1 },
      intensity: { value: 1.0, min: 0, max: 2, step: 0.01 },
      bias: { value: 0.5, min: 0, max: 1, step: 0.01 },
      fade: { value: 0.01, min: 0, max: 0.1, step: 0.001 },
      color: "#000000",
      distanceScaling: true,
      depthAwareUpsampling: true,
      resolutionScale: { value: 1.0, min: 0.1, max: 2, step: 0.1 },
    },
    { collapsed: true }
  );

  return {
    lighting: lightingControls,
    model: modelControls,
    orb: orbControls,
    treeTexture: treeTextureControls,
    glass: glassControls,
    clickSpheres: clickSphereControls,
    setClickSpheres,
    trunk: trunkControls,
    base: baseControls,
    fire: fireControls,
    stars: starsControls,
    setStars,
    tree: treeControls,
    setTree,
    ssao: ssaoControls,
  };
};
