package com.eletrotudo.entregas.repository;

import com.eletrotudo.entregas.model.Delivery;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DeliveryRepository extends JpaRepository<Delivery, String> {
    List<Delivery> findAllByOrderByCreatedAtDesc();
}
