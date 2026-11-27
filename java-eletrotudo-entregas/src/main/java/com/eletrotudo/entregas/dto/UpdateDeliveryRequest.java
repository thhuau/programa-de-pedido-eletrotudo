package com.eletrotudo.entregas.dto;

public record UpdateDeliveryRequest(
        String status,
        String driverId,
        String driverName,
        String receiverName,
        String completionNotes,
        String handlingAction,
        Integer expectedVersion,
        String actorId,
        String actorName,
        String actorRole
) {
}
