"""from_db reads every service in two queries. Needs TEST_DATABASE_URL (scratch database)."""

import os
import uuid
from collections.abc import Iterator
from datetime import UTC, datetime, timedelta
from typing import Any

import psycopg
import pytest

from analysis import services_final

URL = os.environ.get("TEST_DATABASE_URL", "")
needs_db = pytest.mark.skipif(not URL, reason="TEST_DATABASE_URL not set")
T0 = datetime(2024, 3, 5, tzinfo=UTC)


@pytest.fixture
def db() -> Iterator[psycopg.Connection[Any]]:
    assert "scratch" in URL, "refusing to write to a non-scratch database"
    with psycopg.connect(URL, autocommit=True) as connection:
        connection.execute("truncate service cascade")
        for slug in ("a", "b", "c"):
            connection.execute(
                "insert into service values"
                " (%s,%s,'c','downstream','statuspage','https://x.test',now())",
                (slug, slug.upper()),
            )
        yield connection


def add(db: psycopg.Connection[Any], slug: str, n: int, days: int) -> None:
    uid = str(uuid.uuid4())
    when = T0 + timedelta(days=days)
    db.execute(
        "insert into incident (uid, service_slug, external_id, title, impact, created_at,"
        " ingest_mode, first_seen_at, available_at, content_hash)"
        " values (%s, %s, %s, %s, 'minor', %s, 'backfill', now(), %s, 'h')",
        (uid, slug, f"{slug}{n}", f"{slug}{n}", when, when),
    )
    db.execute(
        "insert into incident_update (uid, incident_uid, external_id, status, body, created_at,"
        " first_seen_at, available_at, content_hash)"
        " values (%s,%s,'u','investigating','body',%s,now(),now(),'h')",
        (str(uuid.uuid4()), uid, when),
    )


@needs_db
def test_depth_and_samples_match_the_old_per_service_queries(
    db: psycopg.Connection[Any], monkeypatch: pytest.MonkeyPatch
) -> None:
    for n, days in enumerate([40, 0, 90]):
        add(db, "a", n, days)
    add(db, "b", 0, 10)
    monkeypatch.setattr(services_final, "SAMPLE_TEXTS", 2)
    monkeypatch.setattr(services_final, "is_english", lambda texts: list(texts))
    candidates = [{"slug": s, "platform": "statuspage"} for s in ("a", "b", "c")]
    depth: dict[str, Any] = {"b": {"months_history": "99"}}
    got: Any = services_final.from_db(db, candidates, depth)
    assert depth["a"]["earliest_month"] == "2024-03"  # the oldest incident, filled in
    assert depth["b"] == {"months_history": "99"}  # known from the probe, left alone
    assert "c" not in depth  # no incidents, no depth
    assert got == {"a": ["a1 body", "a0 body"], "b": ["b0 body"], "c": []}  # oldest first, capped
