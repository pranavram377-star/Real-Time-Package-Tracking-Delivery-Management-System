import json
import os
import random
import string
from fastapi import Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select, desc
from sqlalchemy.orm import Session
from redis import Redis

from .database import Base, engine, get_db
from .models import Package, TrackingEvent
from .schemas import PackageCreate, PackageOut, StatusUpdate, TrackingEventOut
from .realtime import manager

app = FastAPI(title="Real-Time Package Tracking API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

redis_client = Redis.from_url(
    os.getenv("REDIS_URL", "redis://localhost:6379/0"),
    decode_responses=True,
)

@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)

@app.get("/health")
def health():
    redis_ok = False
    try:
        redis_client.ping()
        redis_ok = True
    except Exception:
        pass
    return {"status": "ok", "redis": redis_ok}

def tracking_code():
    suffix = "".join(random.choices(string.ascii_uppercase + string.digits, k=8))
    return f"PKG-{suffix}"

@app.get("/packages", response_model=list[PackageOut])
def list_packages(db: Session = Depends(get_db)):
    return db.scalars(select(Package).order_by(desc(Package.updated_at))).all()

@app.post("/packages", response_model=PackageOut, status_code=201)
def create_package(payload: PackageCreate, db: Session = Depends(get_db)):
    pkg = Package(
        tracking_number=tracking_code(),
        customer_name=payload.customer_name,
        customer_phone=payload.customer_phone,
        origin=payload.origin,
        destination=payload.destination,
    )
    db.add(pkg)
    db.flush()

    event = TrackingEvent(
        tracking_number=pkg.tracking_number,
        status="CREATED",
        location=payload.origin,
        latitude=pkg.latitude,
        longitude=pkg.longitude,
        note="Package created",
    )
    db.add(event)
    db.commit()
    db.refresh(pkg)
    return pkg

@app.get("/packages/{tracking_number}", response_model=PackageOut)
def get_package(tracking_number: str, db: Session = Depends(get_db)):
    cache_key = f"package:{tracking_number}"
    cached = None
    try:
        cached = redis_client.get(cache_key)
    except Exception:
        pass

    if cached:
        return json.loads(cached)

    pkg = db.scalar(select(Package).where(Package.tracking_number == tracking_number))
    if not pkg:
        raise HTTPException(404, "Package not found")

    data = PackageOut.model_validate(pkg).model_dump(mode="json")
    try:
        redis_client.setex(cache_key, 60, json.dumps(data))
    except Exception:
        pass
    return data

@app.get("/packages/{tracking_number}/events", response_model=list[TrackingEventOut])
def get_events(tracking_number: str, db: Session = Depends(get_db)):
    return db.scalars(
        select(TrackingEvent)
        .where(TrackingEvent.tracking_number == tracking_number)
        .order_by(desc(TrackingEvent.created_at))
    ).all()

@app.patch("/packages/{tracking_number}/status", response_model=PackageOut)
async def update_status(
    tracking_number: str,
    payload: StatusUpdate,
    db: Session = Depends(get_db),
):
    pkg = db.scalar(select(Package).where(Package.tracking_number == tracking_number))
    if not pkg:
        raise HTTPException(404, "Package not found")

    pkg.status = payload.status
    pkg.latitude = payload.latitude
    pkg.longitude = payload.longitude

    event = TrackingEvent(
        tracking_number=tracking_number,
        status=payload.status,
        location=payload.location,
        latitude=payload.latitude,
        longitude=payload.longitude,
        note=payload.note,
    )
    db.add(event)
    db.commit()
    db.refresh(pkg)

    try:
        redis_client.delete(f"package:{tracking_number}")
    except Exception:
        pass

    data = PackageOut.model_validate(pkg).model_dump(mode="json")
    await manager.broadcast(
        tracking_number,
        {"type": "PACKAGE_UPDATED", "package": data, "event": payload.model_dump()},
    )
    return pkg

@app.websocket("/ws/packages/{tracking_number}")
async def websocket_tracking(websocket: WebSocket, tracking_number: str):
    await manager.connect(tracking_number, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(tracking_number, websocket)
