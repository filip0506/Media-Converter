// FLAC format plugin: lossless audio without bitrate settings.
MediabunnyFlacEncoder.registerFlacEncoder();

FormatRegistry.register({
  id: 'flac',
  category: 'audio',
  label: 'FLAC (Lossless Audio)',
  extension: 'flac',
  mimeType: 'audio/flac',
  ...FormatRegistry.audioPreset([]),
  createOutput: () =>
  {
    return new Mediabunny.Output({
      format: new Mediabunny.FlacOutputFormat(),
      target: new Mediabunny.BufferTarget()
    });
  }
});
