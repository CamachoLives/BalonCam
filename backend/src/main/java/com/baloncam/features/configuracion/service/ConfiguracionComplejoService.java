package com.baloncam.features.configuracion.service;

import com.baloncam.features.configuracion.entity.ConfiguracionComplejo;
import com.baloncam.features.configuracion.repository.ConfiguracionComplejoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ConfiguracionComplejoService {

    private final ConfiguracionComplejoRepository repository;

    public ConfiguracionComplejoService(ConfiguracionComplejoRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public ConfiguracionComplejo obtenerConfiguracion() {
        return repository.findById(1L).orElseGet(() -> {
            ConfiguracionComplejo inicial = new ConfiguracionComplejo();
            inicial.setId(1L);
            return repository.save(inicial);
        });
    }

    @Transactional
    public ConfiguracionComplejo actualizarConfiguracion(ConfiguracionComplejo datos) {
        ConfiguracionComplejo actual = obtenerConfiguracion();

        if (datos.getNombreComplejo() != null && !datos.getNombreComplejo().isBlank()) {
            actual.setNombreComplejo(datos.getNombreComplejo().trim());
        }
        if (datos.getWhatsappAdmin() != null) {
            actual.setWhatsappAdmin(datos.getWhatsappAdmin().trim());
        }
        if (datos.getTitularCuenta() != null) {
            actual.setTitularCuenta(datos.getTitularCuenta().trim());
        }
        if (datos.getLlaveBreB() != null) {
            actual.setLlaveBreB(datos.getLlaveBreB().trim());
        }
        if (datos.getNumeroNequi() != null) {
            actual.setNumeroNequi(datos.getNumeroNequi().trim());
        }
        if (datos.getNumeroDaviplata() != null) {
            actual.setNumeroDaviplata(datos.getNumeroDaviplata().trim());
        }
        if (datos.getCuentaBancaria() != null) {
            actual.setCuentaBancaria(datos.getCuentaBancaria().trim());
        }
        if (datos.getPorcentajeAnticipo() != null && datos.getPorcentajeAnticipo() >= 10 && datos.getPorcentajeAnticipo() <= 100) {
            actual.setPorcentajeAnticipo(datos.getPorcentajeAnticipo());
        }
        if (datos.getInstruccionesPago() != null) {
            actual.setInstruccionesPago(datos.getInstruccionesPago().trim());
        }
        if (datos.getDireccionComplejo() != null) {
            actual.setDireccionComplejo(datos.getDireccionComplejo().trim());
        }
        if (datos.getUrlGoogleMaps() != null) {
            actual.setUrlGoogleMaps(datos.getUrlGoogleMaps().trim());
        }
        if (datos.getUrlWaze() != null) {
            actual.setUrlWaze(datos.getUrlWaze().trim());
        }

        return repository.save(actual);
    }
}