package com.baloncam.features.reserva.controller;

import com.baloncam.features.reserva.dto.*;
import com.baloncam.features.reserva.entity.EstadoReserva;
import com.baloncam.features.reserva.service.ReservaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reservas")
public class ReservaController {

    private final ReservaService reservaService;

    @Value("${baloncam.admin.pin-acceso:2026}")
    private String adminPin;

    public ReservaController(ReservaService reservaService) {
        this.reservaService = reservaService;
    }

    @PostMapping("/bloquear")
    public ResponseEntity<BloqueoResponseDTO> bloquear(@Valid @RequestBody BloquearSlotRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reservaService.bloquearSlot(req));
    }

    @PostMapping("/confirmar")
    public ResponseEntity<ReservaDTO> confirmar(@Valid @RequestBody ConfirmarReservaRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reservaService.confirmarReserva(req));
    }

    @GetMapping("/{token}")
    public ResponseEntity<ReservaDTO> obtener(@PathVariable String token) {
        return ResponseEntity.ok(reservaService.obtenerPorToken(token));
    }

    @DeleteMapping("/{token}")
    public ResponseEntity<Void> cancelar(@PathVariable String token) {
        reservaService.cancelarReserva(token);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/admin")
    public ResponseEntity<List<ReservaDTO>> listarAdmin(
            @RequestHeader(value = "X-Admin-Pin", required = false) String pin,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        validarPin(pin);
        return ResponseEntity.ok(reservaService.listarReservasAdmin(fecha));
    }

    @PatchMapping("/admin/{id}/estado")
    public ResponseEntity<ReservaDTO> cambiarEstadoAdmin(
            @PathVariable Long id,
            @RequestHeader(value = "X-Admin-Pin", required = false) String pin,
            @RequestBody Map<String, String> body) {
        validarPin(pin);
        String estadoStr = body.get("estado");
        if (estadoStr == null || estadoStr.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El estado es obligatorio.");
        }
        try {
            EstadoReserva nuevoEstado = EstadoReserva.valueOf(estadoStr.toUpperCase());
            return ResponseEntity.ok(reservaService.cambiarEstadoAdmin(id, nuevoEstado));
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Estado de reserva inválido.");
        }
    }

    private void validarPin(String pin) {
        if (pin == null || !pin.equals(adminPin)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "PIN de administrador inválido.");
        }
    }
}