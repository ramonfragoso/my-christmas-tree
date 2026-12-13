export type Disposable = { dispose(): void }

export type Keep = <T extends Disposable>(node: T) => T
