const unsavedPaths = new Set<string>()

export function leaveUnsaved(...paths: string[]) {
  for (const path of paths) unsavedPaths.add(path)
}

export function isLeftUnsaved(path: string) {
  for (const unsaved of unsavedPaths) {
    if (path === unsaved || path.startsWith(`${unsaved}.`)) return true
  }
  return false
}
