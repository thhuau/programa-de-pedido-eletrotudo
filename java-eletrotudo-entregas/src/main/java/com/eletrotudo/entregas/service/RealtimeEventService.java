package com.eletrotudo.entregas.service;

import com.eletrotudo.entregas.dto.OnlineSessionDto;
import com.eletrotudo.entregas.dto.StaffUserDto;
import com.eletrotudo.entregas.dto.StoreStateDto;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RealtimeEventService {

    private static final class SseSession {
        private final SseEmitter emitter;
        private final String sessionId;
        private volatile String userId;
        private final String connectedAt;

        private SseSession(SseEmitter emitter, String sessionId, String userId, String connectedAt) {
            this.emitter = emitter;
            this.sessionId = sessionId;
            this.userId = userId;
            this.connectedAt = connectedAt;
        }
    }

    private final Map<String, SseSession> sessions = new ConcurrentHashMap<>();
    private final StaffUserService staffUserService;

    public RealtimeEventService(StaffUserService staffUserService) {
        this.staffUserService = staffUserService;
    }

    public SseEmitter registerSession(String sessionId, String userId) {
        SseEmitter emitter = new SseEmitter(0L);
        SseSession session = new SseSession(
                emitter,
                sessionId,
                userId != null && !userId.isBlank() ? userId.trim() : null,
                Instant.now().toString()
        );
        sessions.put(sessionId, session);
        return emitter;
    }

    public void removeSession(String sessionId) {
        sessions.remove(sessionId);
    }

    public void updatePresence(String sessionId, String userId) {
        if (sessionId == null || sessionId.isBlank()) {
            return;
        }
        SseSession existing = sessions.get(sessionId);
        if (existing != null) {
            existing.userId = (userId != null && !userId.isBlank()) ? userId.trim() : null;
        }
    }

    public List<OnlineSessionDto> getOnlineSessions() {
        List<OnlineSessionDto> active = new ArrayList<>();
        for (SseSession session : sessions.values()) {
            if (session.userId == null) {
                continue;
            }
            Optional<StaffUserDto> userOpt = staffUserService.findActiveById(session.userId);
            userOpt.ifPresent(user -> active.add(new OnlineSessionDto(
                    session.sessionId,
                    user.id(),
                    user.name(),
                    user.role(),
                    user.branch(),
                    user.station(),
                    session.connectedAt
            )));
        }
        return active;
    }

    public void broadcastState(StoreStateDto state) {
        if (sessions.isEmpty()) {
            return;
        }
        Map<String, Object> payload = Map.of(
                "type", "state_update",
                "state", state
        );
        for (Map.Entry<String, SseSession> entry : sessions.entrySet()) {
            try {
                entry.getValue().emitter.send(
                        SseEmitter.event()
                                .name("state_update")
                                .data(payload)
                );
            } catch (IOException | IllegalStateException ex) {
                sessions.remove(entry.getKey());
            }
        }
    }

    @Scheduled(fixedRate = 25000)
    public void sendKeepAlive() {
        for (Map.Entry<String, SseSession> entry : sessions.entrySet()) {
            try {
                entry.getValue().emitter.send(SseEmitter.event().comment("keepalive"));
            } catch (IOException | IllegalStateException ex) {
                sessions.remove(entry.getKey());
            }
        }
    }
}
