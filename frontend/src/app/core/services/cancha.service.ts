import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cancha } from '../models/cancha.model';
import { DisponibilidadSlot } from '../models/reserva.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CanchaService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;
  private serverOrigin = environment.apiUrl.replace(/\/api\/?$/, '');

  resolverUrlImagen(url: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return `${this.serverOrigin}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  listarTodas(): Observable<Cancha[]> {
    return this.http.get<Cancha[]>(`${this.base}/canchas`);
  }

  listarTodasAdmin(pin: string): Observable<Cancha[]> {
    return this.http.get<Cancha[]>(`${this.base}/canchas/admin/todas`, {
      headers: this.getAdminHeaders(pin)
    });
  }

  listarPrincipales(): Observable<Cancha[]> {
    return this.http.get<Cancha[]>(`${this.base}/canchas/principales`);
  }

  obtenerDisponibilidad(canchaId: number, fecha: string): Observable<DisponibilidadSlot[]> {
    return this.http.get<DisponibilidadSlot[]>(`${this.base}/canchas/${canchaId}/disponibilidad`, {
      params: { fecha }
    });
  }

  obtenerDisponibilidadTodas(fecha: string): Observable<Record<number, DisponibilidadSlot[]>> {
    return this.http.get<Record<number, DisponibilidadSlot[]>>(`${this.base}/canchas/disponibilidad`, {
      params: { fecha }
    });
  }

  validarPinAdmin(pin: string): Observable<{ valido: boolean }> {
    return this.http.post<{ valido: boolean }>(`${this.base}/canchas/admin/validar-pin`, { pin });
  }

  actualizarFicha(id: number, datos: Partial<Cancha>, pin: string): Observable<Cancha> {
    return this.http.put<Cancha>(`${this.base}/canchas/${id}/ficha`, datos, {
      headers: this.getAdminHeaders(pin)
    });
  }

  subirFoto(id: number, archivo: File, pin: string): Observable<Cancha> {
    const formData = new FormData();
    formData.append('archivo', archivo);
    return this.http.post<Cancha>(`${this.base}/canchas/${id}/fotos`, formData, {
      headers: this.getAdminHeaders(pin)
    });
  }

  agregarFotoUrl(id: number, url: string, pin: string): Observable<Cancha> {
    return this.http.post<Cancha>(`${this.base}/canchas/${id}/fotos/url`, { url }, {
      headers: this.getAdminHeaders(pin)
    });
  }

  eliminarFoto(id: number, indice: number, pin: string): Observable<Cancha> {
    return this.http.delete<Cancha>(`${this.base}/canchas/${id}/fotos/${indice}`, {
      headers: this.getAdminHeaders(pin)
    });
  }

  private getAdminHeaders(pin: string): HttpHeaders {
    return new HttpHeaders({ 'X-Admin-Pin': pin });
  }
}