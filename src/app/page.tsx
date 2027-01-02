import { readActiveCourse } from "@/courses/activeCourse"
import { courseVersion } from "@/courses/courseVersion"
import { listSceneAssets } from "@/loading/sceneAssets"
import { Customizer } from "@/world/Customizer"

export default async function HomePage() {
  const [assets, course] = await Promise.all([listSceneAssets(), readActiveCourse()])
  return (
    <Customizer
      assets={assets}
      course={course}
      courseVersion={course ? courseVersion(course) : ""}
    />
  )
}
