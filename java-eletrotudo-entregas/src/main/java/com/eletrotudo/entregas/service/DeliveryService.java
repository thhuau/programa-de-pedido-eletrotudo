package com.eletrotudo.entregas.service;

import com.eletrotudo.entregas.dto.*;
import com.eletrotudo.entregas.exception.ConflictException;
import com.eletrotudo.entregas.exception.ResourceNotFoundException;
import com.eletrotudo.entregas.model.Delivery;
import com.eletrotudo.entregas.model.DeliveryEvent;
import com.eletrotudo.entregas.repository.DeliveryEventRepository;
import com.eletrotudo.entregas.repository.DeliveryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

@Service
public class DeliveryService {

    private static final Map<String, CoordsDto> NEIGHBORHOOD_COORDS = Map.ofEntries(
            Map.entry("torre", new CoordsDto(42, 38)),
            Map.entry("centro", new CoordsDto(24, 34)),
            Map.entry("expedicionários", new CoordsDto(48, 45)),
            Map.entry("tambauzinho", new CoordsDto(54, 36)),
            Map.entry("manaíra", new CoordsDto(74, 24)),
            Map.entry("tambaú", new CoordsDto(78, 37)),
            Map.entry("bessa", new CoordsDto(72, 12)),
            Map.entry("cabo branco", new CoordsDto(82, 50)),
            Map.entry("bancários", new CoordsDto(58, 66)),
            Map.entry("mangabeira", new CoordsDto(52, 83)),
            Map.entry("geisel", new CoordsDto(35, 78)),
            Map.entry("jaguaribe", new CoordsDto(31, 46)),
            Map.entry("altiplano", new CoordsDto(74, 56)),
            Map.entry("cristo", new CoordsDto(33, 64))
    );

    private final DeliveryRepository deliveryRepository;
    private final DeliveryEventRepository deliveryEventRepository;
    private final NotificationService notificationService;

    public DeliveryService(
            DeliveryRepository deliveryRepository,
            DeliveryEventRepository deliveryEventRepository,
            NotificationService notificationService
    ) {
        this.deliveryRepository = deliveryRepository;
        this.deliveryEventRepository = deliveryEventRepository;
        this.notificationService = notificationService;
    }

    public CoordsDto getNeighborhoodCoords(String neighborhood) {
        String normalized = neighborhood == null ? "" : neighborhood.trim().toLowerCase(Locale.ROOT);
        CoordsDto matched = NEIGHBORHOOD_COORDS.get(normalized);
        if (matched != null) {
            return matched;
        }
        int hash = 0;
        if (neighborhood != null) {
            for (int i = 0; i < neighborhood.length(); i++) {
                hash += neighborhood.charAt(i);
            }
        }
        return new CoordsDto(22 + (hash % 55), 20 + ((hash * 3) % 58));
    }

    @Transactional(readOnly = true)
    public List<DeliveryDto> listAll() {
        List<Delivery> rows = deliveryRepository.findAllByOrderByCreatedAtDesc();
        List<DeliveryEvent> allEvents = deliveryEventRepository.findAll();

        Map<String, List<DeliveryEventDto>> eventsByDelivery = new HashMap<>();
        for (DeliveryEvent evt : allEvents) {
            eventsByDelivery
                    .computeIfAbsent(evt.getDeliveryId(), k -> new ArrayList<>())
                    .add(toEventDto(evt));
        }

        for (List<DeliveryEventDto> list : eventsByDelivery.values()) {
            list.sort(Comparator.comparing(DeliveryEventDto::timestamp));
        }

        return rows.stream()
                .map(d -> toDto(d, eventsByDelivery.getOrDefault(d.getId(), List.of())))
                .toList();
    }

