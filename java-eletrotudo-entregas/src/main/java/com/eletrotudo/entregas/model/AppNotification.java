package com.eletrotudo.entregas.model;

import jakarta.persistence.*;

@Entity
@Table(name = "notifications")
public class AppNotification {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(name = "delivery_id", length = 64)
    private String deliveryId;

    @Column(name = "order_number", length = 32)
    private String orderNumber;

    @Column(nullable = false, length = 32)
    private String type;

    @Column(name = "created_at", nullable = false, length = 40)
    private String createdAt;

    @Column(name = "read_by_json", nullable = false, columnDefinition = "TEXT")
    private String readByJson = "[]";

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getDeliveryId() { return deliveryId; }
    public void setDeliveryId(String deliveryId) { this.deliveryId = deliveryId; }

    public String getOrderNumber() { return orderNumber; }
    public void setOrderNumber(String orderNumber) { this.orderNumber = orderNumber; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getReadByJson() { return readByJson; }
    public void setReadByJson(String readByJson) { this.readByJson = readByJson; }
}
