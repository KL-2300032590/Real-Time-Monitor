package com.telemetry.ingestion.controller;

import com.telemetry.ingestion.dto.TelemetryEvent;

import tools.jackson.databind.ObjectMapper;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/telemetry")
public class TelemetryController {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper mapper = new ObjectMapper();

    @Value("${kafka.topic.telemetry-raw}")
    private String topic;

    public TelemetryController(KafkaTemplate<String, String> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    @PostMapping
    public String ingest(@RequestBody TelemetryEvent evt) throws Exception {
        String json = mapper.writeValueAsString(evt);
        kafkaTemplate.send(topic, evt.eventId, json);
        return "OK";
    }
}
