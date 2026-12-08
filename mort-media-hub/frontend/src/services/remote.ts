async function send(
  path: string,
  body: Record<string, unknown>
) {
  const response = await fetch(`/api/remote/${path}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(
      `Remote control failed: ${response.status}`
    )
  }
}

export const remote = {
  move: (dx: number, dy: number) =>
    send('move', { dx, dy }),

  click: (button: 1 | 3 = 1) =>
    send('click', { button }),

  scroll: (amount: number) =>
    send('scroll', { amount }),

  type: (text: string) =>
    send('type', { text }),

  key: (key: string) =>
    send('key', { key }),
}
