from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from services import browser, audio, playback

app = FastAPI(
    title="Mort Media Hub",
    version="0.3.0"
)


class VolumeRequest(BaseModel):
    volume: int = Field(ge=0, le=100)


class URLRequest(BaseModel):
    url: str = Field(max_length=4096)


class PlaybackRequest(BaseModel):
    action: str


@app.get("/api/status")
def status():
    return {
        "status": "online",
        "name": "Mort Media Hub",
        "youtube": browser.YOUTUBE,
        "jellyfin": browser.JELLYFIN,
        "remote": "http://192.168.1.114:6080/vnc.html"
    }


@app.post("/api/browser/youtube")
def youtube():
    browser.open_youtube()
    return {"success": True}


@app.post("/api/browser/jellyfin")
def jellyfin():
    browser.open_jellyfin()
    return {"success": True}


@app.post("/api/browser/open")
def open_url(request: URLRequest):
    try:
        browser.open_url(request.url)
        return {"success": True}
    except ValueError as exc:
        raise HTTPException(400, str(exc))


@app.get("/api/audio/volume")
def get_volume():
    return audio.get_volume()


@app.post("/api/audio/volume")
def set_volume(request: VolumeRequest):
    return audio.set_volume(request.volume)


@app.post("/api/audio/mute")
def mute():
    return audio.toggle_mute()


@app.post("/api/playback")
def control_playback(request: PlaybackRequest):
    try:
        playback.send_command(request.action)
        return {"success": True}
    except ValueError as exc:
        raise HTTPException(400, str(exc))


# Smart remote mouse and keyboard controls
from remote_api import router as remote_router

app.include_router(remote_router)
