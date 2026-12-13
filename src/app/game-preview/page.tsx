import { notFound } from "next/navigation"
import { listCourses } from "@/courses/courseFiles"
import { GamePreview } from "@/gamePreview/GamePreview"
import { listSceneAssets } from "@/loading/sceneAssets"

const PREVIEW_COURSE_SLUG = "playtest-course"

export default async function GamePreviewPage() {
  const [assets, courses] = await Promise.all([listSceneAssets(), listCourses()])
  const preview = courses.find(({ slug }) => slug === PREVIEW_COURSE_SLUG)
  if (!preview) notFound()

  return <GamePreview assets={assets} course={preview.course} />
}
