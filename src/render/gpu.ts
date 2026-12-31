type AdapterInfo = { vendor?: string; architecture?: string }

type Device = { adapterInfo?: AdapterInfo; queue: { onSubmittedWorkDone: () => Promise<unknown> } }

type Backend = { isWebGPUBackend?: boolean; device?: Device; gl?: WebGL2RenderingContext }

const POLL_MILLISECONDS = 1

export function gpuOf(renderer: unknown) {
  const backend = backendOf(renderer)
  const gpu = backend?.device?.adapterInfo
  return {
    backend: backend?.isWebGPUBackend ? "webgpu" : "webgl",
    vendor: gpu?.vendor || null,
    architecture: gpu?.architecture || null,
  }
}

export async function gpuFinished(renderer: unknown) {
  const backend = backendOf(renderer)
  if (backend?.device) await backend.device.queue.onSubmittedWorkDone()
  else if (backend?.gl) await fencePassed(backend.gl)
}

function backendOf(renderer: unknown) {
  return (renderer as { backend?: Backend }).backend
}

function fencePassed(gl: WebGL2RenderingContext) {
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
  gl.flush()
  return new Promise<void>((resolve) => {
    const look = () => {
      if (fence && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) {
        window.setTimeout(look, POLL_MILLISECONDS)
        return
      }
      gl.deleteSync(fence)
      resolve()
    }
    look()
  })
}
