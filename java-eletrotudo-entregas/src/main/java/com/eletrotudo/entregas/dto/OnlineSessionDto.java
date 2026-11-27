package com.eletrotudo.entregas.dto;

public record OnlineSessionDto(
        String sessionId,
        String userId,
        String userName,
        String role,
        String branch,
        String station,
        String connectedAt
) {
}
