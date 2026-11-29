import logging
import re
from datetime import datetime
from pathlib import Path
from typing import List, Optional
from uuid import uuid4

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile
from pydantic import BaseModel, Field
from pymongo.errors import DuplicateKeyError

from api.deps import get_blog_editor_user
from models.mongo_models import BlogPost, User

router = APIRouter()
logger = logging.getLogger(__name__)

_MAX_COVER_BYTES = 5 * 1024 * 1024
_COVER_CONTENT_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}


def _blog_upload_dir() -> Path:
    return Path(__file__).resolve().parents[3] / "uploads" / "blog"


def _slugify(title: str) -> str:
    s = title.lower().strip()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    s = re.sub(r"-+", "-", s).strip("-")
    return s[:120] or "post"


class BlogPostCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=300)
    slug: Optional[str] = Field(None, max_length=200)
    excerpt: Optional[str] = Field(None, max_length=500)
    body: str = Field(..., min_length=1)
    cover_image_url: Optional[str] = None
    author_name: str = Field(default="WashLink", max_length=120)
    published: bool = False


class BlogPostUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=300)
    slug: Optional[str] = Field(None, max_length=200)
    excerpt: Optional[str] = Field(None, max_length=500)
    body: Optional[str] = Field(None, min_length=1)
    cover_image_url: Optional[str] = None
    author_name: Optional[str] = Field(None, max_length=120)
    published: Optional[bool] = None


def _post_to_dict(p: BlogPost) -> dict:
    return {
        "id": str(p.id),
        "title": p.title,
        "slug": p.slug,
        "excerpt": p.excerpt,
        "body": p.body,
        "cover_image_url": p.cover_image_url,
        "author_name": p.author_name,
        "published": p.published,
        "published_at": p.published_at.isoformat() if p.published_at else None,
        "created_at": p.created_at.isoformat() if p.created_at else None,
        "updated_at": p.updated_at.isoformat() if p.updated_at else None,
    }


def _public_dict(p: BlogPost) -> dict:
    return {
        "id": str(p.id),
        "title": p.title,
        "slug": p.slug,
        "excerpt": p.excerpt,
        "cover_image_url": p.cover_image_url,
        "author_name": p.author_name,
        "published_at": p.published_at.isoformat() if p.published_at else None,
    }


async def _unique_slug(base: str) -> str:
    slug = base
    n = 0
    while await BlogPost.find_one(BlogPost.slug == slug):
        n += 1
        slug = f"{base}-{n}"
    return slug


@router.get("/public/posts", response_model=List[dict])
async def list_public_posts(skip: int = 0, limit: int = 20):
    q = BlogPost.find(BlogPost.published == True).sort(-BlogPost.updated_at)
    posts = await q.skip(skip).limit(min(limit, 50)).to_list()
    return [_public_dict(p) for p in posts]


@router.get("/public/posts/{slug}", response_model=dict)
async def get_public_post_by_slug(slug: str):
    post = await BlogPost.find_one(BlogPost.slug == slug, BlogPost.published == True)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    d = _public_dict(post)
    d["body"] = post.body
    return d


@router.post("/admin/upload-cover")
async def upload_blog_cover_image(
    request: Request,
    file: UploadFile = File(...),
    current_user: User = Depends(get_blog_editor_user),
):
    """
    Upload a cover image for a blog post. Returns a public URL under /static/blog/...
    """
    raw_ct = (file.content_type or "").split(";")[0].strip().lower()
    ext = _COVER_CONTENT_TYPES.get(raw_ct)
    if not ext:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Use JPEG, PNG, WebP, or GIF.",
        )
    data = await file.read()
    if len(data) > _MAX_COVER_BYTES:
        raise HTTPException(status_code=400, detail="Image must be 5 MB or smaller")

    upload_dir = _blog_upload_dir()
    upload_dir.mkdir(parents=True, exist_ok=True)
    fname = f"{uuid4().hex}{ext}"
    dest = upload_dir / fname
    dest.write_bytes(data)

    base = str(request.base_url).rstrip("/")
    url = f"{base}/static/blog/{fname}"
    return {"url": url, "filename": fname}


