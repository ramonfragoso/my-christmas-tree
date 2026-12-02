import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { NodeIO } from "@gltf-transform/core"
import { ALL_EXTENSIONS, EXTMeshoptCompression, KHRTextureBasisu } from "@gltf-transform/extensions"
import { dedup, prune, quantize, reorder } from "@gltf-transform/functions"
import { MeshoptEncoder } from "meshoptimizer"
import sharp from "sharp"

const UASTC_ENCODING = [
  "--encode",
  "uastc",
  "--uastc-quality",
  "2",
  "--uastc-rdo",
  "--uastc-rdo-l",
  "1",
  "--zstd",
  "18",
]

const ETC1S_ENCODING = ["--encode", "basis-lz", "--qlevel", "255", "--clevel", "4"]

const BLOCK_SIZE = 4

const DIRECTION_ATTRIBUTES = /^(NORMAL|TANGENT)$/

const EXTENSION_BY_MIME = { "image/png": "png", "image/jpeg": "jpg" }

const PROJECT_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..")

const CACHE_DIRECTORY = join(PROJECT_ROOT, "node_modules", ".cache", "compress-model")

const BASIS_SOURCE = join(PROJECT_ROOT, "node_modules", "three", "examples", "jsm", "libs", "basis")

const BASIS_DIRECTORY = join(PROJECT_ROOT, "public", "basis")

const BASIS_FILES = ["basis_transcoder.js", "basis_transcoder.wasm"]

const [inputPath, outputPath] = process.argv.slice(2)

if (!inputPath || !outputPath) {
  console.error("Usage: npm run models:compress -- <input.glb> <output.glb>")
  process.exit(1)
}

await MeshoptEncoder.ready

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder })

const document = await io.read(inputPath)
await document.transform(dedup(), prune())

const workDirectory = mkdtempSync(join(tmpdir(), "compress-model-"))
mkdirSync(CACHE_DIRECTORY, { recursive: true })
try {
  const textures = document.getRoot().listTextures()
  for (const [index, texture] of textures.entries()) {
    console.log(`${index + 1}/${textures.length} ${texture.getName() || texture.getURI()}`)
    await compressTexture(texture, index)
  }
} finally {
  rmSync(workDirectory, { recursive: true, force: true })
}

if (document.getRoot().listTextures().length > 0) {
  document.createExtension(KHRTextureBasisu).setRequired(true)
  installBasisTranscoder()
}
await document.transform(
  reorder({ encoder: MeshoptEncoder }),
  quantize({ pattern: DIRECTION_ATTRIBUTES }),
)
document
  .createExtension(EXTMeshoptCompression)
  .setRequired(true)
  .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER })

const partialPath = `${outputPath}.partial`
writeFileSync(partialPath, await io.writeBinary(document))
renameSync(partialPath, outputPath)
console.log(`${inputPath} → ${outputPath}`)

async function compressTexture(texture, index) {
  const extension = EXTENSION_BY_MIME[texture.getMimeType()]
  if (!extension) return
  const encoding = [...encodingFor(texture), "--generate-mipmap"]
  const cached = join(CACHE_DIRECTORY, `${cacheKey(texture.getImage(), encoding)}.ktx2`)
  if (!existsSync(cached)) {
    const source = join(workDirectory, `${index}.${extension}`)
    const target = join(workDirectory, `${index}.ktx2`)
    writeFileSync(source, await blockAligned(texture.getImage()))
    execFileSync("ktx", ["create", ...encoding, source, target])
    copyFileSync(target, cached)
  }
  texture.setImage(new Uint8Array(readFileSync(cached))).setMimeType("image/ktx2")
}

async function blockAligned(image) {
  const { width, height } = await sharp(image).metadata()
  const alignedWidth = Math.ceil(width / BLOCK_SIZE) * BLOCK_SIZE
  const alignedHeight = Math.ceil(height / BLOCK_SIZE) * BLOCK_SIZE
  if (alignedWidth === width && alignedHeight === height) return image
  return sharp(image)
    .resize(alignedWidth, alignedHeight, { fit: "fill", kernel: "lanczos3" })
    .png()
    .toBuffer()
}

function cacheKey(image, encoding) {
  return createHash("sha256").update(image).update(JSON.stringify(encoding)).digest("hex")
}

function encodingFor(texture) {
  const role = roleOf(texture)
  if (role === "normal") {
    return ["--format", "R8G8B8_UNORM", "--assign-tf", "linear", ...UASTC_ENCODING]
  }
  if (role === "color") {
    const format = hasAlpha(texture) ? "R8G8B8A8_SRGB" : "R8G8B8_SRGB"
    return ["--format", format, ...ETC1S_ENCODING]
  }
  return ["--format", "R8G8B8_UNORM", "--assign-tf", "linear", ...ETC1S_ENCODING]
}

function roleOf(texture) {
  const materials = document.getRoot().listMaterials()
  if (materials.some((material) => material.getNormalTexture() === texture)) return "normal"
  const isColor = materials.some(
    (material) =>
      material.getBaseColorTexture() === texture || material.getEmissiveTexture() === texture,
  )
  return isColor ? "color" : "data"
}

function hasAlpha(texture) {
  return document
    .getRoot()
    .listMaterials()
    .some(
      (material) =>
        material.getBaseColorTexture() === texture && material.getAlphaMode() !== "OPAQUE",
    )
}

function installBasisTranscoder() {
  mkdirSync(BASIS_DIRECTORY, { recursive: true })
  for (const file of BASIS_FILES) {
    const installed = join(BASIS_DIRECTORY, file)
    if (!existsSync(installed)) copyFileSync(join(BASIS_SOURCE, file), installed)
  }
}
