package com.eletrotudo.entregas.repository;

import com.eletrotudo.entregas.model.DeliveryEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DeliveryEventRepository extends JpaRepository<DeliveryEvent, String> {
    List<DeliveryEvent> findByDeliveryIdOrderByTimestampAsc(String deliveryId);
}
