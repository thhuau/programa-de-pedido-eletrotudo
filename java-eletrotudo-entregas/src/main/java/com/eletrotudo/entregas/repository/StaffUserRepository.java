package com.eletrotudo.entregas.repository;

import com.eletrotudo.entregas.model.StaffUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StaffUserRepository extends JpaRepository<StaffUser, String> {
    Optional<StaffUser> findByIdAndActiveTrue(String id);
    List<StaffUser> findByRoleAndActiveTrue(String role);
}
