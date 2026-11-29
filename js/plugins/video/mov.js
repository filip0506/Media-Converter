FormatRegistry.register({
  id: 'mov',
  category: 'video',
  label: 'MOV (QuickTime)',
  extension: 'mov',
  mimeType: 'video/quicktime',
  ...FormatRegistry.videoPreset(),
  createOutput: () =>
  {
    return new Mediabunny.Output({
      format: new Mediabunny.MovOutputFormat(),
      target: new Mediabunny.BufferTarget()
    });
  }
});
