package com.eletrotudo.entregas.controller;

import com.eletrotudo.entregas.dto.CreateDeliveryRequest;
import com.eletrotudo.entregas.dto.DeliveryDto;
import com.eletrotudo.entregas.dto.StoreStateDto;
import com.eletrotudo.entregas.dto.UpdateDeliveryRequest;
import com.eletrotudo.entregas.service.DeliveryService;
import com.eletrotudo.entregas.service.StoreStateService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/deliveries")
public class DeliveryController {

    private final DeliveryService deliveryService;
    private final StoreStateService storeStateService;

    public DeliveryController(DeliveryService deliveryService, StoreStateService storeStateService) {
        this.deliveryService = deliveryService;
        this.storeStateService = storeStateService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createDelivery(@Valid @RequestBody CreateDeliveryRequest request) {
        DeliveryDto delivery = deliveryService.createDelivery(request);
        StoreStateDto state = storeStateService.broadcastAndReturnState();
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "delivery", delivery,
                "state", state
        ));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateDelivery(
            @PathVariable String id,
            @RequestBody UpdateDeliveryRequest request
    ) {
        DeliveryDto delivery = deliveryService.updateDelivery(id, request);
        StoreStateDto state = storeStateService.broadcastAndReturnState();
        return ResponseEntity.ok(Map.of(
                "delivery", delivery,
                "state", state
        ));
    }
}
