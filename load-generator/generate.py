#!/usr/bin/env python3
"""
Load Generator:
- Simulates multiple microservices sending telemetry
- Continuously hits the ingestion API so your dashboard always has data
"""

import requests
import uuid
import time
import random
from datetime import datetime, timezone

INGEST_URL = "http://localhost:8000/api/v1/telemetry"

SERVICES = [
    "user-service",
    "auth-service",
    "payment-service",
]

ROUTES = {
    "user-service": ["/api/v1/users", "/api/v1/profile"],
    "auth-service": ["/api/v1/login", "/api/v1/refresh"],
    "payment-service": ["/api/v1/pay", "/api/v1/refund"],
}

def make_event(service: str) -> dict:
    # give each service a slightly different latency profile
    if service == "user-service":
        base = 80
    elif service == "auth-service":
        base = 120
    else:  # payment-service
        base = 200

    latency = random.uniform(base * 0.5, base * 2.0)

    status = 200
    # small chance of 500s
    if random.random() < 0.05:
        status = 500

    now = datetime.now(timezone.utc).isoformat()

    return {
        "eventId": str(uuid.uuid4()),
        "timestamp": now,
        "service": service,
        "instance": f"{service}-{random.randint(1,3)}",
        "route": random.choice(ROUTES[service]),
        "method": "GET",
        "status": status,
        "latencyMs": latency,
        "payloadSize": random.randint(200, 4000),
        "host": "localhost",
        "tags": {"env": "local"},
    }

def main():
    print("Load generator started. Ctrl+C to stop.")
    while True:
        svc = random.choice(SERVICES)
        event = make_event(svc)
        try:
            r = requests.post(INGEST_URL, json=event, timeout=1)
            print(f"{r.status_code} -> {svc} latency={event['latencyMs']:.1f} status={event['status']}")
        except Exception as e:
            print("error sending:", e)

        time.sleep(0.2)  # ~5 events per second

if __name__ == "__main__":
    main()
