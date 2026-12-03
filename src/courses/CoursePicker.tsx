import { Button } from "@/menu/Button"
import type { SavedCourse } from "./course"
import { playCourse } from "./chosenCourse"

type CoursePickerProps = {
  courses: readonly SavedCourse[]
  onStart: () => void
}

export function CoursePicker({ courses, onStart }: CoursePickerProps) {
  return (
    <>
      <h2 className="text-center text-3xl font-bold text-white">Ready to Customize!</h2>
      <Button variant="primary" size="lg" onClick={onStart} className="min-w-[200px]">
        Customize Tree
      </Button>
      {courses.length > 0 && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-center text-white/80">Or play a Course</p>
          <div className="flex flex-wrap justify-center gap-2">
            {courses.map(({ slug, course }) => (
              <Button
                key={slug}
                variant="secondary"
                onClick={() => {
                  playCourse(course)
                  onStart()
                }}
              >
                {course.name}
              </Button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
