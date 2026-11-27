package com.eletrotudo.entregas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateDeliveryRequest(
        @NotBlank(message = "Nº do pedido é obrigatório.")
        String orderNumber,
        String deliveryDate,
        @NotBlank(message = "Nome do cliente é obrigatório.")
        String customerName,
        @NotBlank(message = "Telefone do cliente é obrigatório.")
        String customerPhone,
        @NotBlank(message = "Endereço é obrigatório.")
        String address,
        @NotBlank(message = "Número é obrigatório.")
        String number,
        @NotBlank(message = "Bairro é obrigatório.")
        String neighborhood,
        String referencePoint,
        @Size(max = 200, message = "Observações devem ter no máximo 200 caracteres.")
        String notes,
        String sellerId,
        String sellerName,
        String branch,
        String deliveryType
) {
}
