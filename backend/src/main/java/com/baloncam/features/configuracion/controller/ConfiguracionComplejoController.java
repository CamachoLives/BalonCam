package com.baloncam.features.configuracion.controller;

import com.baloncam.features.configuracion.entity.ConfiguracionComplejo;
import com.baloncam.features.configuracion.service.ConfiguracionComplejoService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/configuracion")
public class ConfiguracionComplejoController {

    private final ConfiguracionComplejoService service;

    @Value("${baloncam.admin.pin-acceso:2026}")
    private String adminPin;

    public ConfiguracionComplejoController(ConfiguracionComplejoService service) {
        this.service = service;
    }

    @GetMapping("/publica")
    public ResponseEntity<ConfiguracionComplejo> obtenerPublica() {
        return ResponseEntity.ok(service.obtenerConfiguracion());
    }

    @PutMapping("/admin")
    public ResponseEntity<ConfiguracionComplejo> actualizarAdmin(
            @RequestHeader(value = "X-Admin-Pin", required = false) String pin,
            @RequestBody ConfiguracionComplejo datos) {
        if (pin == null || !pin.equals(adminPin)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "PIN de administrador inválido.");
        }
        return ResponseEntity.ok(service.actualizarConfiguracion(datos));
    }
}