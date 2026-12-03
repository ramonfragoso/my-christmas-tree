import { listCourses } from "@/courses/courseFiles"
import { listSceneAssets } from "@/loading/sceneAssets"
import { Customizer } from "@/world/Customizer"

export default async function HomePage() {
  const [assets, courses] = await Promise.all([listSceneAssets(), listCourses()])
  return <Customizer assets={assets} courses={courses} />
}
