package com.telemetry.ingestion.controller;

import com.telemetry.ingestion.dto.AggregateDto;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

@RestController
@RequestMapping("/api/v1/aggregates")
public class AggregateController {

    private final JdbcTemplate jdbcTemplate;

    public AggregateController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/{service}")
    public List<AggregateDto> getAggregates(
            @PathVariable String service,
            @RequestParam(defaultValue = "20") int limit
    ) {
        String sql = """
            SELECT id,
                   window_start,
                   window_end,
                   service,
                   p50,
                   p95,
                   p99,
                   qps,
                   error_rate
            FROM telemetry_aggregate
            WHERE service = ?
            ORDER BY window_start DESC
            LIMIT ?
            """;

        return jdbcTemplate.query(sql, this::mapRow, service, limit);
    }

    private AggregateDto mapRow(ResultSet rs, int rowNum) throws SQLException {
        AggregateDto dto = new AggregateDto();
        dto.id = rs.getLong("id");
        dto.windowStart = rs.getObject("window_start", java.time.OffsetDateTime.class);
        dto.windowEnd = rs.getObject("window_end", java.time.OffsetDateTime.class);
        dto.service = rs.getString("service");
        dto.p50 = (Double) rs.getObject("p50");
        dto.p95 = (Double) rs.getObject("p95");
        dto.p99 = (Double) rs.getObject("p99");
        dto.qps = (Double) rs.getObject("qps");
        dto.errorRate = (Double) rs.getObject("error_rate");
        return dto;
    }
}
