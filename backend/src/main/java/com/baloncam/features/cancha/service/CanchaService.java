package com.baloncam.features.cancha.service;

import com.baloncam.features.cancha.entity.Cancha;
import com.baloncam.features.cancha.entity.EstadoCancha;
import com.baloncam.features.cancha.repository.CanchaRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class CanchaService {

    private final CanchaRepository canchaRepository;

    @Value("${baloncam.storage.upload-dir:uploads/canchas}")
    private String uploadDir;

    private static final Set<String> EXTENSIONES_PERMITIDAS = Set.of("jpg", "jpeg", "png", "webp");

    public CanchaService(CanchaRepository canchaRepository) {
        this.canchaRepository = canchaRepository;
    }

    public List<Cancha> listarTodas() {
        return canchaRepository.findByEstadoOrderByOrdenVisualAsc(EstadoCancha.ACTIVA);
    }

    public List<Cancha> listarTodasAdmin() {
        return canchaRepository.findAll();
    }

    public List<Cancha> listarPrincipales() {
        return canchaRepository.findCanchasPrincipales();
    }

    public List<Cancha> listarSubcanchas(Long padreId) {
        return canchaRepository.findSubcanchasByPadreId(padreId);
    }

    public Cancha obtenerPorId(Long id) {
        return canchaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cancha no encontrada: " + id));
    }

    @Transactional
    public Cancha actualizarFichaTecnica(Long id, Cancha datos) {
        Cancha cancha = obtenerPorId(id);
        if (datos.getNombre() != null && !datos.getNombre().isBlank()) {
            cancha.setNombre(datos.getNombre());
        }
        if (datos.getDescripcion() != null) {
            cancha.setDescripcion(datos.getDescripcion());
        }
        if (datos.getPrecioPorHora() != null && datos.getPrecioPorHora() > 0) {
            cancha.setPrecioPorHora(datos.getPrecioPorHora());
        }
        if (datos.getEstado() != null) {
            cancha.setEstado(datos.getEstado());
        }
        if (datos.getTipoSuperficie() != null) {
            cancha.setTipoSuperficie(datos.getTipoSuperficie());
        }
        if (datos.getDimensiones() != null) {
            cancha.setDimensiones(datos.getDimensiones());
        }
        if (datos.getIluminacion() != null) {
            cancha.setIluminacion(datos.getIluminacion());
        }
        if (datos.getAmenidades() != null) {
            cancha.getAmenidades().clear();
            cancha.getAmenidades().addAll(datos.getAmenidades());
        }
        return canchaRepository.save(cancha);
    }

    @Transactional
    public Cancha subirFoto(Long id, MultipartFile archivo) {
        if (archivo == null || archivo.isEmpty()) {
            throw new IllegalArgumentException("El archivo de imagen está vacío.");
        }

        String nombreOriginal = archivo.getOriginalFilename();
        String extension = obtenerExtension(nombreOriginal);
        if (!EXTENSIONES_PERMITIDAS.contains(extension)) {
            throw new IllegalArgumentException("Formato no permitido. Usa JPG, PNG o WEBP.");
        }

        Cancha cancha = obtenerPorId(id);

        try {
            Path directorio = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(directorio);

            String nombreArchivo = "cancha_" + id + "_" + UUID.randomUUID().toString().substring(0, 8) + "." + extension;
            Path destino = directorio.resolve(nombreArchivo);
            Files.copy(archivo.getInputStream(), destino, StandardCopyOption.REPLACE_EXISTING);

            String urlPublica = "/uploads/canchas/" + nombreArchivo;
            cancha.getFotos().add(urlPublica);
            return canchaRepository.save(cancha);
        } catch (IOException e) {
            throw new RuntimeException("Error al guardar la imagen en el servidor.", e);
        }
    }

    @Transactional
    public Cancha agregarFotoPorUrl(Long id, String url) {
        if (url == null || url.isBlank()) {
            throw new IllegalArgumentException("La URL de la imagen es obligatoria.");
        }
        Cancha cancha = obtenerPorId(id);
        cancha.getFotos().add(url.trim());
        return canchaRepository.save(cancha);
    }

    @Transactional
    public Cancha eliminarFoto(Long id, int indice) {
        Cancha cancha = obtenerPorId(id);
        List<String> fotos = cancha.getFotos();
        if (indice < 0 || indice >= fotos.size()) {
            throw new IllegalArgumentException("Índice de fotografía inválido.");
        }
        String urlEliminada = fotos.remove(indice);

        if (urlEliminada.startsWith("/uploads/canchas/")) {
            try {
                String nombreArchivo = urlEliminada.replace("/uploads/canchas/", "");
                Path rutaArchivo = Paths.get(uploadDir).toAbsolutePath().normalize().resolve(nombreArchivo);
                Files.deleteIfExists(rutaArchivo);
            } catch (IOException ignored) {}
        }

        return canchaRepository.save(cancha);
    }

    private String obtenerExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "";
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
    }
}