import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConfiguracionComplejo } from '../models/configuracion.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ConfiguracionService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  obtenerPublica(): Observable<ConfiguracionComplejo> {
    return this.http.get<ConfiguracionComplejo>(`${this.base}/configuracion/publica`);
  }

  actualizarAdmin(datos: Partial<ConfiguracionComplejo>, pin: string): Observable<ConfiguracionComplejo> {
    const headers = new HttpHeaders({ 'X-Admin-Pin': pin });
    return this.http.put<ConfiguracionComplejo>(`${this.base}/configuracion/admin`, datos, { headers });
  }

  generarEnlaceWhatsApp(telefonoDestino: string, mensaje: string): string {
    const soloDigitos = (telefonoDestino || '').replace(/\D/g, '');
    const numeroInternacional = soloDigitos.length === 10 ? `57${soloDigitos}` : soloDigitos;
    return `https://wa.me/${numeroInternacional}?text=${encodeURIComponent(mensaje)}`;
  }
}