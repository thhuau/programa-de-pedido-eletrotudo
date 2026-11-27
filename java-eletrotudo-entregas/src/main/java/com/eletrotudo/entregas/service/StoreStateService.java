package com.eletrotudo.entregas.service;

import com.eletrotudo.entregas.dto.StoreStateDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreStateService {

    private final StaffUserService staffUserService;
    private final DeliveryService deliveryService;
    private final NotificationService notificationService;
    private final RealtimeEventService realtimeEventService;

    public StoreStateService(
            StaffUserService staffUserService,
            DeliveryService deliveryService,
            NotificationService notificationService,
            RealtimeEventService realtimeEventService
    ) {
        this.staffUserService = staffUserService;
        this.deliveryService = deliveryService;
        this.notificationService = notificationService;
        this.realtimeEventService = realtimeEventService;
    }

    @Transactional(readOnly = true)
    public StoreStateDto getFullState() {
        return new StoreStateDto(
                staffUserService.listAll(),
                deliveryService.listAll(),
                notificationService.listRecent(),
                realtimeEventService.getOnlineSessions()
        );
    }

    public StoreStateDto broadcastAndReturnState() {
        StoreStateDto state = getFullState();
        realtimeEventService.broadcastState(state);
        return state;
    }
}
