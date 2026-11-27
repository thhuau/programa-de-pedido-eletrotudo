package com.eletrotudo.entregas.controller;

import com.eletrotudo.entregas.dto.MarkNotificationsReadRequest;
import com.eletrotudo.entregas.dto.StoreStateDto;
import com.eletrotudo.entregas.service.NotificationService;
import com.eletrotudo.entregas.service.StoreStateService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final StoreStateService storeStateService;

    public NotificationController(NotificationService notificationService, StoreStateService storeStateService) {
        this.notificationService = notificationService;
        this.storeStateService = storeStateService;
    }

    @PostMapping("/read")
    public ResponseEntity<Map<String, Object>> markRead(@Valid @RequestBody MarkNotificationsReadRequest request) {
        notificationService.markRead(request.userId(), request.notificationId());
        StoreStateDto state = storeStateService.broadcastAndReturnState();
        return ResponseEntity.ok(Map.of("state", state));
    }
}
