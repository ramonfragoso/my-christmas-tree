import { useLoader, useThree } from "@react-three/fiber"
import type { WebGLRenderer } from "three"
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js"
import { DownloadedGLTFLoader, DownloadedKTX2Loader } from "./downloadedLoaders"

const BASIS_TRANSCODER_PATH = "/basis/"

let sharedKTX2Loader: DownloadedKTX2Loader | null = null

export function useModel(url: string) {
  const renderer = useThree((state) => state.gl)

  return useLoader(DownloadedGLTFLoader, url, (loader) => {
    loader.setKTX2Loader(ktx2LoaderFor(renderer)).setMeshoptDecoder(MeshoptDecoder)
  })
}

export function ktx2LoaderFor(renderer: WebGLRenderer) {
  sharedKTX2Loader ??= new DownloadedKTX2Loader()
    .setTranscoderPath(BASIS_TRANSCODER_PATH)
    .detectSupport(renderer)
  return sharedKTX2Loader
}
