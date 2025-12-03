FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY generate.py .
ENV INGEST_URL=http://ingestion-service:8000/api/v1/telemetry
CMD ["python", "generate.py"]
