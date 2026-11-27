package com.eletrotudo.entregas.dto;

public record DeliveryEventDto(
        String id,
        String timestamp,
        String actorName,
        String actorRole,
        String message,
        String status
) {
}
