import { readFileSync, writeFileSync } from "node:fs"

const [port, stepsPath] = process.argv.slice(2)

if (!port || !stepsPath) {
  console.error("Usage: node tools/browser/drive.mjs <debugging port> <steps.json>")
  process.exit(1)
}

const POLL_MILLISECONDS = 500

const DEFAULT_WAIT_MILLISECONDS = 120000

const MOST_FINGERS = 5

const TAP_MILLISECONDS = 90

const steps = JSON.parse(readFileSync(stepsPath, "utf8"))
const page = await firstPage(port)
const socket = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((resolve) => socket.addEventListener("open", resolve))

const pending = new Map()
const messages = []
let lastId = 0

let fingersDown = new Set()

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data)
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message)
    pending.delete(message.id)
    return
  }
  const line = consoleLineOf(message)
  if (line) messages.push(line)
})

await send("Runtime.enable")
await send("Log.enable")
await send("Page.enable")

for (const step of steps) await run(step)

socket.close()
process.exit(0)

async function run(step) {
  if (step.op === "viewport") {
    await send("Emulation.setDeviceMetricsOverride", {
      width: step.width,
      height: step.height,
      deviceScaleFactor: step.scale ?? 1,
      mobile: step.touch ?? false,
      screenOrientation: orientationOf(step),
    })
    await send("Emulation.setTouchEmulationEnabled", {
      enabled: step.touch ?? false,
      maxTouchPoints: MOST_FINGERS,
    })
  } else if (step.op === "init") {
    await send("Page.addScriptToEvaluateOnNewDocument", { source: step.expr })
  } else if (step.op === "goto") {
    await send("Page.navigate", { url: step.url })
  } else if (step.op === "wait") {
    await sleep(step.ms)
  } else if (step.op === "waitFor") {
    await waitFor(step.expr, step.timeout ?? DEFAULT_WAIT_MILLISECONDS)
  } else if (step.op === "eval") {
    console.log(`${step.label ?? step.expr} => ${JSON.stringify(await evaluate(step.expr))}`)
  } else if (step.op === "shot") {
    const { result } = await send("Page.captureScreenshot", { format: "png" })
    writeFileSync(step.path, Buffer.from(result.data, "base64"))
    console.log(`screenshot ${step.path}`)
  } else if (step.op === "move") {
    await mouse("mouseMoved", step, "none", 0)
  } else if (step.op === "touch") {
    await touch(step.fingers)
  } else if (step.op === "tap") {
    await tapOn(step.expr)
  } else if (step.op === "logs") {
    console.log(messages.splice(0).join("\n"))
  } else {
    throw new Error(`Unknown step ${JSON.stringify(step)}`)
  }
}

async function tapOn(expression) {
  const at = await evaluate(
    `(() => { const { x, y, width, height } = (${expression}).getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 } })()`,
  )
  await touch([{ id: 1, ...at }])
  await sleep(TAP_MILLISECONDS)
  await touch([])
}

async function firstPage(debuggingPort) {
  const targets = await (await fetch(`http://127.0.0.1:${debuggingPort}/json/list`)).json()
  const page = targets.find((target) => target.type === "page")
  if (!page) throw new Error("Chrome has no open page; run tools/browser/launch-chrome.sh first")
  return page
}

function send(method, params = {}) {
  return new Promise((resolve) => {
    lastId += 1
    pending.set(lastId, resolve)
    socket.send(JSON.stringify({ id: lastId, method, params }))
  })
}

async function evaluate(expression) {
  const { result } = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  })
  return result.exceptionDetails?.exception?.description ?? result.result?.value
}

async function waitFor(expression, timeout) {
  const deadline = Date.now() + timeout
  while (!(await evaluate(expression))) {
    if (Date.now() > deadline) {
      console.log(`timed out waiting for ${expression}`)
      return
    }
    await sleep(POLL_MILLISECONDS)
  }
}

function mouse(type, { x, y }, button, buttons) {
  return send("Input.dispatchMouseEvent", {
    type,
    x,
    y,
    button,
    buttons,
  })
}

function touch(fingers) {
  const down = new Set(fingers.map(({ id }) => id))
  const lands = fingers.some(({ id }) => !fingersDown.has(id))
  const type = fingers.length === 0 ? "touchEnd" : lands ? "touchStart" : "touchMove"
  fingersDown = down
  return send("Input.dispatchTouchEvent", { type, touchPoints: fingers })
}

function orientationOf({ width, height }) {
  return width > height
    ? { type: "landscapePrimary", angle: 90 }
    : { type: "portraitPrimary", angle: 0 }
}

function consoleLineOf({ method, params }) {
  if (method === "Runtime.consoleAPICalled") {
    const text = params.args.map((arg) => arg.value ?? arg.description ?? "").join(" ")
    return `[${params.type}] ${text}`
  }
  if (method === "Runtime.exceptionThrown") {
    const details = params.exceptionDetails
    return `[exception] ${details.exception?.description ?? details.text}`
  }
  if (method === "Log.entryAdded") return `[${params.entry.level}] ${params.entry.text}`
  return null
}

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}
