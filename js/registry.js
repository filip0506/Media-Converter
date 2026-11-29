// Central plugin registry and shared presets used by every format plugin.
window.FormatRegistry = (() =>
{
  const plugins = new Map();

  return {
    register(plugin)
    {
      plugins.set(plugin.id, plugin);
    },
    get(id)
    {
      return plugins.get(id);
    },
    getAll()
    {
      return Array.from(plugins.values());
    },

    audioPreset(bitrates = [])
    {
      const settings = [];

      if (bitrates.length)
      {
        settings.push({
          id: 'bitrate',
          label: 'Audio Bitrate',
          options: bitrates
        });
      }

      settings.push({
        id: 'channels',
        label: 'Channels',
        options: [
          { value: '', label: 'Original' },
          { value: '2', label: 'Stereo' },
          { value: '1', label: 'Mono (Voice)' }
        ]
      });

      return {
        settings,
        buildOptions(s)
        {
          const audio = {};
          if (s.bitrate)
          {
            audio.bitrate = Number(s.bitrate);
          }
          if (s.channels)
          {
            audio.numberOfChannels = Number(s.channels);
          }
          return {
            video: { discard: true },
            ...(Object.keys(audio).length && { audio })
          };
        }
      };
    },

    videoPreset(bitrates = [
      { value: '', label: 'Auto / Copy' },
      { value: '15000000', label: '15 Mbps (4K / Ultra)' },
      { value: '8000000', label: '8 Mbps (1080p High)' },
      { value: '5000000', label: '5 Mbps (1080p Balanced)' },
      { value: '2500000', label: '2.5 Mbps (720p)' },
      { value: '1000000', label: '1 Mbps (480p High)' },
      { value: '500000', label: '500 kbps (480p Compact)' },
      { value: '350000', label: '350 kbps (360p / Small)' }
    ])
    {
      return {
        settings: [
          {
            id: 'resolution',
            label: 'Resolution',
            options: [
              { value: '', label: 'Original Size' },
              { value: '2160', label: '2160p (4K)' },
              { value: '1080', label: '1080p (Full HD)' },
              { value: '720', label: '720p (HD)' },
              { value: '480', label: '480p (SD — 848×480)' },
              { value: '360', label: '360p (Low — 640×360)' }
            ]
          },
          {
            id: 'bitrate',
            label: 'Video Bitrate',
            options: bitrates
          },
          {
            id: 'frameRate',
            label: 'Frame Rate',
            options: [
              { value: '', label: 'Original FPS' },
              { value: '30', label: '30 fps (Faster)' },
              { value: '24', label: '24 fps (Cinema)' }
            ]
          },
          {
            id: 'mute',
            label: 'Audio Track',
            options: [
              { value: '', label: 'Keep Audio' },
              { value: '1', label: 'Mute (Strip Audio)' }
            ]
          }
        ],
        buildOptions(s)
        {
          const video = {};
          if (s.resolution === '480')
          {
            video.width = 848;
            video.height = 480;
            video.fit = 'contain';
          }
          else if (s.resolution)
          {
            video.height = Number(s.resolution);
          }
          if (s.bitrate)
          {
            video.bitrate = Number(s.bitrate);
          }
          if (s.frameRate)
          {
            video.frameRate = Number(s.frameRate);
          }
          if (Object.keys(video).length)
          {
            video.hardwareAcceleration = 'no-preference';
          }
          return {
            ...(Object.keys(video).length && { video }),
            ...(s.mute && { audio: { discard: true } })
          };
        }
      };
    }
  };
})();
