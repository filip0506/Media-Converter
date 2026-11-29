// WAV format plugin: uncompressed audio without bitrate settings.
FormatRegistry.register({
  id: 'wav',
  category: 'audio',
  label: 'WAV (Uncompressed Audio)',
  extension: 'wav',
  mimeType: 'audio/wav',
  ...FormatRegistry.audioPreset([]),
  createOutput: () =>
  {
    return new Mediabunny.Output({
      format: new Mediabunny.WavOutputFormat(),
      target: new Mediabunny.BufferTarget()
    });
  }
});