    @Transactional
    public DeliveryDto createDelivery(CreateDeliveryRequest req) {
        String now = Instant.now().toString();
        String id = "del-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 3);
        String orderNumber = req.orderNumber().trim().replaceFirst("^#", "");
        String deliveryType = ("expressa".equals(req.deliveryType()) || "agendada".equals(req.deliveryType()))
                ? req.deliveryType()
                : "normal";
        String deliveryDate = (req.deliveryDate() != null && !req.deliveryDate().isBlank())
                ? req.deliveryDate().trim()
                : LocalDate.now().toString();
        String sellerId = (req.sellerId() != null && !req.sellerId().isBlank())
                ? req.sellerId().trim()
                : "usr-vendedor-1";
        String sellerName = (req.sellerName() != null && !req.sellerName().isBlank())
                ? req.sellerName().trim()
                : "Guilherme Pereira";
        String branch = (req.branch() != null && !req.branch().isBlank())
                ? req.branch().trim()
                : "Matriz";

        String rawNotes = req.notes() != null ? req.notes().trim() : "";
        String notes = rawNotes.length() > 200 ? rawNotes.substring(0, 200) : rawNotes;

        CoordsDto coords = getNeighborhoodCoords(req.neighborhood());

        Delivery delivery = new Delivery();
        delivery.setId(id);
        delivery.setOrderNumber(orderNumber);
        delivery.setDeliveryDate(deliveryDate);
        delivery.setCustomerName(req.customerName().trim());
        delivery.setCustomerPhone(req.customerPhone().trim());
        delivery.setAddress(req.address().trim());
        delivery.setNumber(req.number().trim());
        delivery.setNeighborhood(req.neighborhood().trim());
        delivery.setReferencePoint(req.referencePoint() != null ? req.referencePoint().trim() : "");
        delivery.setNotes(notes);
        delivery.setSellerId(sellerId);
        delivery.setSellerName(sellerName);
        delivery.setBranch(branch);
        delivery.setDeliveryType(deliveryType);
        delivery.setStatus("pendente");
        delivery.setCoordX(coords.x());
        delivery.setCoordY(coords.y());
        delivery.setCreatedAt(now);
        delivery.setUpdatedAt(now);

        Delivery saved = deliveryRepository.saveAndFlush(delivery);

        DeliveryEvent event = new DeliveryEvent();
        event.setId("evt-" + System.currentTimeMillis());
        event.setDeliveryId(id);
        event.setTimestamp(now);
        event.setActorName(sellerName);
        event.setActorRole("vendedor");
        event.setMessage("Pedido cadastrado e enviado para a rota de entregas.");
        event.setStatus("pendente");
        DeliveryEvent savedEvent = deliveryEventRepository.save(event);

        notificationService.createNotification(
                "Nova entrega #" + orderNumber,
                sellerName + " enviou pedido para " + saved.getCustomerName() + " (" + saved.getNeighborhood() + ").",
                id,
                orderNumber,
                "new_order"
        );

        return toDto(saved, List.of(toEventDto(savedEvent)));
    }

