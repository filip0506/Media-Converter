// MOV format plugin: QuickTime container using the shared video preset options.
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
