import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Cancha, EstadoCancha } from '../../../core/models/cancha.model';
import { ConfiguracionComplejo } from '../../../core/models/configuracion.model';
import { Reserva, EstadoReserva } from '../../../core/models/reserva.model';
import { CanchaService } from '../../../core/services/cancha.service';
import { ConfiguracionService } from '../../../core/services/configuracion.service';
import { ReservaService } from '../../../core/services/reserva.service';

type TabAdmin = 'reservas' | 'canchas' | 'pagos';

@Component({
  selector: 'app-admin-canchas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div class="max-w-6xl mx-auto">

        <!-- Pantalla de autenticación PIN -->
        @if (!autenticado()) {
          <div class="max-w-md mx-auto mt-16 bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
            <div class="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-5">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 class="text-2xl font-bold text-white tracking-tight">Panel Administrativo</h1>
            <p class="text-slate-400 text-sm mt-1">Ingresa el PIN de gestión del complejo deportivo para administrar reservas, canchas y pagos.</p>

            <div class="mt-6 space-y-4">
              <div>
                <label class="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">PIN de Acceso</label>
                <input type="password"
                       [(ngModel)]="pinInput"
                       (keyup.enter)="iniciarSesion()"
                       placeholder="••••"
                       class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-center text-lg tracking-widest focus:outline-none focus:border-emerald-500" />
              </div>

              @if (errorPin()) {
                <div class="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40">
                  <p class="text-rose-300 text-xs font-medium">{{ errorPin() }}</p>
                </div>
              }

              <button type="button"
                      (click)="iniciarSesion()"
                      [disabled]="validandoPin() || !pinInput"
                      class="w-full py-3 rounded-xl font-semibold text-sm bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white transition-all">
                {{ validandoPin() ? 'Verificando...' : 'Ingresar al Panel' }}
              </button>
            </div>
          </div>
        }

        <!-- Panel Principal de Gestión -->
        @if (autenticado()) {
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div>
              <span class="text-xs font-semibold uppercase tracking-wider text-emerald-400">Consola de Administración SaaS</span>
              <h1 class="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-0.5">Gestión Integral del Complejo</h1>
            </div>
            <button type="button"
                    (click)="cerrarSesion()"
                    class="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors">
              Cerrar sesión admin
            </button>
          </div>

          <!-- Navegación por Pestañas -->
          <div class="flex flex-wrap gap-2 mt-6 border-b border-slate-800 pb-4">
            <button type="button"
                    (click)="tabActiva.set('reservas'); cargarReservasAdmin()"
                    class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2"
                    [class]="tabActiva() === 'reservas'
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Reservas y Agenda</span>
            </button>

            <button type="button"
                    (click)="tabActiva.set('canchas')"
                    class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2"
                    [class]="tabActiva() === 'canchas'
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Canchas y Galería</span>
            </button>

            <button type="button"
                    (click)="tabActiva.set('pagos')"
                    class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2"
                    [class]="tabActiva() === 'pagos'
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>Pagos, Ubicación y WhatsApp</span>
            </button>
          </div>

          <!-- Toast de notificación -->
          @if (mensajeToast()) {
            <div class="mt-6 px-4 py-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-medium flex items-center justify-between">
              <span>{{ mensajeToast() }}</span>
              <button (click)="mensajeToast.set(null)" class="text-emerald-400 hover:text-white">✕</button>
            </div>
          }

          <!-- PESTAÑA 1: RESERVAS Y AGENDA -->
          @if (tabActiva() === 'reservas') {
            <div class="mt-6 space-y-5">
              <!-- Barra de filtros -->
              <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="flex flex-wrap items-center gap-3">
                  <div>
                    <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Filtrar por Fecha</label>
                    <input type="date"
                           [(ngModel)]="filtroFechaReservas"
                           (ngModelChange)="cargarReservasAdmin()"
                           class="bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500" />
                  </div>
                  @if (filtroFechaReservas) {
                    <button type="button"
                            (click)="filtroFechaReservas = ''; cargarReservasAdmin()"
                            class="self-end px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 border border-slate-700">
                      Ver todas las fechas
                    </button>
                  }
                </div>

                <div class="flex items-center gap-4 text-xs">
                  <div class="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800">
                    <span class="text-slate-400">Total listadas: </span>
                    <strong class="text-white">{{ reservasAdmin().length }}</strong>
                  </div>
                  <button type="button"
                          (click)="cargarReservasAdmin()"
                          class="px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 font-semibold">
                    Actualizar
                  </button>
                </div>
              </div>

              <!-- Listado de Reservas -->
              @if (cargandoReservas()) {
                <div class="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400 text-sm">
                  Consultando agenda de reservas...
                </div>
              } @else if (reservasAdmin().length === 0) {
                <div class="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
                  <p class="text-slate-300 font-semibold text-sm">No hay reservas registradas para este criterio</p>
                  <p class="text-slate-500 text-xs mt-1">Prueba limpiando el filtro de fecha para ver el historial completo.</p>
                </div>
              } @else {
                <div class="grid gap-3">
                  @for (r of reservasAdmin(); track r.id) {
                    <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div class="space-y-1.5">
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-slate-950 text-emerald-400 border border-slate-800">
                            #{{ r.token.toUpperCase() | slice:0:8 }}
                          </span>
                          <span class="font-bold text-white text-sm">{{ r.canchaNombre }}</span>
                          <span class="text-xs text-slate-400">· {{ r.fecha }} · <strong class="text-slate-200">{{ formatHora(r.horaInicio) }} - {{ formatHora(r.horaFin) }}</strong></span>
                          <span class="px-2 py-0.5 rounded text-[11px] font-bold"
                                [class]="r.estado === 'CONFIRMADA'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : r.estado === 'CANCELADA'
                                    ? 'bg-rose-500/20 text-rose-400'
                                    : 'bg-amber-500/20 text-amber-400'">
                            {{ r.estado }}
                          </span>
                        </div>

                        <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                          <span>Cliente: <strong class="text-slate-200">{{ r.clienteNombre }}</strong></span>
                          <span>Tel: <strong class="text-slate-200 font-mono">{{ r.clienteTelefono }}</strong></span>
                          <span>Pago: <strong class="text-emerald-400">{{ r.metodoPago || 'N/A' }} ({{ (r.montoPagado || 0) | currency:'COP':'symbol':'1.0-0' }})</strong></span>
                          @if (r.referenciaPago) {
                            <span>Ref: <strong class="text-slate-200 font-mono">{{ r.referenciaPago }}</strong></span>
                          }
                        </div>
                      </div>

                      <!-- Acciones rápidas del administrador -->
                      <div class="flex flex-wrap items-center gap-2 flex-shrink-0">
                        <a [href]="configService.generarEnlaceWhatsApp(r.clienteTelefono, 'Hola ' + r.clienteNombre + ', te escribimos de ' + (formConfig.nombreComplejo || 'BalonCam') + ' respecto a tu reserva #' + r.token.toUpperCase().slice(0,8) + ' en ' + r.canchaNombre)"
                           target="_blank"
                           rel="noopener noreferrer"
                           class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 text-xs font-semibold">
                          WhatsApp Cliente
                        </a>

                        @if (r.estado !== 'CONFIRMADA') {
                          <button type="button"
                                  (click)="cambiarEstadoReserva(r, 'CONFIRMADA')"
                                  class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">
                            Confirmar
                          </button>
                        }

                        @if (r.estado !== 'CANCELADA') {
                          <button type="button"
                                  (click)="cambiarEstadoReserva(r, 'CANCELADA')"
                                  class="px-3 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-xs font-semibold">
                            Cancelar Cupo
                          </button>
                        }
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }

          <!-- PESTAÑA 2: CANCHAS Y GALERÍA -->
          @if (tabActiva() === 'canchas') {
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
              <div class="lg:col-span-4 space-y-3">
                <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">Escenarios Registrados</h2>
                @for (c of canchas(); track c.id) {
                  <button type="button"
                          (click)="seleccionarCancha(c)"
                          class="w-full text-left p-4 rounded-xl border transition-all"
                          [class]="canchaActiva()?.id === c.id
                            ? 'bg-slate-800/90 border-emerald-500/60 shadow-lg'
                            : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'">
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-white text-sm">{{ c.nombre }}</span>
                      <span class="px-2 py-0.5 rounded text-[11px] font-semibold"
                            [class]="c.estado === 'ACTIVA' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'">
                        {{ c.estado }}
                      </span>
                    </div>
                    <p class="text-xs text-slate-400 mt-1">{{ c.tipo }} · {{ (c.fotos?.length || 0) }} fotos</p>
                  </button>
                }
              </div>

              @if (canchaActiva(); as cancha) {
                <div class="lg:col-span-8 space-y-6">
                  <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                      <div>
                        <h3 class="text-base font-bold text-white">Galería Fotográfica</h3>
                        <p class="text-xs text-slate-400">Estas imágenes se mostrarán en la ficha pública de {{ cancha.nombre }}</p>
                      </div>
                      <label class="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all shadow-md">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        <span>{{ subiendoFoto() ? 'Subiendo...' : 'Subir Imagen' }}</span>
                        <input type="file"
                               accept="image/jpeg,image/png,image/webp"
                               class="hidden"
                               [disabled]="subiendoFoto()"
                               (change)="onArchivoSeleccionado($event)" />
                      </label>
                    </div>

                    <div class="flex gap-2 mb-5">
                      <input type="url"
                             [(ngModel)]="nuevaFotoUrl"
                             placeholder="O pega la URL directa de una imagen (https://...)"
                             class="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500" />
                      <button type="button"
                              (click)="agregarUrl()"
                              [disabled]="!nuevaFotoUrl.trim()"
                              class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold text-white border border-slate-700">
                        Añadir URL
                      </button>
                    </div>

                    @if (cancha.fotos && cancha.fotos.length > 0) {
                      <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        @for (foto of cancha.fotos; track $index) {
                          <div class="group relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                            <img [src]="canchaService.resolverUrlImagen(foto)"
                                 alt="Foto cancha"
                                 class="w-full h-full object-cover" />
                            <div class="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button type="button"
                                      (click)="eliminarFoto($index)"
                                      class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg">
                                Eliminar
                              </button>
                            </div>
                            @if ($index === 0) {
                              <span class="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/80 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
                                Principal
                              </span>
                            }
                          </div>
                        }
                      </div>
                    } @else {
                      <div class="border border-dashed border-slate-700 rounded-xl p-8 text-center">
                        <p class="text-sm text-slate-400">No hay fotos cargadas para esta cancha.</p>
                        <p class="text-xs text-slate-500 mt-1">Sube imágenes en formato JPG, PNG o WEBP (máx. 5MB).</p>
                      </div>
                    }
                  </div>

                  <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                    <h3 class="text-base font-bold text-white">Especificaciones Técnicas y Tarifa</h3>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label class="block text-xs font-medium text-slate-400 mb-1.5">Nombre del Escenario</label>
                        <input type="text" [(ngModel)]="formFicha.nombre"
                               class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                      </div>
                      <div>
                        <label class="block text-xs font-medium text-slate-400 mb-1.5">Estado Operativo</label>
                        <select [(ngModel)]="formFicha.estado"
                                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500">
                          <option value="ACTIVA">Activa (Disponible al público)</option>
                          <option value="MANTENIMIENTO">En Mantenimiento</option>
                          <option value="INACTIVA">Inactiva</option>
                        </select>
                      </div>
                      <div>
                        <label class="block text-xs font-medium text-slate-400 mb-1.5">Tarifa por Hora (COP)</label>
                        <input type="number" [(ngModel)]="formFicha.precioPorHora"
                               class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                      </div>
                      <div>
                        <label class="block text-xs font-medium text-slate-400 mb-1.5">Dimensiones</label>
                        <input type="text" [(ngModel)]="formFicha.dimensiones" placeholder="Ej: 40m x 20m"
                               class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                      </div>
                      <div>
                        <label class="block text-xs font-medium text-slate-400 mb-1.5">Tipo de Superficie</label>
                        <input type="text" [(ngModel)]="formFicha.tipoSuperficie" placeholder="Ej: Grama Sintética FIFA Quality"
                               class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                      </div>
                      <div>
                        <label class="block text-xs font-medium text-slate-400 mb-1.5">Iluminación</label>
                        <input type="text" [(ngModel)]="formFicha.iluminacion" placeholder="Ej: Reflectores LED 400W"
                               class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                      </div>
                    </div>

                    <div>
                      <label class="block text-xs font-medium text-slate-400 mb-1.5">Descripción Comercial</label>
                      <textarea rows="2" [(ngModel)]="formFicha.descripcion"
                                class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"></textarea>
                    </div>

                    <div>
                      <label class="block text-xs font-medium text-slate-400 mb-1.5">Amenidades (separadas por coma)</label>
                      <input type="text" [(ngModel)]="amenidadesTexto"
                             placeholder="Ej: Parqueadero vigilado, Camerinos y duchas, Petos incluidos, Cafetería"
                             class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                    </div>

                    <div class="flex justify-end pt-2">
                      <button type="button"
                              (click)="guardarFicha()"
                              [disabled]="guardandoFicha()"
                              class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all shadow-lg shadow-emerald-600/20">
                        {{ guardandoFicha() ? 'Guardando cambios...' : 'Guardar Ficha Técnica' }}
                      </button>
                    </div>
                  </div>
                </div>
              }
            </div>
          }

          <!-- PESTAÑA 3: PAGOS, UBICACIÓN GPS Y WHATSAPP -->
          @if (tabActiva() === 'pagos') {
            <div class="max-w-3xl mt-6 space-y-6">
              <!-- Tarjeta WhatsApp y Ubicación -->
              <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div>
                  <h3 class="text-base font-bold text-white">Identidad, WhatsApp y Geolocalización (Ticket Digital)</h3>
                  <p class="text-xs text-slate-400 mt-0.5">Estos enlaces de mapas y contacto aparecen en el Ticket Digital QR de cada reserva.</p>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label class="block text-xs font-medium text-slate-400 mb-1.5">Nombre Comercial del Complejo</label>
                    <input type="text" [(ngModel)]="formConfig.nombreComplejo"
                           class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-slate-400 mb-1.5">Número WhatsApp Receptor (con indicativo 57)</label>
                    <input type="tel" [(ngModel)]="formConfig.whatsappAdmin" placeholder="Ej: 573001234567"
                           class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500" />
                  </div>
                  <div class="sm:col-span-2">
                    <label class="block text-xs font-medium text-slate-400 mb-1.5">Dirección Física del Complejo</label>
                    <input type="text" [(ngModel)]="formConfig.direccionComplejo" placeholder="Ej: Calle 13 # 4-50, Barrio Centro"
                           class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-slate-400 mb-1.5">Enlace Google Maps</label>
                    <input type="url" [(ngModel)]="formConfig.urlGoogleMaps" placeholder="https://maps.app.goo.gl/..."
                           class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-slate-400 mb-1.5">Enlace Waze</label>
                    <input type="url" [(ngModel)]="formConfig.urlWaze" placeholder="https://waze.com/ul?ll=..."
                           class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                  </div>
                </div>
              </div>

              <!-- Tarjeta Medios de Pago y Llaves -->
              <div class="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                <div>
                  <h3 class="text-base font-bold text-white">Medios de Recaudo y Llaves Digitales</h3>
                  <p class="text-xs text-slate-400 mt-0.5">Datos visibles en el asistente de pago con botones de copiado rápido.</p>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-medium text-slate-400 mb-1.5">Titular de las Cuentas</label>
                    <input type="text" [(ngModel)]="formConfig.titularCuenta" placeholder="Ej: Inversiones BalonCam SAS"
                           class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-slate-400 mb-1.5">Porcentaje de Anticipo Exigido (%)</label>
                    <select [(ngModel)]="formConfig.porcentajeAnticipo"
                            class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500">
                      <option [ngValue]="100">100% (Pago total anticipado)</option>
                      <option [ngValue]="50">50% (Abono para separar + 50% en cancha)</option>
                      <option [ngValue]="30">30% (Abono mínimo para separar)</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-slate-400 mb-1.5">Llave Bre-B / Redeban</label>
                    <input type="text" [(ngModel)]="formConfig.llaveBreB" placeholder="Ej: @baloncam o 3001234567"
                           class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-slate-400 mb-1.5">Número Nequi</label>
                    <input type="text" [(ngModel)]="formConfig.numeroNequi" placeholder="Ej: 3001234567"
                           class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-slate-400 mb-1.5">Número Daviplata</label>
                    <input type="text" [(ngModel)]="formConfig.numeroDaviplata" placeholder="Ej: 3001234567"
                           class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-slate-400 mb-1.5">Cuenta Bancaria (Opcional)</label>
                    <input type="text" [(ngModel)]="formConfig.cuentaBancaria" placeholder="Ej: Bancolombia Ahorros 123-456789-00"
                           class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium text-slate-400 mb-1.5">Instrucciones para el Jugador en Checkout</label>
                  <textarea rows="2" [(ngModel)]="formConfig.instruccionesPago"
                            class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"></textarea>
                </div>

                <div class="flex justify-end pt-2">
                  <button type="button"
                          (click)="guardarConfiguracion()"
                          [disabled]="guardandoConfig()"
                          class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all shadow-lg shadow-emerald-600/20">
                    {{ guardandoConfig() ? 'Guardando...' : 'Guardar Configuración General' }}
                  </button>
                </div>
              </div>
            </div>
          }
        }
      </div>
    </div>
  `
})
export class AdminCanchasComponent implements OnInit {
  canchaService = inject(CanchaService);
  configService = inject(ConfiguracionService);
  private reservaService = inject(ReservaService);

  autenticado = signal(false);
  tabActiva = signal<TabAdmin>('reservas');
  pinInput = '';
  pinGuardado = '';
  validandoPin = signal(false);
  errorPin = signal<string | null>(null);

  canchas = signal<Cancha[]>([]);
  canchaActiva = signal<Cancha | null>(null);
  subiendoFoto = signal(false);
  guardandoFicha = signal(false);
  guardandoConfig = signal(false);
  mensajeToast = signal<string | null>(null);
  nuevaFotoUrl = '';

  reservasAdmin = signal<Reserva[]>([]);
  cargandoReservas = signal(false);
  filtroFechaReservas = new Date().toISOString().split('T')[0];

  formFicha: Partial<Cancha> = {};
  amenidadesTexto = '';
  formConfig: Partial<ConfiguracionComplejo> = {};

  ngOnInit() {
    const pinSesion = sessionStorage.getItem('baloncam_admin_pin');
    if (pinSesion) {
      this.pinGuardado = pinSesion;
      this.autenticado.set(true);
      this.cargarDatosAdmin();
    }
  }

  iniciarSesion() {
    const pinLimpio = this.pinInput.trim();
    if (!pinLimpio) return;

    this.validandoPin.set(true);
    this.errorPin.set(null);

    this.canchaService.validarPinAdmin(pinLimpio).subscribe({
      next: () => {
        this.pinGuardado = pinLimpio;
        sessionStorage.setItem('baloncam_admin_pin', this.pinGuardado);
        this.autenticado.set(true);
        this.validandoPin.set(false);
        this.cargarDatosAdmin();
      },
      error: (err: HttpErrorResponse) => {
        this.validandoPin.set(false);
        if (err.status === 401) {
          this.errorPin.set('PIN incorrecto. Verifica el código configurado en application.yml.');
        } else if (err.status === 0) {
          this.errorPin.set('Sin conexión con el servidor (puerto 8080). Verifica que el backend esté iniciado.');
        } else {
          this.errorPin.set(`Error del servidor (${err.status}). Revisa la consola de Spring Boot.`);
        }
      }
    });
  }

  cerrarSesion() {
    sessionStorage.removeItem('baloncam_admin_pin');
    this.autenticado.set(false);
    this.pinInput = '';
    this.pinGuardado = '';
  }

  cargarDatosAdmin() {
    this.cargarReservasAdmin();
    this.cargarCanchas();
    this.configService.obtenerPublica().subscribe({
      next: (cfg) => this.formConfig = { ...cfg }
    });
  }

  cargarReservasAdmin() {
    this.cargandoReservas.set(true);
    const fecha = this.filtroFechaReservas.trim() || undefined;
    this.reservaService.listarAdmin(this.pinGuardado, fecha).subscribe({
      next: (lista) => {
        this.reservasAdmin.set(lista);
        this.cargandoReservas.set(false);
      },
      error: () => this.cargandoReservas.set(false)
    });
  }

  cambiarEstadoReserva(reserva: Reserva, nuevoEstado: EstadoReserva) {
    this.reservaService.cambiarEstadoAdmin(reserva.id, nuevoEstado, this.pinGuardado).subscribe({
      next: (actualizada) => {
        this.reservasAdmin.update(lista => lista.map(r => r.id === actualizada.id ? actualizada : r));
        this.mostrarNotificacion(`Reserva #${actualizada.token.toUpperCase().slice(0, 8)} marcada como ${nuevoEstado}.`);
      }
    });
  }

  cargarCanchas() {
    this.canchaService.listarTodasAdmin(this.pinGuardado).subscribe({
      next: (lista) => {
        this.canchas.set(lista);
        const actual = this.canchaActiva();
        if (actual) {
          const actualizada = lista.find(c => c.id === actual.id) || lista[0];
          if (actualizada) this.seleccionarCancha(actualizada);
        } else if (lista.length > 0) {
          this.seleccionarCancha(lista[0]);
        }
      }
    });
  }

  seleccionarCancha(cancha: Cancha) {
    this.canchaActiva.set(cancha);
    this.formFicha = {
      nombre: cancha.nombre,
      descripcion: cancha.descripcion,
      estado: cancha.estado as EstadoCancha,
      precioPorHora: cancha.precioPorHora,
      dimensiones: cancha.dimensiones,
      tipoSuperficie: cancha.tipoSuperficie,
      iluminacion: cancha.iluminacion
    };
    this.amenidadesTexto = (cancha.amenidades || []).join(', ');
  }

  onArchivoSeleccionado(event: Event) {
    const input = event.target as HTMLInputElement;
    const cancha = this.canchaActiva();
    if (!input.files || input.files.length === 0 || !cancha) return;

    const archivo = input.files[0];
    this.subiendoFoto.set(true);

    this.canchaService.subirFoto(cancha.id, archivo, this.pinGuardado).subscribe({
      next: (actualizada) => {
        this.subiendoFoto.set(false);
        this.actualizarCanchaEnLista(actualizada);
        this.mostrarNotificacion('Fotografía subida correctamente.');
        input.value = '';
      },
      error: () => {
        this.subiendoFoto.set(false);
        this.mostrarNotificacion('Error al subir imagen. Verifica que sea JPG, PNG o WEBP menor a 5MB.');
      }
    });
  }

  agregarUrl() {
    const cancha = this.canchaActiva();
    if (!cancha || !this.nuevaFotoUrl.trim()) return;

    this.canchaService.agregarFotoUrl(cancha.id, this.nuevaFotoUrl.trim(), this.pinGuardado).subscribe({
      next: (actualizada) => {
        this.nuevaFotoUrl = '';
        this.actualizarCanchaEnLista(actualizada);
        this.mostrarNotificacion('Fotografía añadida por URL.');
      }
    });
  }

  eliminarFoto(indice: number) {
    const cancha = this.canchaActiva();
    if (!cancha) return;

    this.canchaService.eliminarFoto(cancha.id, indice, this.pinGuardado).subscribe({
      next: (actualizada) => {
        this.actualizarCanchaEnLista(actualizada);
        this.mostrarNotificacion('Fotografía eliminada.');
      }
    });
  }

  guardarFicha() {
    const cancha = this.canchaActiva();
    if (!cancha) return;

    this.guardandoFicha.set(true);
    const amenidades = this.amenidadesTexto
      .split(',')
      .map(a => a.trim())
      .filter(a => a.length > 0);

    this.canchaService.actualizarFicha(cancha.id, { ...this.formFicha, amenidades }, this.pinGuardado).subscribe({
      next: (actualizada) => {
        this.guardandoFicha.set(false);
        this.actualizarCanchaEnLista(actualizada);
        this.mostrarNotificacion('Ficha técnica actualizada correctamente.');
      },
      error: () => {
        this.guardandoFicha.set(false);
        this.mostrarNotificacion('No se pudieron guardar los cambios.');
      }
    });
  }

  guardarConfiguracion() {
    this.guardandoConfig.set(true);
    this.configService.actualizarAdmin(this.formConfig, this.pinGuardado).subscribe({
      next: (actualizada) => {
        this.guardandoConfig.set(false);
        this.formConfig = { ...actualizada };
        this.mostrarNotificacion('Configuración actualizada correctamente.');
      },
      error: () => {
        this.guardandoConfig.set(false);
        this.mostrarNotificacion('Error al guardar la configuración.');
      }
    });
  }

  formatHora(hora?: string): string {
    if (!hora) return '';
    const [h] = hora.split(':');
    const hNum = parseInt(h);
    if (hNum === 0) return '12:00 AM';
    if (hNum < 12) return `${hNum}:00 AM`;
    if (hNum === 12) return '12:00 PM';
    return `${hNum - 12}:00 PM`;
  }

  private actualizarCanchaEnLista(actualizada: Cancha) {
    this.canchaActiva.set(actualizada);
    this.canchas.update(lista => lista.map(c => c.id === actualizada.id ? actualizada : c));
  }

  private mostrarNotificacion(texto: string) {
    this.mensajeToast.set(texto);
    setTimeout(() => this.mensajeToast.set(null), 4000);
  }
}