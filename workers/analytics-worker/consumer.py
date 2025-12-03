#!/usr/bin/env python3
"""
ULTRA SIMPLE ANALYTICS:
- Consume from telemetry.raw
- For EACH event, insert one row into telemetry_aggregate
  p50 = p95 = p99 = latencyMs
  qps = 1
  error_rate = 0 or 1 depending on status
"""

import json
import datetime
from kafka import KafkaConsumer
from sqlalchemy import create_engine, text

KAFKA_SERVER = "127.0.0.1:29092"
TOPIC = "telemetry.raw"
PG_CONN = "postgresql://monitor_user:strong_db_pass@127.0.0.1:5432/telemetry"

engine = create_engine(PG_CONN)

consumer = KafkaConsumer(
    TOPIC,
    bootstrap_servers=[KAFKA_SERVER],
    auto_offset_reset="earliest",
    group_id="analytics-simple",
    enable_auto_commit=True,
    value_deserializer=lambda m: json.loads(m.decode("utf-8"))
)


print("Simple analytics worker started...")

sql = """
INSERT INTO telemetry_aggregate
(window_start, window_end, service, p50, p95, p99, qps, error_rate)
VALUES (:ws, :we, :svc, :p50, :p95, :p99, :qps, :er)
"""

for msg in consumer:
    evt = msg.value
    try:
        ts = datetime.datetime.fromisoformat(evt["timestamp"].replace("Z", "+00:00"))
    except Exception:
        ts = datetime.datetime.utcnow()

    svc = evt.get("service", "unknown")
    latency = float(evt.get("latencyMs", 0.0))
    status = int(evt.get("status", 0))
    error_rate = 1.0 if status >= 500 else 0.0

    ws = ts.replace(second=0, microsecond=0)
    we = ws + datetime.timedelta(seconds=60)

    with engine.begin() as conn:
        conn.execute(
            text(sql),
            {
                "ws": ws,
                "we": we,
                "svc": svc,
                "p50": latency,
                "p95": latency,
                "p99": latency,
                "qps": 1.0,
                "er": error_rate,
            },
        )

    print("INSERTED AGG:", svc, latency, "status", status)
