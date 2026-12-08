import {
  useCallback,
  useEffect,
  useState,
} from 'react'

import {
  Tv,
  Settings,
  Video,
  Film,
  ArrowLeft,
  MousePointerClick,
  Keyboard,
  Rewind,
  FastForward,
  Play,
  Maximize,
  Volume2,
  VolumeX,
  Monitor,
  RotateCw,
  X,
  Link,
} from 'lucide-react'

import Touchpad from './components/Touchpad'
import { remote } from './services/remote'

import './App.css'

async function request(
  path: string,
  body?: Record<string, unknown>,
  method = 'POST'
) {
  const response = await fetch(`/api${path}`, {
    method,
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`)
  }

  return response.json()
}

export default function App() {
  const [online, setOnline] = useState(false)
  const [volume, setVolume] = useState(50)
  const [muted, setMuted] = useState(false)
  const [message, setMessage] = useState('')
  const [settings, setSettings] = useState(false)
  const [keyboard, setKeyboard] = useState(false)
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')

  const [sensitivity, setSensitivity] = useState(() => {
    const saved = Number(
      localStorage.getItem('mouse-sensitivity') || 2
    )
    return Number.isFinite(saved)
      ? Math.min(5, Math.max(0.5, saved))
      : 2
  })

  const showError = useCallback((error: string) => {
    setMessage(error)
  }, [])

  async function run(
    action: () => Promise<unknown>,
    success = ''
  ) {
    try {
      await action()
      setMessage(success)
      return true
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Connection failed'
      )
      return false
    }
  }

  const refresh = useCallback(async () => {
    try {
      await request('/status', undefined, 'GET')
      const audio = await request(
        '/audio/volume',
        undefined,
        'GET'
      )

      setOnline(true)
      setVolume(audio.volume)
      setMuted(audio.muted)
    } catch {
      setOnline(false)
    }
  }, [])

  useEffect(() => {
    void refresh()

    const timer = window.setInterval(() => {
      void refresh()
    }, 15000)

    return () => window.clearInterval(timer)
  }, [refresh])

  useEffect(() => {
    localStorage.setItem(
      'mouse-sensitivity',
      String(sensitivity)
    )
  }, [sensitivity])

  function playback(action: string) {
    return run(() => request('/playback', { action }))
  }

  async function sendText() {
    if (!text.trim()) return

    const sent = await run(
      () => remote.type(text),
      'Text sent'
    )

    if (sent) setText('')
  }

  const desktopUrl =
    window.location.protocol === 'https:'
      ? `https://${window.location.hostname}:8443/vnc.html`
      : 'http://192.168.1.114:6080/vnc.html'

  return (
    <main className="remote-app">
      <header className="app-header">
        <div className="brand">
          <Tv size={26} />
          <div>
            <h1>Mort Media Hub</h1>
            <div className="connection">
              <span className={
                online ? 'dot online' : 'dot offline'
              } />
              {online ? 'TV connected' : 'Disconnected'}
            </div>
          </div>
        </div>

        <button
          className="icon-button"
          aria-label="Settings"
          onClick={() => setSettings(!settings)}
        >
          <Settings size={22} />
        </button>
      </header>

      <section className="services">
        <button
          className="youtube"
          onClick={() =>
            run(() => request('/browser/youtube'))
          }
        >
          <Video size={23} />
          YouTube
        </button>

        <button
          className="jellyfin"
          onClick={() =>
            run(() => request('/browser/jellyfin'))
          }
        >
          <Film size={23} />
          Jellyfin
        </button>
      </section>

      <Touchpad
        sensitivity={sensitivity}
        onError={showError}
      />

      <section className="mouse-actions">
        <button
          onClick={() => playback('back')}
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </button>

        <button
          className="confirm"
          onClick={() => run(() => remote.click())}
        >
          <MousePointerClick size={22} />
          Confirm
        </button>

        <button
          onClick={() => setKeyboard(!keyboard)}
          aria-label="Remote keyboard"
        >
          <Keyboard size={22} />
          <span>Keyboard</span>
        </button>
      </section>

      <section className="playback">
        <button
          aria-label="Rewind"
          onClick={() => playback('rewind')}
        >
          <Rewind size={23} />
        </button>

        <button
          className="play"
          aria-label="Play or pause"
          onClick={() => playback('play_pause')}
        >
          <Play size={25} />
        </button>

        <button
          aria-label="Fast forward"
          onClick={() => playback('forward')}
        >
          <FastForward size={23} />
        </button>

        <button
          aria-label="Toggle video fullscreen"
          onClick={() => playback('fullscreen')}
        >
          <Maximize size={23} />
        </button>
      </section>

      <section className="volume">
        <button
          className="icon-button"
          aria-label="Mute"
          onClick={async () => {
            await run(() => request('/audio/mute'))
            await refresh()
          }}
        >
          {muted
            ? <VolumeX size={22} />
            : <Volume2 size={22} />
          }
        </button>

        <input
          aria-label="Volume"
          type="range"
          min="0"
          max="100"
          value={volume}
          onChange={e =>
            setVolume(Number(e.target.value))
          }
          onPointerUp={() =>
            run(() =>
              request('/audio/volume', { volume })
            )
          }
          onKeyUp={() =>
            run(() =>
              request('/audio/volume', { volume })
            )
          }
        />

        <span>{volume}%</span>
      </section>

      {message && (
        <div className="message" role="status">
          {message}
        </div>
      )}

      {keyboard && (
        <section className="panel">
          <div className="panel-header">
            <h2>Remote keyboard</h2>

            <button
              aria-label="Close keyboard"
              onClick={() => setKeyboard(false)}
            >
              <X size={20} />
            </button>
          </div>

          <p>
            Select a text field on the TV first.
          </p>

          <input
            autoFocus
            type="text"
            value={text}
            maxLength={500}
            placeholder="Type your YouTube search..."
            onChange={e => setText(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                void sendText()
              }
            }}
          />

          <button
            className="primary"
            onClick={sendText}
          >
            Send text
          </button>

          <div className="keyboard-keys">
            {[
              ['Backspace', 'BackSpace'],
              ['Space', 'SPACE'],
              ['Enter', 'Return'],
              ['Escape', 'Escape'],
            ].map(([label, key]) => (
              <button
                key={key}
                onClick={() =>
                  run(() =>
                    key === 'SPACE'
                      ? remote.type(' ')
                      : remote.key(key)
                  )
                }
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      )}

      {settings && (
        <section className="panel">
          <div className="panel-header">
            <h2>Settings</h2>

            <button
              aria-label="Close settings"
              onClick={() => setSettings(false)}
            >
              <X size={20} />
            </button>
          </div>

          <label className="setting-label">
            Mouse sensitivity: {sensitivity.toFixed(1)}
          </label>

          <input
            aria-label="Mouse sensitivity"
            type="range"
            min="0.5"
            max="5"
            step="0.5"
            value={sensitivity}
            onChange={e =>
              setSensitivity(Number(e.target.value))
            }
          />

          <div className="settings-grid">
            <button
              onClick={() => run(() => remote.click(3))}
            >
              Right click
            </button>

            <button
              onClick={() =>
                playback('browser_fullscreen')
              }
            >
              Browser fullscreen
            </button>

            <button
              onClick={() => playback('refresh')}
            >
              <RotateCw size={17} />
              Refresh
            </button>

            <button
              onClick={() => playback('next_tab')}
            >
              Switch tab
            </button>

            <button
              onClick={() => playback('close_tab')}
            >
              Close tab
            </button>

            <button
              onClick={() => playback('escape')}
            >
              Escape
            </button>
          </div>

          <a
            className="desktop-link"
            href={desktopUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Monitor size={19} />
            Remote desktop
          </a>

          <div className="url-control">
            <input
              type="url"
              placeholder="YouTube or Jellyfin URL"
              value={url}
              onChange={e => setUrl(e.target.value)}
            />

            <button
              aria-label="Open URL"
              onClick={async () => {
                if (!url.trim()) return

                const sent = await run(() =>
                  request('/browser/open', { url })
                )

                if (sent) setUrl('')
              }}
            >
              <Link size={20} />
            </button>
          </div>

          <small>Mort Media Hub · Smart Remote</small>
        </section>
      )}
    </main>
  )
}
