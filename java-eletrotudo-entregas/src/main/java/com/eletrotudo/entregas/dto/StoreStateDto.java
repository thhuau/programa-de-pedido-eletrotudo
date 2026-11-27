package com.eletrotudo.entregas.dto;

import java.util.List;

public record StoreStateDto(
        List<StaffUserDto> users,
        List<DeliveryDto> deliveries,
        List<NotificationDto> notifications,
        List<OnlineSessionDto> onlineSessions
) {
}
