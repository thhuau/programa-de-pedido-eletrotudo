package com.eletrotudo.entregas.dto;

public record StaffUserDto(
        String id,
        String name,
        String role,
        String branch,
        String phone,
        String vehicle,
        String station,
        boolean active
) {
}
