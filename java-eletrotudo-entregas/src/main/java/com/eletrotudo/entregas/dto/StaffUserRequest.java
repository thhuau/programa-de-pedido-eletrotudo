package com.eletrotudo.entregas.dto;

public record StaffUserRequest(
        String name,
        String role,
        String branch,
        String phone,
        String vehicle,
        String station,
        Boolean active
) {
}
