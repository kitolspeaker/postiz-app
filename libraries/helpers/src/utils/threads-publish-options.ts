// Keep the live fork's conservative UTF-8 limit, separate from the 500-code-point body counter.
export const THREADS_POLL_OPTION_BYTE_LIMIT = 25;

export function threadsPollOptionBytes(value: string): number {
  return new TextEncoder().encode(value.trim()).byteLength;
}

export type ThreadsPollAttachment = {
  option_a: string;
  option_b: string;
  option_c?: string;
  option_d?: string;
};

export type ThreadsPublishOptions = {
  topic_tag?: string;
  poll_enabled?: boolean;
  poll_option_a?: string;
  poll_option_b?: string;
  poll_option_c?: string;
  poll_option_d?: string;
  made_with_ai?: boolean;
};

export function readThreadsPublishOptions(
  settings: ThreadsPublishOptions | undefined,
  hasMedia: boolean,
  pollEnabled: boolean
): { topicTag?: string; pollAttachment?: ThreadsPollAttachment } {
  const topicTag = settings?.topic_tag?.trim() || undefined;
  if (topicTag && (Array.from(topicTag).length > 50 || /[.&]/.test(topicTag))) {
    throw new Error('Threads Topic Tag must be up to 50 characters, without periods or ampersands.');
  }
  if (!pollEnabled) return { topicTag };
  if (hasMedia) throw new Error('Threads polls are only available for text-only posts.');
  const options = [
    settings?.poll_option_a,
    settings?.poll_option_b,
    settings?.poll_option_c,
    settings?.poll_option_d,
  ].map((option) => option?.trim() || '');
  const [a, b, c, d] = options;
  if (!a || !b) throw new Error('Threads polls require at least two options.');
  if (options.some((option) => threadsPollOptionBytes(option) > THREADS_POLL_OPTION_BYTE_LIMIT)) {
    throw new Error('Threads API limits each poll option to 25 UTF-8 bytes.');
  }
  // Optional choices must be consecutive in the Meta attachment; compact blank choices.
  const extra = [c, d].filter(Boolean);
  return { topicTag, pollAttachment: {
    option_a: a,
    option_b: b,
    ...(extra[0] ? { option_c: extra[0] } : {}),
    ...(extra[1] ? { option_d: extra[1] } : {}),
  }};
}
