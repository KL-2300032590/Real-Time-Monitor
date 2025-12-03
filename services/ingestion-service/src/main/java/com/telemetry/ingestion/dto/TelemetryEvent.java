package com.telemetry.ingestion.dto;

import java.time.OffsetDateTime;
import java.util.Map;

public class TelemetryEvent {
    public String eventId;
    public OffsetDateTime timestamp;
    public String service;
    public String instance;
    public String route;
    public String method;
    public Integer status;
    public Double latencyMs;
    public Integer payloadSize;
    public String host;
    public Map<String, Object> tags;
}
