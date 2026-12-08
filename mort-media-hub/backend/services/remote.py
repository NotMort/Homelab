import os
import subprocess
from threading import Lock

ENV = {
    **os.environ,
    "DISPLAY": ":0",
    "XAUTHORITY": os.path.expanduser("~/.Xauthority"),
}

LOCK = Lock()


def execute(*args):
    with LOCK:
        subprocess.run(
            ["xdotool", *map(str, args)],
            env=ENV,
            check=True,
            timeout=5,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )


def move_mouse(dx: int, dy: int):
    if dx or dy:
        execute("mousemove_relative", "--", dx, dy)


def click_mouse(button: int = 1):
    if button not in (1, 3):
        raise ValueError("Invalid mouse button")

    execute("click", button)


def scroll_mouse(amount: int):
    if amount == 0:
        return

    button = 5 if amount > 0 else 4

    execute(
        "click",
        "--repeat",
        min(abs(amount), 10),
        "--delay",
        10,
        button,
    )


def type_text(text: str):
    if text:
        execute(
            "type",
            "--clearmodifiers",
            "--delay",
            5,
            "--",
            text,
        )


def press_key(key: str):
    allowed = {
        "Return",
        "BackSpace",
        "Escape",
        "Tab",
        "Delete",
        "Left",
        "Right",
        "Up",
        "Down",
        "F11",
        "ctrl+a",
        "ctrl+l",
        "alt+Left",
    }

    if key not in allowed:
        raise ValueError("Unsupported key")

    execute("key", "--clearmodifiers", key)
