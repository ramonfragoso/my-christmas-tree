import { isCourseSlug, parseCourse } from "@/courses/course"
import { writeCourse } from "@/courses/courseFiles"

type CourseRoute = { params: Promise<{ slug: string }> }

const BAD_SLUG = "A Course file name is lowercase letters, digits and dashes"

export const dynamic = "force-dynamic"

export async function PUT(request: Request, { params }: CourseRoute) {
  if (process.env.NODE_ENV !== "development") {
    return new Response("Saving Courses only works under npm run dev", { status: 403 })
  }

  const { slug } = await params
  if (!isCourseSlug(slug)) return new Response(BAD_SLUG, { status: 400 })

  try {
    const course = parseCourse(await request.json())
    await writeCourse(slug, course)
  } catch (error) {
    return new Response(error instanceof Error ? error.message : String(error), { status: 400 })
  }
  return new Response(null, { status: 204 })
}
