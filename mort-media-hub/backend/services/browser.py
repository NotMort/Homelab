import os
import subprocess
from urllib.parse import urlparse

ENV = {
    **os.environ,
    "DISPLAY": ":0",
    "XAUTHORITY": os.path.expanduser("~/.Xauthority")
}

YOUTUBE = "https://www.youtube.com"
JELLYFIN = "http://192.168.1.146:8096"


def open_url(url: str):
    parsed = urlparse(url)

    allowed = (
        parsed.scheme == "https"
        and parsed.hostname in {
            "youtube.com",
            "www.youtube.com",
            "youtu.be",
            "m.youtube.com"
        }
    ) or (
        parsed.scheme == "http"
        and parsed.netloc == "192.168.1.146:8096"
    )

    if not allowed or parsed.username or parsed.password:
        raise ValueError("Unsupported media URL")

    subprocess.Popen(
        ["chromium", "--start-maximized", url],
        env=ENV,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        start_new_session=True
    )


def open_youtube():
    open_url(YOUTUBE)


def open_jellyfin():
    open_url(JELLYFIN)
