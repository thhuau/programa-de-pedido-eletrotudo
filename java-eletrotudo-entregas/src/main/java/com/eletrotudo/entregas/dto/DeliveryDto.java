package com.eletrotudo.entregas.dto;

import java.util.List;

public record DeliveryDto(
        String id,
        String orderNumber,
        String deliveryDate,
        String customerName,
        String customerPhone,
        String address,
        String number,
        String neighborhood,
        String referencePoint,
        String notes,
        String sellerId,
        String sellerName,
        String branch,
        String driverId,
        String driverName,
        String handlingByUserId,
        String handlingByUserName,
        Integer version,
        String deliveryType,
        String status,
        String receiverName,
        String completionNotes,
        String createdAt,
        String updatedAt,
        CoordsDto coords,
        List<DeliveryEventDto> history
) {
}
