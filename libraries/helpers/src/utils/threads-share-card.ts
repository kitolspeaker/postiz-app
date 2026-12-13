function decode(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

export function parseThreadsShareCard(
  settings: unknown,
  image: unknown,
  first: boolean
): { topicTag?: string; pollOptions: string[]; media: Array<{ path: string }> } {
  const raw = decode(settings);
  const values = raw && typeof raw === 'object' && !Array.isArray(raw)
    ? raw as Record<string, unknown> : {};
  const rawMedia = decode(image);
  const media = (Array.isArray(rawMedia) ? rawMedia : [])
    .filter((item): item is { path: string } =>
      !!item && typeof item === 'object' &&
      typeof item.path === 'string' && !!item.path.trim());
  const pollEnabled = first && (values.poll_enabled === true || values.poll_enabled === 'true');
  const pollOptions = pollEnabled
    ? ['poll_option_a', 'poll_option_b', 'poll_option_c', 'poll_option_d']
        .map((key) => values[key])
        .filter((value): value is string => typeof value === 'string' && !!value.trim())
    : [];
  return {
    topicTag: first && typeof values.topic_tag === 'string' ? values.topic_tag : undefined,
    pollOptions: pollOptions.length >= 2 ? pollOptions : [],
    media,
  };
}
