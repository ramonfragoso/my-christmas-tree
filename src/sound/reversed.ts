const reversedBuffers = new WeakMap<AudioBuffer, AudioBuffer>()

export function reversedOf(context: BaseAudioContext, buffer: AudioBuffer) {
  const existing = reversedBuffers.get(buffer)
  if (existing) return existing
  const { numberOfChannels, length, sampleRate } = buffer
  const reversed = context.createBuffer(numberOfChannels, length, sampleRate)
  for (let channel = 0; channel < numberOfChannels; channel++) {
    reversed.copyToChannel(buffer.getChannelData(channel).slice().reverse(), channel)
  }
  reversedBuffers.set(buffer, reversed)
  return reversed
}
