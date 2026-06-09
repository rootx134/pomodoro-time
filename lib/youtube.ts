const PATTERNS = [
  /[?&]v=([^&#]+)/,
  /youtu\.be\/([^?&#]+)/,
  /youtube\.com\/embed\/([^?&#]+)/,
  /youtube\.com\/live\/([^?&#]+)/,
  /youtube\.com\/shorts\/([^?&#]+)/,
];

export function extractVideoId(url: string): string | null {
  const trimmed = url.trim();
  for (const pattern of PATTERNS) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }
  // raw video id (11 chars)
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  return null;
}

export function getThumbnailUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
}

export interface OEmbedResult {
  title: string;
  embeddable: boolean;
}

export async function fetchOEmbed(videoId: string): Promise<OEmbedResult> {
  try {
    const url = `https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`;
    const res = await fetch(url);
    if (!res.ok) return { title: videoId, embeddable: false };
    const data = await res.json();
    if (data.error) return { title: videoId, embeddable: false };
    return { title: data.title || videoId, embeddable: true };
  } catch {
    return { title: videoId, embeddable: true }; // network error — optimistic
  }
}
