// MP3 format plugin: requires the local offline MP3 encoder bundle.
MediabunnyMp3Encoder.registerMp3Encoder();

FormatRegistry.register({
  id: 'mp3',
  category: 'audio',
  label: 'MP3 (Audio)',
  extension: 'mp3',
  mimeType: 'audio/mpeg',
  ...FormatRegistry.audioPreset([
    { value: '192000', label: '192 kbps (Balanced)' },
    { value: '320000', label: '320 kbps (Max Quality)' },
    { value: '256000', label: '256 kbps (High)' },
    { value: '128000', label: '128 kbps (Standard)' },
    { value: '96000', label: '96 kbps (Compact)' },
    { value: '64000', label: '64 kbps (Voice)' }
  ]),
  createOutput: () =>
  {
    return new Mediabunny.Output({
      format: new Mediabunny.Mp3OutputFormat(),
      target: new Mediabunny.BufferTarget()
    });
  }
});
