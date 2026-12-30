import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { isCourseSlug } from "./course"
import { listCourses } from "./courseFiles"

const ACTIVE_COURSE_FILE = path.join(process.cwd(), "public", "active-course.json")

const JSON_INDENT = 2

const MISSING_FILE = "ENOENT"

export async function readActiveSlug(): Promise<string | null> {
  try {
    const { slug } = JSON.parse(await readFile(ACTIVE_COURSE_FILE, "utf8")) as { slug?: unknown }
    return typeof slug === "string" && isCourseSlug(slug) ? slug : null
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === MISSING_FILE) return null
    throw error
  }
}

export async function readActiveCourse() {
  const [slug, courses] = await Promise.all([readActiveSlug(), listCourses()])
  return courses.find((saved) => saved.slug === slug)?.course ?? null
}

export async function writeActiveSlug(slug: string) {
  const courses = await listCourses()
  if (!courses.some((saved) => saved.slug === slug)) throw new Error(`${slug} is not saved yet`)
  await writeFile(ACTIVE_COURSE_FILE, `${JSON.stringify({ slug }, null, JSON_INDENT)}\n`)
}
