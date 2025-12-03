
package com.telemetry.ingestion.dto;

import java.time.OffsetDateTime;

public class AggregateDto {
    public Long id;
    public OffsetDateTime windowStart;
    public OffsetDateTime windowEnd;
    public String service;
    public Double p50;
    public Double p95;
    public Double p99;
    public Double qps;
    public Double errorRate;
}
