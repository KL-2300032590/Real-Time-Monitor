from kafka import KafkaConsumer
import json

c = KafkaConsumer(
    "telemetry.raw",
    bootstrap_servers="localhost:29092",
    auto_offset_reset="earliest",
    value_deserializer=lambda m: json.loads(m.decode("utf-8"))
)

print("Listening...")
for msg in c:
    print("RECEIVED:", msg.value)
