from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from services import remote

router = APIRouter(
    prefix="/api/remote",
    tags=["Remote Control"],
)


class MouseMove(BaseModel):
    dx: int = Field(ge=-500, le=500)
    dy: int = Field(ge=-500, le=500)


class MouseClick(BaseModel):
    button: Literal[1, 3] = 1


class MouseScroll(BaseModel):
    amount: int = Field(ge=-10, le=10)


class KeyboardText(BaseModel):
    text: str = Field(max_length=500)


class KeyboardKey(BaseModel):
    key: str = Field(max_length=30)


@router.post("/move")
def move(data: MouseMove):
    remote.move_mouse(data.dx, data.dy)
    return {"success": True}


@router.post("/click")
def click(data: MouseClick):
    remote.click_mouse(data.button)
    return {"success": True}


@router.post("/scroll")
def scroll(data: MouseScroll):
    remote.scroll_mouse(data.amount)
    return {"success": True}


@router.post("/type")
def type_text(data: KeyboardText):
    remote.type_text(data.text)
    return {"success": True}


@router.post("/key")
def press_key(data: KeyboardKey):
    try:
        remote.press_key(data.key)
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    return {"success": True}