    @Transactional
    public DeliveryDto updateDelivery(String id, UpdateDeliveryRequest patch) {
        Delivery current = deliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Entrega não encontrada."));

        if (patch.expectedVersion() != null && !patch.expectedVersion().equals(current.getVersion())) {
            throw new ConflictException(
                    "Este pedido acabou de ser atualizado por outro operador. Os dados foram sincronizados."
            );
        }

        if ("claim".equals(patch.handlingAction())
                && current.getHandlingByUserId() != null
                && !current.getHandlingByUserId().equals(patch.actorId())) {
            throw new ConflictException(
                    "Pedido já está em atendimento por " + current.getHandlingByUserName() + "."
            );
        }

        String actorName = (patch.actorName() != null && !patch.actorName().isBlank())
                ? patch.actorName().trim()
                : "Equipe EletroTudo";
        String actorRole = (patch.actorRole() != null && !patch.actorRole().isBlank())
                ? patch.actorRole().trim()
                : "administrador";

        String now = Instant.now().toString();
        String eventMessage = "";

        if ("claim".equals(patch.handlingAction())) {
            current.setHandlingByUserId(patch.actorId());
            current.setHandlingByUserName(actorName);
            eventMessage = "Atendimento assumido por " + actorName + ".";
        } else if ("release".equals(patch.handlingAction())) {
            current.setHandlingByUserId(null);
            current.setHandlingByUserName(null);
            eventMessage = "Atendimento liberado para a fila por " + actorName + ".";
        }

        if (patch.driverId() != null) {
            current.setDriverId(patch.driverId().isBlank() ? null : patch.driverId().trim());
            current.setDriverName(
                    patch.driverName() != null && !patch.driverName().isBlank()
                            ? patch.driverName().trim()
                            : null
            );
            if (current.getDriverName() != null) {
                eventMessage = "Entregador " + current.getDriverName() + " atribuído por " + actorName + ".";
            }
        }

        if (patch.status() != null && !patch.status().isBlank() && !patch.status().equals(current.getStatus())) {
            String nextStatus = patch.status().trim();
            current.setStatus(nextStatus);

            if ("em_rota".equals(nextStatus)) {
                current.setHandlingByUserId(null);
                current.setHandlingByUserName(null);
                String who = current.getDriverName() != null ? current.getDriverName() : actorName;
                eventMessage = who + " iniciou a rota de entrega.";
                notificationService.createNotification(
                        "Entrega #" + current.getOrderNumber() + " em rota",
                        who + " saiu para entregar para " + current.getCustomerName() + " (" + current.getNeighborhood() + ").",
                        current.getId(),
                        current.getOrderNumber(),
                        "status_change"
                );
            } else if ("concluida".equals(nextStatus)) {
                current.setHandlingByUserId(null);
                current.setHandlingByUserName(null);
                String receiver = (patch.receiverName() != null && !patch.receiverName().isBlank())
                        ? patch.receiverName().trim()
                        : current.getCustomerName();
                current.setReceiverName(receiver);
                current.setCompletionNotes(patch.completionNotes() != null ? patch.completionNotes().trim() : "");
                eventMessage = "Entrega concluída para " + receiver + ".";
                notificationService.createNotification(
                        "Entrega #" + current.getOrderNumber() + " concluída",
                        "Pedido entregue com sucesso para " + current.getCustomerName() + " (" + current.getNeighborhood() + ").",
                        current.getId(),
                        current.getOrderNumber(),
                        "status_change"
                );
            } else if ("cancelada".equals(nextStatus)) {
                current.setHandlingByUserId(null);
                current.setHandlingByUserName(null);
                eventMessage = "Pedido cancelado por " + actorName + ".";
                notificationService.createNotification(
                        "Entrega #" + current.getOrderNumber() + " cancelada",
                        "Pedido para " + current.getCustomerName() + " foi marcado como cancelado.",
                        current.getId(),
                        current.getOrderNumber(),
                        "status_change"
                );
            } else if ("pendente".equals(nextStatus)) {
                eventMessage = "Pedido retornado para pendente por " + actorName + ".";
            }
        } else if (patch.driverId() != null && current.getDriverName() != null) {
            notificationService.createNotification(
                    "Motorista definido (#" + current.getOrderNumber() + ")",
                    current.getDriverName() + " foi designado por " + actorName + " para " + current.getCustomerName() + " (" + current.getNeighborhood() + ").",
                    current.getId(),
                    current.getOrderNumber(),
                    "assigned"
            );
        }

        current.setUpdatedAt(now);
        Delivery updated = deliveryRepository.saveAndFlush(current);

        if (!eventMessage.isEmpty()) {
            DeliveryEvent evt = new DeliveryEvent();
            evt.setId("evt-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 3));
            evt.setDeliveryId(id);
            evt.setTimestamp(now);
            evt.setActorName(actorName);
            evt.setActorRole(actorRole);
            evt.setMessage(eventMessage);
            evt.setStatus(updated.getStatus());
            deliveryEventRepository.save(evt);
        }

        List<DeliveryEventDto> history = deliveryEventRepository
                .findByDeliveryIdOrderByTimestampAsc(id)
                .stream()
                .map(this::toEventDto)
                .toList();

        return toDto(updated, history);
    }

    private DeliveryEventDto toEventDto(DeliveryEvent evt) {
        return new DeliveryEventDto(
                evt.getId(),
                evt.getTimestamp(),
                evt.getActorName(),
                evt.getActorRole(),
                evt.getMessage(),
                evt.getStatus()
        );
    }

    private DeliveryDto toDto(Delivery d, List<DeliveryEventDto> history) {
        return new DeliveryDto(
                d.getId(),
                d.getOrderNumber(),
                d.getDeliveryDate(),
                d.getCustomerName(),
                d.getCustomerPhone(),
                d.getAddress(),
                d.getNumber(),
                d.getNeighborhood(),
                d.getReferencePoint(),
                d.getNotes(),
                d.getSellerId(),
                d.getSellerName(),
                d.getBranch(),
                d.getDriverId(),
                d.getDriverName(),
                d.getHandlingByUserId(),
                d.getHandlingByUserName(),
                d.getVersion(),
                d.getDeliveryType(),
                d.getStatus(),
                d.getReceiverName(),
                d.getCompletionNotes(),
                d.getCreatedAt(),
                d.getUpdatedAt(),
                new CoordsDto(d.getCoordX(), d.getCoordY()),
                history
        );
    }
}
