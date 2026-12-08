import os
import subprocess

ENV = {
    **os.environ,
    "DISPLAY": ":0",
    "XAUTHORITY": os.path.expanduser("~/.Xauthority")
}

KEYS = {
    "play_pause": "space",
    "forward": "Right",
    "rewind": "Left",
    "fullscreen": "f",
    "browser_fullscreen": "F11",
    "up": "Up",
    "down": "Down",
    "left": "Left",
    "right": "Right",
    "enter": "Return",
    "escape": "Escape",
    "back": "alt+Left",
    "refresh": "ctrl+r",
    "next_tab": "ctrl+Tab",
    "close_tab": "ctrl+w"
}


def send_command(action: str):
    if action not in KEYS:
        raise ValueError("Unknown command")

    subprocess.run(
        ["xdotool", "key", "--clearmodifiers", KEYS[action]],
        env=ENV,
        check=True,
        timeout=5
    )
