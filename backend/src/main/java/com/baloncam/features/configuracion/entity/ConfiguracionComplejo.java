package com.baloncam.features.configuracion.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "configuracion_complejo")
public class ConfiguracionComplejo {

    @Id
    private Long id = 1L;

    @Column(name = "nombre_complejo", nullable = false, length = 120)
    private String nombreComplejo = "Complejo Deportivo BalonCam";

    @Column(name = "whatsapp_admin", length = 30)
    private String whatsappAdmin = "573000000000";

    @Column(name = "titular_cuenta", length = 120)
    private String titularCuenta = "Administración BalonCam";

    @Column(name = "llave_bre_b", length = 100)
    private String llaveBreB = "@baloncam";

    @Column(name = "numero_nequi", length = 30)
    private String numeroNequi = "3000000000";

    @Column(name = "numero_daviplata", length = 30)
    private String numeroDaviplata = "3000000000";

    @Column(name = "cuenta_bancaria", length = 150)
    private String cuentaBancaria = "";

    @Column(name = "porcentaje_anticipo", nullable = false)
    private Integer porcentajeAnticipo = 100;

    @Column(name = "instrucciones_pago", length = 500)
    private String instruccionesPago = "Realiza la transferencia por el valor indicado y envía el comprobante al WhatsApp oficial para validar tu ingreso.";

    @Column(name = "direccion_complejo", length = 250)
    private String direccionComplejo = "Av. Principal # 10-20, Zona Deportiva";

    @Column(name = "url_google_maps", length = 500)
    private String urlGoogleMaps = "https://maps.google.com";

    @Column(name = "url_waze", length = 500)
    private String urlWaze = "https://waze.com/ul";

    public ConfiguracionComplejo() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombreComplejo() { return nombreComplejo; }
    public void setNombreComplejo(String nombreComplejo) { this.nombreComplejo = nombreComplejo; }

    public String getWhatsappAdmin() { return whatsappAdmin; }
    public void setWhatsappAdmin(String whatsappAdmin) { this.whatsappAdmin = whatsappAdmin; }

    public String getTitularCuenta() { return titularCuenta; }
    public void setTitularCuenta(String titularCuenta) { this.titularCuenta = titularCuenta; }

    public String getLlaveBreB() { return llaveBreB; }
    public void setLlaveBreB(String llaveBreB) { this.llaveBreB = llaveBreB; }

    public String getNumeroNequi() { return numeroNequi; }
    public void setNumeroNequi(String numeroNequi) { this.numeroNequi = numeroNequi; }

    public String getNumeroDaviplata() { return numeroDaviplata; }
    public void setNumeroDaviplata(String numeroDaviplata) { this.numeroDaviplata = numeroDaviplata; }

    public String getCuentaBancaria() { return cuentaBancaria; }
    public void setCuentaBancaria(String cuentaBancaria) { this.cuentaBancaria = cuentaBancaria; }

    public Integer getPorcentajeAnticipo() { return porcentajeAnticipo; }
    public void setPorcentajeAnticipo(Integer porcentajeAnticipo) { this.porcentajeAnticipo = porcentajeAnticipo; }

    public String getInstruccionesPago() { return instruccionesPago; }
    public void setInstruccionesPago(String instruccionesPago) { this.instruccionesPago = instruccionesPago; }

    public String getDireccionComplejo() { return direccionComplejo; }
    public void setDireccionComplejo(String direccionComplejo) { this.direccionComplejo = direccionComplejo; }

    public String getUrlGoogleMaps() { return urlGoogleMaps; }
    public void setUrlGoogleMaps(String urlGoogleMaps) { this.urlGoogleMaps = urlGoogleMaps; }

    public String getUrlWaze() { return urlWaze; }
    public void setUrlWaze(String urlWaze) { this.urlWaze = urlWaze; }
}