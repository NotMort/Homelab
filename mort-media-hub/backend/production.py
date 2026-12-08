import os
import secrets
import base64
from pathlib import Path

from fastapi import Request
from fastapi.responses import PlainTextResponse
from fastapi.staticfiles import StaticFiles

from main import app

USERNAME = os.environ["MEDIA_HUB_USERNAME"]
PASSWORD = os.environ["MEDIA_HUB_PASSWORD"]

if not USERNAME or not PASSWORD:
    raise RuntimeError("Missing authentication credentials")

EXPECTED = base64.b64encode(
    f"{USERNAME}:{PASSWORD}".encode("utf-8")
).decode("ascii")


@app.middleware("http")
async def authenticate(request: Request, call_next):
    authorization = request.headers.get(
        "Authorization", ""
    )

    scheme, _, credentials = authorization.partition(" ")

    if (
        scheme.lower() != "basic"
        or not secrets.compare_digest(
            credentials.encode("utf-8"),
            EXPECTED.encode("utf-8")
        )
    ):
        return PlainTextResponse(
            "Authentication required",
            status_code=401,
            headers={
                "WWW-Authenticate":
                    'Basic realm="Mort Media Hub"'
            }
        )

    if request.method not in {"GET", "HEAD", "OPTIONS"}:
        origin = request.headers.get("origin")
        expected_origin = (
            f"{request.url.scheme}://"
            f"{request.headers.get('host')}"
        )

        if origin and origin != expected_origin:
            return PlainTextResponse(
                "Invalid request origin",
                status_code=403
            )

    return await call_next(request)


DIST = (
    Path(__file__).resolve().parent.parent
    / "frontend"
    / "dist"
)

app.mount(
    "/",
    StaticFiles(directory=str(DIST), html=True),
    name="frontend"
)
