import json
import os
import secrets
import string
from contextlib import asynccontextmanager
from typing import Optional

import asyncpg
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

pool: Optional[asyncpg.Pool] = None


def gen_id(length: int = 8) -> str:
    alphabet = string.ascii_lowercase + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))


@asynccontextmanager
async def lifespan(_app: FastAPI):
    global pool
    db_url = os.environ["DATABASE_URL"]
    if db_url.startswith("postgres://"):
        db_url = db_url.replace("postgres://", "postgresql://", 1)
    pool = await asyncpg.create_pool(db_url, min_size=2, max_size=10)
    async with pool.acquire() as conn:
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS stories (
                id TEXT PRIMARY KEY,
                data JSONB NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW()
            )
        """)
    yield
    await pool.close()


app = FastAPI(title="GrandStory API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class SaveStory(BaseModel):
    title: str
    subtitle: str
    narrative: str
    timeline: list = []
    emotions: list = []
    quotes: list = []
    wisdom: str = ""
    closing: str = ""
    imagePrompt: Optional[str] = None
    coverImageUrl: Optional[str] = None
    recordingUrl: Optional[str] = None
    callId: Optional[str] = None
    userName: Optional[str] = None
    lovedOneName: Optional[str] = None


class UpdateStory(BaseModel):
    coverImageUrl: Optional[str] = None
    recordingUrl: Optional[str] = None


@app.post("/stories")
async def create_story(body: SaveStory):
    assert pool is not None
    sid = gen_id()
    async with pool.acquire() as conn:
        for _ in range(5):
            exists = await conn.fetchval(
                "SELECT 1 FROM stories WHERE id = $1", sid
            )
            if not exists:
                break
            sid = gen_id()
        await conn.execute(
            "INSERT INTO stories (id, data) VALUES ($1, $2)",
            sid,
            json.dumps(body.model_dump()),
        )
    return {"id": sid}


@app.get("/stories/{sid}")
async def get_story(sid: str):
    assert pool is not None
    async with pool.acquire() as conn:
        row = await conn.fetchrow(
            "SELECT data, created_at FROM stories WHERE id = $1", sid
        )
    if not row:
        raise HTTPException(status_code=404, detail="Story not found")
    data = json.loads(row["data"])
    data["createdAt"] = row["created_at"].isoformat()
    return data


@app.patch("/stories/{sid}")
async def update_story(sid: str, body: UpdateStory):
    assert pool is not None
    async with pool.acquire() as conn:
        row = await conn.fetchrow("SELECT data FROM stories WHERE id = $1", sid)
        if not row:
            raise HTTPException(status_code=404, detail="Story not found")
        data = json.loads(row["data"])
        updates = body.model_dump(exclude_none=True)
        data.update(updates)
        await conn.execute(
            "UPDATE stories SET data = $1 WHERE id = $2",
            json.dumps(data),
            sid,
        )
    return {"ok": True}


@app.get("/health")
async def health():
    return {"status": "ok"}
