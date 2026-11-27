package com.eletrotudo.entregas.service;

import com.eletrotudo.entregas.dto.NotificationDto;
import com.eletrotudo.entregas.model.AppNotification;
import com.eletrotudo.entregas.repository.NotificationRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class NotificationService {

    private static final TypeReference<List<String>> STRING_LIST_TYPE = new TypeReference<>() {};

    private final NotificationRepository notificationRepository;
    private final ObjectMapper objectMapper;

    public NotificationService(NotificationRepository notificationRepository, ObjectMapper objectMapper) {
        this.notificationRepository = notificationRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> listRecent() {
        return notificationRepository.findTop60ByOrderByCreatedAtDesc()
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public void createNotification(
            String title,
            String message,
            String deliveryId,
            String orderNumber,
            String type
    ) {
        AppNotification notification = new AppNotification();
        notification.setId("notif-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 4));
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setDeliveryId(deliveryId);
        notification.setOrderNumber(orderNumber);
        notification.setType(type);
        notification.setCreatedAt(Instant.now().toString());
        notification.setReadByJson("[]");
        notificationRepository.save(notification);
    }

    @Transactional
    public void markRead(String userId, String notificationId) {
        List<AppNotification> targets;
        if (notificationId != null && !notificationId.isBlank()) {
            targets = notificationRepository.findById(notificationId)
                    .map(List::of)
                    .orElseGet(List::of);
        } else {
            targets = notificationRepository.findAll();
        }

        for (AppNotification notif : targets) {
            List<String> readBy = new ArrayList<>(parseReadBy(notif.getReadByJson()));
            if (!readBy.contains(userId)) {
                readBy.add(userId);
                notif.setReadByJson(serializeReadBy(readBy));
                notificationRepository.save(notif);
            }
        }
    }

    private NotificationDto toDto(AppNotification n) {
        return new NotificationDto(
                n.getId(),
                n.getTitle(),
                n.getMessage(),
                n.getDeliveryId(),
                n.getOrderNumber(),
                n.getType(),
                n.getCreatedAt(),
                parseReadBy(n.getReadByJson())
        );
    }

    private List<String> parseReadBy(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            List<String> parsed = objectMapper.readValue(json, STRING_LIST_TYPE);
            return parsed != null ? parsed : List.of();
        } catch (Exception e) {
            return List.of();
        }
    }

    private String serializeReadBy(List<String> readBy) {
        try {
            return objectMapper.writeValueAsString(readBy);
        } catch (Exception e) {
            return "[]";
        }
    }
}
