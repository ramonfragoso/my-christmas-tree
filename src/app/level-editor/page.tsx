import { notFound } from "next/navigation"
import { CourseEditor } from "@/courseEditor/CourseEditor"
import { listCourses } from "@/courses/courseFiles"
import { listSceneAssets } from "@/loading/sceneAssets"

export default async function CourseEditorPage() {
  if (process.env.NODE_ENV !== "development") notFound()
  const [assets, courses] = await Promise.all([listSceneAssets(), listCourses()])
  return <CourseEditor assets={assets} courses={courses} />
}
