package com.eletrotudo.entregas.dto;

public record PresenceRequest(
        String sessionId,
        String userId
) {
}
