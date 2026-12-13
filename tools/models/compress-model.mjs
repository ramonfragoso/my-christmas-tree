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
import { parseArgs } from "node:util"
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

const CODECS = { uastc: UASTC_ENCODING, etc1s: ETC1S_ENCODING }

const BLOCK_SIZE = 4

const DIRECTION_ATTRIBUTES = /^(NORMAL|TANGENT)$/

const EXTENSION_BY_MIME = { "image/png": "png", "image/jpeg": "jpg" }

const PROJECT_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..")

const CACHE_DIRECTORY = join(PROJECT_ROOT, "node_modules", ".cache", "compress-model")

const BASIS_SOURCE = join(PROJECT_ROOT, "node_modules", "three", "examples", "jsm", "libs", "basis")

const BASIS_DIRECTORY = join(PROJECT_ROOT, "public", "basis")

const BASIS_FILES = ["basis_transcoder.js", "basis_transcoder.wasm"]

const USAGE =
  "Usage: npm run models:compress -- [--color-uastc] [--data-size <pixels>] [--override <texture>=<uastc|etc1s>@<pixels>]... <input.glb> <output.glb>"

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    "color-uastc": { type: "boolean" },
    "data-size": { type: "string" },
    override: { type: "string", multiple: true },
  },
})

const [inputPath, outputPath] = positionals

const dataSize = options["data-size"] === undefined ? undefined : Number(options["data-size"])

if (!inputPath || !outputPath || (dataSize !== undefined && !(dataSize >= BLOCK_SIZE))) {
  console.error(USAGE)
  process.exit(1)
}

const overrides = new Map((options.override ?? []).map(parsedOverride))

await MeshoptEncoder.ready

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder })

const document = await io.read(inputPath)
await document.transform(dedup(), prune())
requireOverriddenTextures()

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
  const override = overrides.get(texture.getName())
  const encoding = [...encodingFor(texture, override?.codec), "--generate-mipmap"]
  const longestSide = override?.size ?? (roleOf(texture) === "data" ? dataSize : undefined)
  const settings = longestSide ? [...encoding, `longest-side ${longestSide}`] : encoding
  const cached = join(CACHE_DIRECTORY, `${cacheKey(texture.getImage(), settings)}.ktx2`)
  if (!existsSync(cached)) {
    const prepared = await fitted(texture.getImage(), longestSide)
    const resized = prepared !== texture.getImage()
    const source = join(workDirectory, `${index}.${resized ? "png" : extension}`)
    const target = join(workDirectory, `${index}.ktx2`)
    writeFileSync(source, prepared)
    execFileSync("ktx", ["create", ...encoding, source, target])
    copyFileSync(target, cached)
  }
  texture.setImage(new Uint8Array(readFileSync(cached))).setMimeType("image/ktx2")
}

async function fitted(image, longestSide = Infinity) {
  const { width, height } = await sharp(image).metadata()
  const shrink = Math.min(1, longestSide / Math.max(width, height))
  const alignedWidth = Math.ceil(Math.round(width * shrink) / BLOCK_SIZE) * BLOCK_SIZE
  const alignedHeight = Math.ceil(Math.round(height * shrink) / BLOCK_SIZE) * BLOCK_SIZE
  if (alignedWidth === width && alignedHeight === height) return image
  return sharp(image)
    .resize(alignedWidth, alignedHeight, { fit: "fill", kernel: "lanczos3" })
    .png()
    .toBuffer()
}

function cacheKey(image, encoding) {
  return createHash("sha256").update(image).update(JSON.stringify(encoding)).digest("hex")
}

function parsedOverride(value) {
  const [name, setting = ""] = value.split("=")
  const [codec, pixels] = setting.split("@")
  const size = Number(pixels)
  if (!CODECS[codec] || !(size >= BLOCK_SIZE)) {
    console.error(USAGE)
    process.exit(1)
  }
  return [name, { codec, size }]
}

function requireOverriddenTextures() {
  const names = new Set(
    document
      .getRoot()
      .listTextures()
      .map((texture) => texture.getName()),
  )
  const unknown = [...overrides.keys()].filter((name) => !names.has(name))
  if (unknown.length === 0) return
  console.error(`No texture named ${unknown.join(", ")}`)
  process.exit(1)
}

function encodingFor(texture, codec) {
  const role = roleOf(texture)
  if (role === "normal") {
    return ["--format", "R8G8B8_UNORM", "--assign-tf", "linear", ...CODECS[codec ?? "uastc"]]
  }
  if (role === "color") {
    const format = hasAlpha(texture) ? "R8G8B8A8_SRGB" : "R8G8B8_SRGB"
    const colorCodec = codec ?? (options["color-uastc"] ? "uastc" : "etc1s")
    return ["--format", format, ...CODECS[colorCodec]]
  }
  return ["--format", "R8G8B8_UNORM", "--assign-tf", "linear", ...CODECS[codec ?? "etc1s"]]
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
