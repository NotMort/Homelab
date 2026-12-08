export interface AudioState {
  volume: number
  muted: boolean
}

async function request<T>(
  path: string,
  method = 'GET',
  body?: unknown
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json'
    },
    body: body === undefined
      ? undefined
      : JSON.stringify(body)
  })

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }

  return response.json()
}

export const api = {
  status: () =>
    request<{ status: string }>('/status'),

  youtube: () =>
    request('/browser/youtube', 'POST'),

  jellyfin: () =>
    request('/browser/jellyfin', 'POST'),

  open: (url: string) =>
    request('/browser/open', 'POST', { url }),

  playback: (action: string) =>
    request('/playback', 'POST', { action }),

  getVolume: () =>
    request<AudioState>('/audio/volume'),

  setVolume: (volume: number) =>
    request<AudioState>(
      '/audio/volume', 'POST', { volume }
    ),

  mute: () =>
    request<AudioState>('/audio/mute', 'POST')
}
