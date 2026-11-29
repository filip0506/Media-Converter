// M4A format plugin: AAC audio in an MP4 container.
FormatRegistry.register({
  id: 'm4a',
  category: 'audio',
  label: 'M4A (AAC Audio)',
  extension: 'm4a',
  mimeType: 'audio/mp4',
  ...FormatRegistry.audioPreset([
    { value: '', label: 'Copy Original (Instant)' },
    { value: '256000', label: '256 kbps (Max Quality)' },
    { value: '192000', label: '192 kbps (High)' },
    { value: '128000', label: '128 kbps (Standard)' },
    { value: '96000', label: '96 kbps (Compact)' },
    { value: '64000', label: '64 kbps (Voice)' }
  ]),
  createOutput: () =>
  {
    return new Mediabunny.Output({
      format: new Mediabunny.Mp4OutputFormat(),
      target: new Mediabunny.BufferTarget()
    });
  }
});
