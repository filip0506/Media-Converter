# Offline Media Converter

A fast, **100% offline**, zero-server audio and video converter that runs directly in your browser by double-clicking `index.html`. Built with vanilla JavaScript, a modular plugin architecture, and [Mediabunny](https://mediabunny.dev).

## Features

- **Zero Server / 100% Offline:** Opens directly via `file://`—no Node.js, Python, build tools, or internet connection required.
- **Privacy First:** All conversions run locally on your hardware via WebCodecs & WebAssembly. No files ever leave your computer, and no data is saved to `localStorage`.
- **Plugin-Based Architecture:** Each format is a self-contained ~15-line plugin in `js/plugins/` with its own bitrate, resolution, and channel presets.
- **Supported Formats:**
  - **Video:** MP4 (H.264/AAC), WebM (VP9/Opus), MOV (QuickTime), MKV (Matroska)
  - **Audio:** M4A (AAC), MP3, Ogg (Opus), FLAC (Lossless), WAV (Uncompressed)
- **Batch Queue & Controls:** Drag-and-drop multiple files, per-file progress bars, live batch completion counter, individual item removal, and mid-batch cancellation.
- **Timestamp Trimming:** Clip exact segments using seconds (`15`) or `MM:SS` (`1:30`) timestamps.
- **Large-File Disk Streaming:** Optional `StreamTarget` mode (in Chromium browsers) writes multi-gigabyte videos straight to disk without RAM limits.
- **Auto Dark/Light Theme:** Matches your OS theme on startup with a manual toggle button.

## Folder Structure

```text
media-converter/
├── index.html
├── LICENSE
├── NOTICE
├── README.md
├── .gitignore
├── css/
│   └── style.css
├── lib/
│   ├── mediabunny.cjs
│   ├── mediabunny-mp3-encoder.js
│   ├── mediabunny-flac-encoder.js
│   └── mediabunny-aac-encoder.js
└── js/
    ├── registry.js
    ├── converter.js
    ├── app.js
    └── plugins/
        ├── video/
        │   ├── mp4.js
        │   ├── webm.js
        │   ├── mov.js
        │   └── mkv.js
        └── audio/
            ├── m4a.js
            ├── mp3.js
            ├── ogg.js
            ├── flac.js
            └── wav.js
```

## Quick Start

1. Clone or download this repository.
2. Ensure the offline bundle files are present inside `lib/` (see **Dependencies** below if downloading manually).
3. Double-click **`index.html`** to open it in **Firefox**, **Chrome**, **Edge**, or **Brave**.
4. Drag and drop your audio or video files, choose an output format and quality preset, and click **Convert All**.

## Adding a New Format Plugin

1. Create a new file in `js/plugins/video/` or `js/plugins/audio/` (e.g., `js/plugins/audio/custom.js`):

```javascript
FormatRegistry.register({
  id: 'custom',
  category: 'audio', // 'video' or 'audio'
  label: 'Custom Format',
  extension: 'ogg',
  mimeType: 'audio/ogg',
  ...FormatRegistry.audioPreset([
    { value: '128000', label: '128 kbps' },
    { value: '64000', label: '64 kbps' }
  ]),
  createOutput: () =>
  {
    return new Mediabunny.Output({
      format: new Mediabunny.OggOutputFormat(),
      target: new Mediabunny.BufferTarget()
    });
  }
});
```

2. Add its `<script>` tag to `index.html`. The dropdown menu and settings UI will populate automatically.

## Dependencies (`lib/`)

This project uses the standalone CommonJS bundles from [Mediabunny](https://github.com) so it runs offline over `file://`:

- `mediabunny.cjs` — Core demuxer, muxer, and WebCodecs conversion engine
- `mediabunny-mp3-encoder.js` — Offline MP3 encoder
- `mediabunny-flac-encoder.js` — Offline FLAC encoder
- `mediabunny-aac-encoder.js` — Offline AAC encoder

## License

This project is licensed under the [Apache License 2.0](LICENSE).
Third-party libraries inside `lib/` ([Mediabunny](https://github.com/Vanilagy/mediabunny)) retain their respective open-source licenses.