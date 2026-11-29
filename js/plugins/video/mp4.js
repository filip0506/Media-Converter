// MP4 format plugin: H.264 video and AAC audio with in-memory BufferTarget output.
FormatRegistry.register({
  id: 'mp4',
  category: 'video',
  label: 'MP4 (H.264 / AAC)',
  extension: 'mp4',
  mimeType: 'video/mp4',
  ...FormatRegistry.videoPreset(),
  createOutput: () =>
  {
    return new Mediabunny.Output({
      format: new Mediabunny.Mp4OutputFormat({ fastStart: 'in-memory' }),
      target: new Mediabunny.BufferTarget()
    });
  }
});