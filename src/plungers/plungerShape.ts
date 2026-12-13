import { Vector3 } from "three"

export const HANDLE_LENGTH = 0.9

export const HANDLE_RADIUS = 0.025

export const CUP_RADIUS = 0.17

export const CUP_DEPTH = 0.14

export const RIM_THICKNESS = 0.025

export const CUP_FACE = -CUP_DEPTH / 2

export const HANDLE_START = CUP_DEPTH / 2

export const HANDLE_END = HANDLE_START + HANDLE_LENGTH

export const GRIP_RADIUS = CUP_RADIUS * 0.85

export const PLUNGER_LENGTH = HANDLE_END - CUP_FACE

export const PLUNGER_MIDDLE = (HANDLE_END + CUP_FACE) / 2

export const CUP_OUT = new Vector3(0, 0, -1)

export const ROPE_KNOT = new Vector3(0, 0, HANDLE_END)
