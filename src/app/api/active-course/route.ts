import { writeActiveSlug } from "@/courses/activeCourse"

export const dynamic = "force-dynamic"

export async function PUT(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return new Response("Choosing the Active Course only works under npm run dev", { status: 403 })
  }

  try {
    const { slug } = (await request.json()) as { slug?: unknown }
    await writeActiveSlug(String(slug))
  } catch (error) {
    return new Response(error instanceof Error ? error.message : String(error), { status: 400 })
  }
  return new Response(null, { status: 204 })
}
