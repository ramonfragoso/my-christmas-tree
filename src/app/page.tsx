import { listSceneAssets } from "@/loading/sceneAssets"
import { Customizer } from "@/world/Customizer"

export default async function HomePage() {
  return <Customizer assets={await listSceneAssets()} />
}
