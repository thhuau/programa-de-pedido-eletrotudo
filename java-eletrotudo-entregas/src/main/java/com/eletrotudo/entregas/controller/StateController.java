package com.eletrotudo.entregas.controller;

import com.eletrotudo.entregas.dto.OnlineSessionDto;
import com.eletrotudo.entregas.dto.PresenceRequest;
import com.eletrotudo.entregas.dto.StoreStateDto;
import com.eletrotudo.entregas.service.RealtimeEventService;
import com.eletrotudo.entregas.service.StoreStateService;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class StateController {

    private final StoreStateService storeStateService;
    private final RealtimeEventService realtimeEventService;

    public StateController(StoreStateService storeStateService, RealtimeEventService realtimeEventService) {
        this.storeStateService = storeStateService;
        this.realtimeEventService = realtimeEventService;
    }

    @GetMapping("/health")
    public Map<String, Boolean> health() {
        return Map.of("ok", true);
    }

    @GetMapping("/state")
    public StoreStateDto getState() {
        return storeStateService.getFullState();
    }

    @GetMapping(value = "/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamEvents(
            @RequestParam(required = false) String sessionId,
            @RequestParam(required = false) String userId
    ) {
        String resolvedSessionId = (sessionId != null && !sessionId.isBlank())
                ? sessionId.trim()
                : "sess-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 4);

        SseEmitter emitter = realtimeEventService.registerSession(resolvedSessionId, userId);

        Runnable cleanup = () -> {
            realtimeEventService.removeSession(resolvedSessionId);
            storeStateService.broadcastAndReturnState();
        };

        emitter.onCompletion(cleanup);
        emitter.onTimeout(cleanup);
        emitter.onError(ex -> cleanup.run());

        storeStateService.broadcastAndReturnState();
        return emitter;
    }

    @PostMapping("/presence")
    public Map<String, List<OnlineSessionDto>> updatePresence(@RequestBody PresenceRequest request) {
        realtimeEventService.updatePresence(request.sessionId(), request.userId());
        storeStateService.broadcastAndReturnState();
        return Map.of("onlineSessions", realtimeEventService.getOnlineSessions());
    }
}
