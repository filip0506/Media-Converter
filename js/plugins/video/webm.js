// WebM format plugin: VP9 video and Opus audio with Web-compatible quality presets.
FormatRegistry.register({
  id: 'webm',
  category: 'video',
  label: 'WebM (VP9 / Opus)',
  extension: 'webm',
  mimeType: 'video/webm',
  ...FormatRegistry.videoPreset([
    { value: '', label: 'Auto' },
    { value: '10000000', label: '10 Mbps (4K / Ultra)' },
    { value: '5000000', label: '5 Mbps (1080p High)' },
    { value: '3000000', label: '3 Mbps (1080p Balanced)' },
    { value: '1500000', label: '1.5 Mbps (720p)' },
    { value: '750000', label: '750 kbps (Small / Web)' }
  ]),
  createOutput: () =>
  {
    return new Mediabunny.Output({
      format: new Mediabunny.WebMOutputFormat(),
      target: new Mediabunny.BufferTarget()
    });
  }
});