@router.get("/admin/posts", response_model=List[dict])
async def list_all_posts(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_blog_editor_user),
):
    posts = await BlogPost.find_all().sort(-BlogPost.updated_at).skip(skip).limit(min(limit, 200)).to_list()
    return [_post_to_dict(p) for p in posts]


@router.post("/admin/posts", response_model=dict)
async def create_post(payload: BlogPostCreate, current_user: User = Depends(get_blog_editor_user)):
    title = (payload.title or "").strip()
    body = (payload.body or "").strip()
    if not title or not body:
        raise HTTPException(status_code=400, detail="Title and body cannot be empty")

    excerpt = (payload.excerpt or "").strip() or None
    cover = (payload.cover_image_url or "").strip() or None
    author_name = (payload.author_name or "WashLink").strip() or "WashLink"

    base = _slugify((payload.slug or "").strip() or title)
    published_at = datetime.utcnow() if payload.published else None

    last_error: Optional[Exception] = None
    for attempt in range(6):
        slug = await _unique_slug(base if attempt == 0 else f"{base}-{uuid4().hex[:10]}")
        post = BlogPost(
            title=title,
            slug=slug,
            excerpt=excerpt,
            body=body,
            cover_image_url=cover,
            author_name=author_name,
            published=bool(payload.published),
            published_at=published_at,
        )
        try:
            await post.insert()
            logger.info("Blog post created id=%s slug=%s by user=%s", post.id, slug, current_user.id)
            return _post_to_dict(post)
        except DuplicateKeyError as e:
            last_error = e
            logger.warning("Blog slug collision on insert, retrying: %s", slug)
            continue
        except Exception as e:
            logger.exception("Blog post insert failed")
            raise HTTPException(status_code=500, detail=f"Could not save blog post: {e!s}") from e

    raise HTTPException(
        status_code=409,
        detail="Could not save blog post due to a slug conflict. Try a different title or slug.",
    ) from last_error


@router.patch("/admin/posts/{post_id}", response_model=dict)
async def update_post(
    post_id: str,
    payload: BlogPostUpdate,
    current_user: User = Depends(get_blog_editor_user),
):
    try:
        oid = PydanticObjectId(post_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid post id")
    post = await BlogPost.get(oid)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    data = payload.model_dump(exclude_unset=True)
    slug_in = data.pop("slug", None)
    if slug_in is not None:
        slug_clean = str(slug_in).strip()
        if slug_clean:
            new_slug = _slugify(slug_clean)
            existing = await BlogPost.find_one(BlogPost.slug == new_slug, BlogPost.id != post.id)
            post.slug = await _unique_slug(new_slug) if existing else new_slug

    for k, v in data.items():
        if hasattr(post, k):
            if k in ("excerpt", "cover_image_url") and isinstance(v, str):
                v = v.strip() or None
            if k == "title" and isinstance(v, str):
                v = v.strip()
            if k == "body" and isinstance(v, str):
                v = v.strip()
            if k == "author_name" and isinstance(v, str):
                v = v.strip() or "WashLink"
            setattr(post, k, v)

    if payload.published is True and not post.published_at:
        post.published_at = datetime.utcnow()
    if payload.published is False:
        post.published_at = None

    try:
        await post.save()
    except DuplicateKeyError as e:
        logger.warning("Blog slug duplicate on update: %s", e)
        raise HTTPException(
            status_code=409,
            detail="That slug is already used by another post. Pick a different slug.",
        ) from e
    except Exception as e:
        logger.exception("Blog post update failed")
        raise HTTPException(status_code=500, detail=f"Could not save changes: {e!s}") from e

    logger.info("Blog post updated id=%s by user=%s", post.id, current_user.id)
    return _post_to_dict(post)


@router.delete("/admin/posts/{post_id}")
async def delete_post(post_id: str, current_user: User = Depends(get_blog_editor_user)):
    try:
        oid = PydanticObjectId(post_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid post id")
    post = await BlogPost.get(oid)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    await post.delete()
    return {"ok": True}
