package com.baloncam.features.cancha.controller;

import com.baloncam.features.cancha.entity.Cancha;
import com.baloncam.features.cancha.service.CanchaService;
import com.baloncam.features.reserva.dto.DisponibilidadDTO;
import com.baloncam.features.reserva.service.ReservaService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/canchas")
public class CanchaController {

    private final CanchaService canchaService;
    private final ReservaService reservaService;

    @Value("${baloncam.admin.pin-acceso:2026}")
    private String adminPin;

    public CanchaController(CanchaService canchaService, ReservaService reservaService) {
        this.canchaService = canchaService;
        this.reservaService = reservaService;
    }

    @GetMapping
    public ResponseEntity<List<Cancha>> listarTodas() {
        return ResponseEntity.ok(canchaService.listarTodas());
    }

    @GetMapping("/admin/todas")
    public ResponseEntity<List<Cancha>> listarTodasAdmin(
            @RequestHeader(value = "X-Admin-Pin", required = false) String pin) {
        validarPinAdmin(pin);
        return ResponseEntity.ok(canchaService.listarTodasAdmin());
    }

    @GetMapping("/principales")
    public ResponseEntity<List<Cancha>> listarPrincipales() {
        return ResponseEntity.ok(canchaService.listarPrincipales());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Cancha> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(canchaService.obtenerPorId(id));
    }

    @GetMapping("/{id}/disponibilidad")
    public ResponseEntity<List<DisponibilidadDTO>> disponibilidad(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        return ResponseEntity.ok(reservaService.obtenerDisponibilidad(id, fecha));
    }

    @GetMapping("/disponibilidad")
    public LinkedHashMap<Long, List<DisponibilidadDTO>> disponibilidadTodas(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        List<Cancha> canchas = canchaService.listarTodas();
        var resultado = new LinkedHashMap<Long, List<DisponibilidadDTO>>();
        for (Cancha c : canchas) {
            resultado.put(c.getId(), reservaService.obtenerDisponibilidad(c.getId(), fecha));
        }
        return resultado;
    }

    @PutMapping("/{id}/ficha")
    public ResponseEntity<Cancha> actualizarFicha(
            @PathVariable Long id,
            @RequestHeader(value = "X-Admin-Pin", required = false) String pin,
            @RequestBody Cancha datos) {
        validarPinAdmin(pin);
        return ResponseEntity.ok(canchaService.actualizarFichaTecnica(id, datos));
    }

    @PostMapping(value = "/{id}/fotos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Cancha> subirFoto(
            @PathVariable Long id,
            @RequestHeader(value = "X-Admin-Pin", required = false) String pin,
            @RequestParam("archivo") MultipartFile archivo) {
        validarPinAdmin(pin);
        return ResponseEntity.ok(canchaService.subirFoto(id, archivo));
    }

    @PostMapping("/{id}/fotos/url")
    public ResponseEntity<Cancha> agregarFotoUrl(
            @PathVariable Long id,
            @RequestHeader(value = "X-Admin-Pin", required = false) String pin,
            @RequestBody Map<String, String> body) {
        validarPinAdmin(pin);
        return ResponseEntity.ok(canchaService.agregarFotoPorUrl(id, body.get("url")));
    }

    @DeleteMapping("/{id}/fotos/{indice}")
    public ResponseEntity<Cancha> eliminarFoto(
            @PathVariable Long id,
            @PathVariable int indice,
            @RequestHeader(value = "X-Admin-Pin", required = false) String pin) {
        validarPinAdmin(pin);
        return ResponseEntity.ok(canchaService.eliminarFoto(id, indice));
    }

    @PostMapping("/admin/validar-pin")
    public Map<String, Boolean> validarPinEndpoint(@RequestBody Map<String, String> body) {
        validarPinAdmin(body.get("pin"));
        return Map.of("valido", true);
    }

    private void validarPinAdmin(String pin) {
        if (pin == null || !pin.equals(adminPin)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "PIN de administrador inválido.");
        }
    }
}