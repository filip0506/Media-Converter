// MKV format plugin: Matroska container using the shared video preset options.
FormatRegistry.register({
  id: 'mkv',
  category: 'video',
  label: 'MKV (Matroska)',
  extension: 'mkv',
  mimeType: 'video/x-matroska',
  ...FormatRegistry.videoPreset(),
  createOutput: () =>
  {
    return new Mediabunny.Output({
      format: new Mediabunny.MkvOutputFormat(),
      target: new Mediabunny.BufferTarget()
    });
  }
});
