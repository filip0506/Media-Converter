// Ogg format plugin: Opus audio in an Ogg container.
FormatRegistry.register({
  id: 'ogg',
  category: 'audio',
  label: 'Ogg (Opus Audio)',
  extension: 'ogg',
  mimeType: 'audio/ogg',
  ...FormatRegistry.audioPreset([
    { value: '128000', label: '128 kbps (Transparent)' },
    { value: '160000', label: '160 kbps (Max Quality)' },
    { value: '96000', label: '96 kbps (Balanced)' },
    { value: '64000', label: '64 kbps (Compact)' },
    { value: '48000', label: '48 kbps (Voice)' },
    { value: '32000', label: '32 kbps (Low Bandwidth)' }
  ]),
  createOutput: () =>
  {
    return new Mediabunny.Output({
      format: new Mediabunny.OggOutputFormat(),
      target: new Mediabunny.BufferTarget()
    });
  }
});
