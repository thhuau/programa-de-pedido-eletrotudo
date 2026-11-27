package com.eletrotudo.entregas.controller;

import com.eletrotudo.entregas.dto.StaffUserDto;
import com.eletrotudo.entregas.dto.StaffUserRequest;
import com.eletrotudo.entregas.dto.StoreStateDto;
import com.eletrotudo.entregas.service.StaffUserService;
import com.eletrotudo.entregas.service.StoreStateService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class StaffUserController {

    private final StaffUserService staffUserService;
    private final StoreStateService storeStateService;

    public StaffUserController(StaffUserService staffUserService, StoreStateService storeStateService) {
        this.staffUserService = staffUserService;
        this.storeStateService = storeStateService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createUser(@RequestBody StaffUserRequest request) {
        StaffUserDto user = staffUserService.createUser(request);
        StoreStateDto state = storeStateService.broadcastAndReturnState();
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "user", user,
                "state", state
        ));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateUser(
            @PathVariable String id,
            @RequestBody StaffUserRequest request
    ) {
        StaffUserDto user = staffUserService.updateUser(id, request);
        StoreStateDto state = storeStateService.broadcastAndReturnState();
        return ResponseEntity.ok(Map.of(
                "user", user,
                "state", state
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteUser(@PathVariable String id) {
        staffUserService.deleteUser(id);
        StoreStateDto state = storeStateService.broadcastAndReturnState();
        return ResponseEntity.ok(Map.of("state", state));
    }
}
