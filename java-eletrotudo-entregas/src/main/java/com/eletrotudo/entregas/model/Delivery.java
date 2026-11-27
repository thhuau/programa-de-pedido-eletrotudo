package com.eletrotudo.entregas.model;

import jakarta.persistence.*;

@Entity
@Table(name = "deliveries")
public class Delivery {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "order_number", nullable = false, length = 32)
    private String orderNumber;

    @Column(name = "delivery_date", nullable = false, length = 20)
    private String deliveryDate;

    @Column(name = "customer_name", nullable = false, length = 160)
    private String customerName;

    @Column(name = "customer_phone", nullable = false, length = 32)
    private String customerPhone;

    @Column(nullable = false, length = 200)
    private String address;

    @Column(nullable = false, length = 32)
    private String number;

    @Column(nullable = false, length = 120)
    private String neighborhood;

    @Column(name = "reference_point", nullable = false, length = 200)
    private String referencePoint = "";

    @Column(nullable = false, length = 250)
    private String notes = "";

    @Column(name = "seller_id", nullable = false, length = 64)
    private String sellerId;

    @Column(name = "seller_name", nullable = false, length = 160)
    private String sellerName;

    @Column(nullable = false, length = 100)
    private String branch;

    @Column(name = "driver_id", length = 64)
    private String driverId;

    @Column(name = "driver_name", length = 160)
    private String driverName;

    @Column(name = "handling_by_user_id", length = 64)
    private String handlingByUserId;

    @Column(name = "handling_by_user_name", length = 160)
    private String handlingByUserName;

    @Version
    @Column(nullable = false)
    private Integer version = 1;

    @Column(name = "delivery_type", nullable = false, length = 32)
    private String deliveryType = "normal";

    @Column(nullable = false, length = 32)
    private String status = "pendente";

    @Column(name = "receiver_name", length = 160)
    private String receiverName;

    @Column(name = "completion_notes", length = 250)
    private String completionNotes;

    @Column(name = "coord_x", nullable = false)
    private Integer coordX = 50;

    @Column(name = "coord_y", nullable = false)
    private Integer coordY = 50;

    @Column(name = "created_at", nullable = false, length = 40)
    private String createdAt;

    @Column(name = "updated_at", nullable = false, length = 40)
    private String updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getOrderNumber() { return orderNumber; }
    public void setOrderNumber(String orderNumber) { this.orderNumber = orderNumber; }

    public String getDeliveryDate() { return deliveryDate; }
    public void setDeliveryDate(String deliveryDate) { this.deliveryDate = deliveryDate; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getNumber() { return number; }
    public void setNumber(String number) { this.number = number; }

    public String getNeighborhood() { return neighborhood; }
    public void setNeighborhood(String neighborhood) { this.neighborhood = neighborhood; }

    public String getReferencePoint() { return referencePoint; }
    public void setReferencePoint(String referencePoint) { this.referencePoint = referencePoint; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getSellerId() { return sellerId; }
    public void setSellerId(String sellerId) { this.sellerId = sellerId; }

    public String getSellerName() { return sellerName; }
    public void setSellerName(String sellerName) { this.sellerName = sellerName; }

    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }

    public String getDriverId() { return driverId; }
    public void setDriverId(String driverId) { this.driverId = driverId; }

    public String getDriverName() { return driverName; }
    public void setDriverName(String driverName) { this.driverName = driverName; }

    public String getHandlingByUserId() { return handlingByUserId; }
    public void setHandlingByUserId(String handlingByUserId) { this.handlingByUserId = handlingByUserId; }

    public String getHandlingByUserName() { return handlingByUserName; }
    public void setHandlingByUserName(String handlingByUserName) { this.handlingByUserName = handlingByUserName; }

    public Integer getVersion() { return version; }
    public void setVersion(Integer version) { this.version = version; }

    public String getDeliveryType() { return deliveryType; }
    public void setDeliveryType(String deliveryType) { this.deliveryType = deliveryType; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getReceiverName() { return receiverName; }
    public void setReceiverName(String receiverName) { this.receiverName = receiverName; }

    public String getCompletionNotes() { return completionNotes; }
    public void setCompletionNotes(String completionNotes) { this.completionNotes = completionNotes; }

    public Integer getCoordX() { return coordX; }
    public void setCoordX(Integer coordX) { this.coordX = coordX; }

    public Integer getCoordY() { return coordY; }
    public void setCoordY(Integer coordY) { this.coordY = coordY; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
