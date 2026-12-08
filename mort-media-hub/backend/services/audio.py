import subprocess

SINK = "@DEFAULT_AUDIO_SINK@"


def run(*args):
    return subprocess.check_output(
        ["wpctl", *args],
        text=True,
        timeout=5
    ).strip()


def get_volume():
    output = run("get-volume", SINK)

    return {
        "volume": round(float(output.split()[1]) * 100),
        "muted": "[MUTED]" in output
    }


def set_volume(volume: int):
    run("set-volume", SINK, f"{volume}%")
    return get_volume()


def toggle_mute():
    run("set-mute", SINK, "toggle")
    return get_volume()
