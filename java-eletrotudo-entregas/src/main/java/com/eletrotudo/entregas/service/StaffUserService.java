package com.eletrotudo.entregas.service;

import com.eletrotudo.entregas.dto.StaffUserDto;
import com.eletrotudo.entregas.dto.StaffUserRequest;
import com.eletrotudo.entregas.exception.ConflictException;
import com.eletrotudo.entregas.exception.ResourceNotFoundException;
import com.eletrotudo.entregas.model.StaffUser;
import com.eletrotudo.entregas.repository.StaffUserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Service
public class StaffUserService {

    private static final Set<String> VALID_ROLES = Set.of("vendedor", "operador", "entregador", "administrador");
    private static final Map<String, String> ROLE_LABELS = Map.of(
            "vendedor", "Vendedor",
            "operador", "Operador",
            "entregador", "Entregador",
            "administrador", "Administrador"
    );

    private final StaffUserRepository staffUserRepository;
    private final NotificationService notificationService;

    public StaffUserService(StaffUserRepository staffUserRepository, NotificationService notificationService) {
        this.staffUserRepository = staffUserRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<StaffUserDto> listAll() {
        return staffUserRepository.findAll()
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public Optional<StaffUserDto> findActiveById(String userId) {
        return staffUserRepository.findByIdAndActiveTrue(userId).map(this::toDto);
    }

    @Transactional
    public StaffUserDto createUser(StaffUserRequest req) {
        if (req.name() == null || req.name().isBlank()
                || req.role() == null || !VALID_ROLES.contains(req.role())
                || req.branch() == null || req.branch().isBlank()) {
            throw new IllegalArgumentException("Nome, perfil válido e filial são obrigatórios.");
        }

        String role = req.role().trim();
        StaffUser user = new StaffUser();
        user.setId("usr-" + System.currentTimeMillis());
        user.setName(req.name().trim());
        user.setRole(role);
        user.setBranch(req.branch().trim());
        user.setPhone(req.phone() != null && !req.phone().isBlank() ? req.phone().trim() : "(83) 99000-0000");

        if ("entregador".equals(role)) {
            user.setVehicle(req.vehicle() != null && !req.vehicle().isBlank()
                    ? req.vehicle().trim()
                    : "Veículo da Frota");
            user.setStation(null);
        } else {
            user.setVehicle(null);
            user.setStation(req.station() != null && !req.station().isBlank() ? req.station().trim() : null);
        }

        user.setActive(true);
        user.setCreatedAt(LocalDateTime.now());

        StaffUser saved = staffUserRepository.save(user);

        notificationService.createNotification(
                "Novo usuário cadastrado",
                saved.getName() + " adicionado como " + ROLE_LABELS.getOrDefault(role, role) + " (" + saved.getBranch() + ").",
                null,
                null,
                "system"
        );

        return toDto(saved);
    }

    @Transactional
    public StaffUserDto updateUser(String id, StaffUserRequest req) {
        StaffUser prev = staffUserRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));

        String nextRole = prev.getRole();
        if (req.role() != null && !req.role().isBlank()) {
            if (!VALID_ROLES.contains(req.role().trim())) {
                throw new IllegalArgumentException("Perfil inválido.");
            }
            nextRole = req.role().trim();
        }

        boolean isToggleOnly = req.name() == null
                && req.role() == null
                && req.branch() == null
                && req.phone() == null
                && req.vehicle() == null
                && req.station() == null
                && req.active() == null;

        if (req.name() != null && !req.name().isBlank()) {
            prev.setName(req.name().trim());
        }
        prev.setRole(nextRole);
        if (req.branch() != null && !req.branch().isBlank()) {
            prev.setBranch(req.branch().trim());
        }
        if (req.phone() != null && !req.phone().isBlank()) {
            prev.setPhone(req.phone().trim());
        }

        if ("entregador".equals(nextRole)) {
            String vehicle = req.vehicle() != null
                    ? (req.vehicle().isBlank() ? "Veículo da Frota" : req.vehicle().trim())
                    : (prev.getVehicle() != null ? prev.getVehicle() : "Veículo da Frota");
            prev.setVehicle(vehicle);
            prev.setStation(null);
        } else {
            String station = req.station() != null
                    ? (req.station().isBlank() ? null : req.station().trim())
                    : prev.getStation();
            prev.setStation(station);
            prev.setVehicle(null);
        }

        if (req.active() != null) {
            prev.setActive(req.active());
        } else if (isToggleOnly) {
            prev.setActive(!Boolean.TRUE.equals(prev.getActive()));
        }

        return toDto(staffUserRepository.save(prev));
    }

    @Transactional
    public void deleteUser(String id) {
        StaffUser existing = staffUserRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));

        try {
            staffUserRepository.delete(existing);
            staffUserRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException(
                    "Não é possível remover este colaborador porque existem entregas vinculadas a ele. Desative o acesso em vez de excluir."
            );
        }

        notificationService.createNotification(
                "Usuário removido",
                existing.getName() + " foi removido da equipe.",
                null,
                null,
                "system"
        );
    }

    private StaffUserDto toDto(StaffUser u) {
        return new StaffUserDto(
                u.getId(),
                u.getName(),
                u.getRole(),
                u.getBranch(),
                u.getPhone(),
                u.getVehicle(),
                u.getStation(),
                Boolean.TRUE.equals(u.getActive())
        );
    }
}
