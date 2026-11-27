package com.eletrotudo.entregas.dto;

import jakarta.validation.constraints.NotBlank;

public record MarkNotificationsReadRequest(
        @NotBlank(message = "userId obrigatório.")
        String userId,
        String notificationId
) {
}
