import type { NextConfig } from "next"

const COURSE_FILES = ["./public/active-course.json", "./public/courses/*.json"]

const FILES_READ_BY_ROUTES = { "/api/trials/*": COURSE_FILES }

const nextConfig: NextConfig = { outputFileTracingIncludes: FILES_READ_BY_ROUTES }

export default nextConfig
