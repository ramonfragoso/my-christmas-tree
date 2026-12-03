import { readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { type Course, isCourseSlug, parseCourse, type SavedCourse } from "./course"
import { formatCourse } from "./courseFormat"

const COURSES_FOLDER = path.join(process.cwd(), "public", "courses")

const COURSE_EXTENSION = ".json"

const MISSING_FOLDER = "ENOENT"

export async function listCourses(): Promise<SavedCourse[]> {
  const files = await courseFileNames()
  const courses = await Promise.all(
    files.map(async (file) => {
      const slug = file.slice(0, -COURSE_EXTENSION.length)
      const text = await readFile(path.join(COURSES_FOLDER, file), "utf8")
      return { slug, course: parseCourse(JSON.parse(text)) }
    }),
  )
  return courses.sort((first, second) => first.course.name.localeCompare(second.course.name))
}

export async function writeCourse(slug: string, course: Course) {
  if (!isCourseSlug(slug)) throw new Error(`${slug} is not a course file name`)
  await writeFile(path.join(COURSES_FOLDER, `${slug}${COURSE_EXTENSION}`), formatCourse(course))
}

async function courseFileNames() {
  try {
    const files = await readdir(COURSES_FOLDER)
    return files.filter(
      (file) =>
        file.endsWith(COURSE_EXTENSION) && isCourseSlug(file.slice(0, -COURSE_EXTENSION.length)),
    )
  } catch (error) {
    if (isMissingFolder(error)) return []
    throw error
  }
}

function isMissingFolder(error: unknown) {
  return error instanceof Error && "code" in error && error.code === MISSING_FOLDER
}
