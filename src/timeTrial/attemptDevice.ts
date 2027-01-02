import { inputDevice } from "@/input/inputDevice"
import { TRIAL_DEVICES, type TrialDevice, trialDeviceOf } from "@/leaderboard/devices"

const secondsWith: Record<TrialDevice, number> = { phone: 0, pc: 0, gamepad: 0 }

export function forgetDevices() {
  for (const device of TRIAL_DEVICES) secondsWith[device] = 0
}

export function countDevice(seconds: number) {
  secondsWith[trialDeviceOf(inputDevice())] += seconds
}

export function mostUsedDevice() {
  return TRIAL_DEVICES.reduce((most, device) =>
    secondsWith[device] > secondsWith[most] ? device : most,
  )
}
