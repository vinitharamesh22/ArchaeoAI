from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import Report, User, get_db
from .sessions import current_user, require_same_origin

router = APIRouter(prefix="/api/reports", tags=["reports"])


class ReportIn(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    body: str = Field(max_length=200000)


def _out(r: Report, full: bool = False) -> dict:
    d = {"id": r.id, "title": r.title, "created_at": r.created_at.isoformat()}
    if full:
        d["body"] = r.body
    return d


@router.get("")
def list_mine(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return [_out(r) for r in db.scalars(select(Report).where(Report.user_id == user.id).order_by(Report.id.desc()))]


@router.post("", status_code=201, dependencies=[Depends(require_same_origin)])
def create(body: ReportIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    r = Report(user_id=user.id, title=body.title, body=body.body)
    db.add(r)
    db.commit()
    return _out(r)


@router.get("/{rid}")
def get_one(rid: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    r = db.scalar(select(Report).where(Report.id == rid, Report.user_id == user.id))
    if not r:
        raise HTTPException(404)
    return _out(r, full=True)


@router.delete("/{rid}", status_code=204, dependencies=[Depends(require_same_origin)])
def delete(rid: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    r = db.scalar(select(Report).where(Report.id == rid, Report.user_id == user.id))
    if not r:
        raise HTTPException(404)
    db.delete(r)
    db.commit()
