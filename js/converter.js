if (window.MediabunnyAacEncoder)
{
  MediabunnyAacEncoder.registerAacEncoder();
}

async function convertWithPlugin(file, pluginId, config = {})
{
  const plugin = FormatRegistry.get(pluginId);
  if (!plugin)
  {
    throw new Error(`Unknown format plugin: ${pluginId}`);
  }

  const input = new Mediabunny.Input({
    source: new Mediabunny.BlobSource(file),
    formats: Mediabunny.ALL_FORMATS
  });

  const output = plugin.createOutput(config.settings || {});

  // If streaming to disk, replace BufferTarget with StreamTarget
  if (config.writableStream)
  {
    output.target = new Mediabunny.StreamTarget(config.writableStream, {
      chunked: true,
      chunkSize: 16 * 1024 * 1024 // 16 MB chunks
    });
  }

  const extraOptions = plugin.buildOptions
    ? plugin.buildOptions(config.settings || {})
    : (plugin.options || {});

  const trim = {};
  if (config.trimStart !== null && !Number.isNaN(config.trimStart))
  {
    trim.start = config.trimStart;
  }
  if (config.trimEnd !== null && !Number.isNaN(config.trimEnd))
  {
    trim.end = config.trimEnd;
  }

  const hasTrim = Object.keys(trim).length > 0;
  if (hasTrim)
  {
    if (!extraOptions.video?.discard)
    {
      extraOptions.video = { ...(extraOptions.video || {}), forceTranscode: true };
    }
    if (!extraOptions.audio?.discard)
    {
      extraOptions.audio = { ...(extraOptions.audio || {}), forceTranscode: true };
    }
  }
  
  const conversion = await Mediabunny.Conversion.init({
    input,
    output,
    ...extraOptions,
    ...(Object.keys(trim).length && { trim })
  });

  if (!conversion.isValid)
  {
    const details = conversion.discardedTracks
      .map((d) => `${d.track.type} (${d.track.codec}): ${d.reason}`)
      .join(', ');
    throw new Error(`Unsupported track: ${details}`);
  }

  if (config.onStart)
  {
    config.onStart(conversion);
  }
  if (config.onProgress)
  {
    conversion.onProgress = (p) =>
    {
      config.onProgress(Math.round(p * 100));
    };
  }

  await conversion.execute();

  if (config.writableStream)
  {
    return { streamed: true };
  }

  const blob = new Blob([output.target.buffer], { type: plugin.mimeType });
  const suffix = config.useSuffix ? '_converted' : '';
  const outputName = file.name.replace(/\.[^/.]+$/, '') + suffix + '.' + plugin.extension;

  return { blob, outputName };
}
