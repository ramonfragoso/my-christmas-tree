import { readdir, stat } from "node:fs/promises"
import path from "node:path"
import type { SceneAsset } from "./downloads"

const PUBLIC_FOLDER = path.join(process.cwd(), "public")

const FIRST_DOWNLOADED_FOLDER = "basis"

const SCENE_ASSET_FOLDERS = [FIRST_DOWNLOADED_FOLDER, "models", "sounds", "textures"]

const MISSING_FOLDER = "ENOENT"

export async function listSceneAssets(): Promise<SceneAsset[]> {
  const listed = await Promise.all(SCENE_ASSET_FOLDERS.map((folder) => filesIn(folder)))
  return listed.flat().sort(downloadOrder)
}

async function filesIn(folder: string): Promise<SceneAsset[]> {
  const entries = await entriesOf(folder)
  const assets = await Promise.all(
    entries.map(async (entry) => {
      const relative = `${folder}/${entry.name}`
      if (entry.isDirectory()) return filesIn(relative)
      const { size } = await stat(path.join(PUBLIC_FOLDER, relative))
      return [{ url: `/${relative}`, bytes: size }]
    }),
  )
  return assets.flat()
}

async function entriesOf(folder: string) {
  try {
    return await readdir(path.join(PUBLIC_FOLDER, folder), { withFileTypes: true })
  } catch (error) {
    if (isMissingFolder(error)) return []
    throw error
  }
}

function isMissingFolder(error: unknown) {
  return error instanceof Error && "code" in error && error.code === MISSING_FOLDER
}

function downloadOrder(first: SceneAsset, second: SceneAsset) {
  const firstEarly = first.url.startsWith(`/${FIRST_DOWNLOADED_FOLDER}/`)
  const secondEarly = second.url.startsWith(`/${FIRST_DOWNLOADED_FOLDER}/`)
  if (firstEarly !== secondEarly) return firstEarly ? -1 : 1
  return second.bytes - first.bytes
}
