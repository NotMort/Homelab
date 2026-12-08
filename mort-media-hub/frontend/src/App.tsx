import { useEffect, useState } from 'react'
import {
  Tv, Video, Film, Play, PlayCircle,
  Rewind, FastForward, Volume2, VolumeX,
  Maximize, Monitor, ArrowLeft, ArrowRight,
  ArrowUp, ArrowDown, RotateCw, CornerDownLeft,
  X, ExternalLink
} from 'lucide-react'

import { api } from './services/api'
import './App.css'

function App() {
  const [online, setOnline] = useState(false)
  const [volume, setVolume] = useState(40)
  const [muted, setMuted] = useState(false)
  const [url, setUrl] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function refresh() {
    try {
      await api.status()
      const audio = await api.getVolume()
      setOnline(true)
      setVolume(audio.volume)
      setMuted(audio.muted)
    } catch {
      setOnline(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  async function execute(
    action: () => Promise<unknown>,
    success: string
  ) {
    setBusy(true)
    try {
      await action()
      setMessage(success)
      setOnline(true)
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Command failed'
      )
    } finally {
      setBusy(false)
    }
  }

  function control(action: string) {
    void execute(
      () => api.playback(action),
      'Command sent'
    )
  }

  async function changeVolume(value: number) {
    await execute(async () => {
      const audio = await api.setVolume(value)
      setVolume(audio.volume)
      setMuted(audio.muted)
    }, 'Volume updated')
  }

  async function toggleMute() {
    await execute(async () => {
      const audio = await api.mute()
      setVolume(audio.volume)
      setMuted(audio.muted)
    }, 'Audio updated')
  }

  return (
    <main className="dashboard">
      <header>
        <div className="brand">
          <Tv size={36} />
          <div>
            <h1>Mort Media Hub</h1>
            <p>Your personal entertainment center</p>
          </div>
        </div>

        <span className={online ? 'online' : 'offline'}>
          {online ? '● Online' : '● Offline'}
        </span>
      </header>

      <h2>Streaming services</h2>

      <section className="services">
        <button
          className="service youtube"
          disabled={busy}
          onClick={() => execute(
            api.youtube, 'YouTube opened'
          )}
        >
          <Video size={48} />
          <h2>YouTube</h2>
          <p>Videos, subscriptions and channels</p>
          <span>Open on TV <ExternalLink size={16} /></span>
        </button>

        <button
          className="service jellyfin"
          disabled={busy}
          onClick={() => execute(
            api.jellyfin, 'Jellyfin opened'
          )}
        >
          <Film size={48} />
          <h2>Jellyfin</h2>
          <p>Movies and TV shows</p>
          <span>Open on TV <ExternalLink size={16} /></span>
        </button>
      </section>

      <section className="panel">
        <h2>Play from URL</h2>
        <form className="url-form" onSubmit={event => {
          event.preventDefault()
          void execute(
            () => api.open(url.trim()),
            'Video opened on TV'
          )
        }}>
          <input
            type="url"
            value={url}
            onChange={event => setUrl(event.target.value)}
            placeholder="Paste a YouTube or Jellyfin URL"
            required
          />
          <button disabled={busy || !url.trim()}>
            <Play size={20} /> Open
          </button>
        </form>
      </section>

      <section className="panel">
        <h2>Playback controls</h2>

        <div className="playback">
          <button disabled={busy}
            onClick={() => control('rewind')}>
            <Rewind size={28} />
          </button>
          <button disabled={busy} className="play"
            onClick={() => control('play_pause')}>
            <PlayCircle size={42} />
          </button>
          <button disabled={busy}
            onClick={() => control('forward')}>
            <FastForward size={28} />
          </button>
        </div>

        <div className="volume">
          <button disabled={busy} onClick={toggleMute}>
            {muted ? <VolumeX /> : <Volume2 />}
          </button>

          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            disabled={busy}
            onChange={event =>
              setVolume(Number(event.target.value))
            }
            onPointerUp={event =>
              void changeVolume(
                Number(event.currentTarget.value)
              )
            }
            onKeyUp={event =>
              void changeVolume(
                Number(event.currentTarget.value)
              )
            }
          />

          <span>{muted ? 'Muted' : `${volume}%`}</span>
        </div>

        <div className="actions">
          <button disabled={busy}
            onClick={() => control('fullscreen')}>
            <Maximize /> Video fullscreen
          </button>
          <button disabled={busy}
            onClick={() => control('browser_fullscreen')}>
            <Monitor /> Browser fullscreen
          </button>
          <button disabled={busy}
            onClick={() => control('back')}>
            <ArrowLeft /> Back
          </button>
          <button disabled={busy}
            onClick={() => control('refresh')}>
            <RotateCw /> Refresh
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>Navigation remote</h2>

        <div className="dpad">
          <div />
          <button disabled={busy}
            onClick={() => control('up')}>
            <ArrowUp />
          </button>
          <div />

          <button disabled={busy}
            onClick={() => control('left')}>
            <ArrowLeft />
          </button>
          <button disabled={busy}
            onClick={() => control('enter')}>
            <CornerDownLeft />
          </button>
          <button disabled={busy}
            onClick={() => control('right')}>
            <ArrowRight />
          </button>

          <div />
          <button disabled={busy}
            onClick={() => control('down')}>
            <ArrowDown />
          </button>
          <div />
        </div>

        <div className="actions">
          <button disabled={busy}
            onClick={() => control('escape')}>
            <X /> Escape
          </button>
          <button disabled={busy}
            onClick={() => control('next_tab')}>
            Next tab
          </button>
        </div>
      </section>

      <a className="desktop-link"
        href="http://192.168.1.114:6080/vnc.html"
        target="_blank"
        rel="noreferrer">
        <Monitor /> Open full remote desktop
        <ExternalLink size={18} />
      </a>

      <p className="message" role="status">{message}</p>

      <footer>
        Mort Media Hub · v0.1.0 · Self-hosted
      </footer>
    </main>
  )
}

export default App
