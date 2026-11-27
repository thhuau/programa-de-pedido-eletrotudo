package com.eletrotudo.entregas.repository;

import com.eletrotudo.entregas.model.AppNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<AppNotification, String> {
    List<AppNotification> findTop60ByOrderByCreatedAtDesc();
}
