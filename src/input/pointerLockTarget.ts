const lock = { target: null as HTMLElement | null }

export function setPointerLockTarget(target: HTMLElement | null) {
  lock.target = target
}

export function lockPointer() {
  const locked = lock.target?.requestPointerLock?.() as Promise<void> | undefined
  locked?.catch(ignoreRefusedLock)
}

function ignoreRefusedLock() {}
