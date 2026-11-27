package com.eletrotudo.entregas.dto;

import java.util.List;

public record NotificationDto(
        String id,
        String title,
        String message,
        String deliveryId,
        String orderNumber,
        String type,
        String createdAt,
        List<String> readBy
) {
}
