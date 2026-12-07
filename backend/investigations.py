"""Example of per-user authorization. Every query filters by the authenticated user's id,
so one researcher can never read or change another's records."""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import Investigation, User, get_db
from .sessions import current_user, require_same_origin

router = APIRouter(prefix="/api/investigations", tags=["investigations"])


class InvestigationIn(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    question: str = Field(default="", max_length=4000)
    snapshot: str = Field(default="", max_length=200000)


def _out(i: Investigation, full: bool = False) -> dict:
    d = {"id": i.id, "title": i.title, "question": i.question, "created_at": i.created_at.isoformat(), "has_snapshot": bool(i.snapshot)}
    if full:
        d["snapshot"] = i.snapshot
    return d


@router.get("")
def list_mine(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Investigation).where(Investigation.user_id == user.id).order_by(Investigation.id.desc()))
    return [_out(r) for r in rows]


@router.post("", status_code=201, dependencies=[Depends(require_same_origin)])
def create(body: InvestigationIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = Investigation(user_id=user.id, title=body.title, question=body.question, snapshot=body.snapshot)
    db.add(row)
    db.commit()
    return _out(row)


@router.get("/{inv_id}")
def get_one(inv_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = db.scalar(select(Investigation).where(Investigation.id == inv_id, Investigation.user_id == user.id))
    if not row:
        raise HTTPException(404)  # 404, not 403, so ids of other users' records are not revealed
    return _out(row, full=True)


@router.delete("/{inv_id}", status_code=204, dependencies=[Depends(require_same_origin)])
def delete(inv_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = db.scalar(select(Investigation).where(Investigation.id == inv_id, Investigation.user_id == user.id))
    if not row:
        raise HTTPException(404)
    db.delete(row)
    db.commit()
