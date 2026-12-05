const unsavedFolders = new Set<string>()

export function leaveUnsaved(...folderPaths: string[]) {
  for (const folderPath of folderPaths) unsavedFolders.add(folderPath)
}

export function isLeftUnsaved(path: string) {
  for (const folderPath of unsavedFolders) {
    if (path.startsWith(`${folderPath}.`)) return true
  }
  return false
}
