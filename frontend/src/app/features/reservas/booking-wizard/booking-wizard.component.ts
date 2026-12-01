import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';
import { CanchaService } from '../../../core/services/cancha.service';
import { ReservaService } from '../../../core/services/reserva.service';
import { ConfiguracionService } from '../../../core/services/configuracion.service';
import { Cancha } from '../../../core/models/cancha.model';
import { DisponibilidadSlot, BloqueoResponse } from '../../../core/models/reserva.model';
import { ConfiguracionComplejo } from '../../../core/models/configuracion.model';

type Paso = 1 | 2 | 3;
type MedioPago = 'LLAVE_BRE_B' | 'NEQUI' | 'DAVIPLATA' | 'TRANSFERENCIA';

@Component({
  selector: 'app-booking-wizard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ transform: 'translateX(20px)', opacity: 0 }),
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 }))
      ])
    ]),
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(8px)' }),
        animate('250ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ],
  template: `
    <div class="min-h-screen py-8 px-4 pb-28 sm:pb-12">
      <div class="max-w-2xl mx-auto">

        <!-- Cabecera -->
        <div class="mb-6" [@fadeIn]>
          <button type="button"
                  class="text-slate-400 hover:text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 mb-3 transition-colors"
                  (click)="volver()">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Volver al inicio</span>
          </button>
          <h1 class="text-2xl sm:text-3xl font-bold text-white tracking-tight">Reserva de Escenario</h1>
          <p class="text-slate-400 text-sm mt-1">Completa los 3 pasos para asegurar tu turno en cancha</p>
        </div>

        <!-- Stepper Corporativo -->
        <div class="flex items-center gap-2 mb-8" [@fadeIn]>
          @for (paso of pasos; track paso.num) {
            <div class="flex items-center gap-2 flex-1">
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                     [class]="pasoActual() >= paso.num
                       ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                       : 'bg-slate-800 text-slate-400 border border-slate-700'">
                  @if (pasoActual() > paso.num) {
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  } @else {
                    {{ paso.num }}
                  }
                </div>
                <span class="text-xs font-semibold uppercase tracking-wider hidden sm:block"
                      [class]="pasoActual() === paso.num ? 'text-white' : 'text-slate-500'">
                  {{ paso.label }}
                </span>
              </div>
              @if (!$last) {
                <div class="flex-1 h-0.5 mx-2 rounded transition-all duration-500"
                     [class]="pasoActual() > paso.num ? 'bg-emerald-500' : 'bg-slate-800'"></div>
              }
            </div>
          }
        </div>

        <!-- PASO 1: Seleccionar cancha y fecha -->
        @if (pasoActual() === 1) {
          <div class="space-y-4" [@slideIn]>
            <div class="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 class="text-base font-bold text-white mb-4">1. Selecciona Fecha y Escenario</h2>

              <div class="mb-5">
                <label class="text-slate-400 text-xs font-semibold uppercase tracking-wider block mb-2">Fecha del partido</label>
                <input type="date"
                       class="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                       [(ngModel)]="fecha"
                       [min]="hoy"
                       (ngModelChange)="onFechaChange()" />
              </div>

              <div class="mb-2">
                <label class="text-slate-400 text-xs font-semibold uppercase tracking-wider block mb-2">Cancha disponible</label>
                @if (cargandoCanchas()) {
                  <div class="text-center py-6 text-slate-400 text-sm">Cargando escenarios...</div>
                }
                <div class="grid gap-3">
                  @for (cancha of canchas(); track cancha.id) {
                    <div class="border rounded-xl p-4 cursor-pointer transition-all duration-200"
                         [class]="canchaSeleccionada()?.id === cancha.id
                           ? 'border-emerald-500 bg-emerald-500/10 shadow-md'
                           : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'"
                         (click)="seleccionarCancha(cancha)">
                      <div class="flex items-center justify-between gap-3">
                        <div>
                          <div class="flex items-center gap-2">
                            <p class="text-white font-bold text-sm">{{ cancha.nombre }}</p>
                            <span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                              {{ cancha.tipo === 'FUTBOL_5' ? 'Fútbol 5' : 'Fútbol 11' }}
                            </span>
                          </div>
                          <p class="text-slate-400 text-xs mt-1">{{ cancha.descripcion }}</p>
                        </div>
                        <div class="text-right flex-shrink-0">
                          <p class="text-emerald-400 font-bold text-base">{{ cancha.precioPorHora | currency:'COP':'symbol':'1.0-0' }}</p>
                          <p class="text-slate-500 text-[11px]">por hora</p>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              </div>

              <button type="button"
                      class="hidden sm:flex w-full mt-6 py-3.5 rounded-xl font-semibold text-sm bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white items-center justify-center gap-2 transition-all"
                      [disabled]="!canchaSeleccionada() || !fecha"
                      (click)="irAPaso2()">
                <span>Continuar a Horarios</span>
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
            </div>
          </div>
        }

        <!-- PASO 2: Seleccionar horario -->
        @if (pasoActual() === 2) {
          <div class="space-y-4" [@slideIn]>
            <div class="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <div class="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
                <div>
                  <h2 class="text-base font-bold text-white">2. Franja Horaria</h2>
                  <p class="text-xs text-slate-400 mt-0.5">Selecciona el turno de juego de 1 hora</p>
                </div>
                <div class="text-right">
                  <p class="text-emerald-400 font-bold text-sm">{{ canchaSeleccionada()?.nombre }}</p>
                  <p class="text-slate-400 text-xs capitalize">{{ fecha | date:'EEEE d MMM':'':'es' }}</p>
                </div>
              </div>

              @if (cargandoSlots()) {
                <div class="text-center py-8">
                  <div class="w-9 h-9 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto mb-2"></div>
                  <p class="text-slate-400 text-xs">Consultando disponibilidad en vivo...</p>
                </div>
              }

              @if (!cargandoSlots()) {
                <div class="flex flex-wrap gap-4 mb-5 text-xs text-slate-300">
                  <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Disponible</span>
                  <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Reservado</span>
                  <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse"></span> En proceso</span>
                  <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-slate-600"></span> No disponible</span>
                </div>

                <div class="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  @for (slot of slots(); track slot.horaInicio) {
                    <div class="rounded-xl p-3 text-center border transition-all duration-200"
                         [class]="getClaseSlot(slot)"
                         (click)="seleccionarSlot(slot)">
                      <p class="text-xs font-bold">{{ formatHora(slot.horaInicio) }}</p>
                      <p class="text-[11px] opacity-75">{{ formatHora(slot.horaFin) }}</p>
                      <p class="text-[11px] font-semibold mt-1">{{ getTextoSlot(slot) }}</p>
                    </div>
                  }
                </div>
              }

              @if (errorSlots()) {
                <div class="bg-rose-950/40 border border-rose-500/30 rounded-xl p-3.5 text-center mt-4">
                  <p class="text-rose-300 text-xs font-medium">{{ errorSlots() }}</p>
                </div>
              }

              <div class="hidden sm:flex gap-3 mt-6">
                <button type="button"
                        class="px-5 py-3 rounded-xl text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                        (click)="pasoActual.set(1)">
                  ← Cambiar cancha
                </button>
                <button type="button"
                        class="flex-1 py-3 rounded-xl font-semibold text-sm bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white transition-all"
                        [disabled]="!slotSeleccionado() || bloqueando()"
                        (click)="bloquearYAvanzar()">
                  {{ bloqueando() ? 'Apartando horario...' : 'Continuar al Pago →' }}
                </button>
              </div>
            </div>
          </div>
        }

        <!-- PASO 3: Asistente de Pago, Copiado Rápido, WhatsApp y Confirmación -->
        @if (pasoActual() === 3) {
          <div class="space-y-5" [@slideIn]>

            <!-- Banner Temporizador de Bloqueo -->
            <div class="bg-slate-900 border border-emerald-500/40 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 shadow-lg">
              <div>
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <p class="text-emerald-400 text-xs font-bold uppercase tracking-wider">Cupo Apartado Temporalmente</p>
                </div>
                <p class="text-white font-bold text-sm sm:text-base mt-1">
                  {{ canchaSeleccionada()?.nombre }} · {{ formatHora(slotSeleccionado()?.horaInicio) }} - {{ formatHora(slotSeleccionado()?.horaFin) }}
                </p>
                <p class="text-slate-400 text-xs capitalize">{{ fecha | date:'EEEE d MMMM yyyy':'':'es' }}</p>
              </div>

              <div class="text-center flex-shrink-0">
                <div class="px-3.5 py-2 rounded-xl bg-slate-950 border"
                     [class]="tiempoRestante() > 60 ? 'border-emerald-500/40 text-emerald-400' : 'border-amber-500/50 text-amber-400'">
                  <span class="font-mono font-bold text-lg">{{ formatTiempo(tiempoRestante()) }}</span>
                </div>
                <p class="text-slate-500 text-[10px] uppercase tracking-wider mt-1">Tiempo límite</p>
              </div>
            </div>

            @if (tiempoRestante() <= 0) {
              <div class="bg-rose-950/40 border border-rose-500/40 rounded-2xl p-5 text-center">
                <p class="text-rose-300 font-bold text-sm">El tiempo de bloqueo de 5 minutos expiró</p>
                <p class="text-slate-400 text-xs mt-1">Selecciona nuevamente el horario para verificar si sigue disponible.</p>
                <button type="button" class="btn-secondary mt-4 text-xs" (click)="reiniciar()">Seleccionar horario de nuevo</button>
              </div>
            }

            <!-- Módulo 1: Asistente de Pago con Copiado Rápido -->
            <div class="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
              <div class="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h2 class="text-base font-bold text-white">Asistente de Transferencia</h2>
                  <p class="text-xs text-slate-400 mt-0.5">Copia los datos con un toque para evitar errores al transferir</p>
                </div>
                <div class="text-right">
                  <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                    {{ (configuracion()?.porcentajeAnticipo || 100) < 100 ? 'Abono (' + configuracion()?.porcentajeAnticipo + '%)' : 'Total a pagar' }}
                  </span>
                  <span class="text-lg font-black text-emerald-400">
                    {{ montoAPagar() | currency:'COP':'symbol':'1.0-0' }}
                  </span>
                </div>
              </div>

              <!-- Selector de Medio de Pago -->
              <div>
                <label class="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">1. Elige tu medio de pago</label>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  @for (m of mediosDisponibles(); track m.id) {
                    <button type="button"
                            (click)="medioSeleccionado.set(m.id)"
                            class="p-3 rounded-xl border text-left transition-all"
                            [class]="medioSeleccionado() === m.id
                              ? 'bg-emerald-500/15 border-emerald-500 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'">
                      <p class="text-xs font-bold">{{ m.nombre }}</p>
                      <p class="text-[10px] opacity-75 truncate mt-0.5">{{ m.subtitulo }}</p>
                    </button>
                  }
                </div>
              </div>

              <!-- Tarjeta de Copiado Rápido (1-Click Copy) -->
              <div class="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <div class="flex items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
                  <div class="min-w-0">
                    <p class="text-[11px] text-slate-400 uppercase tracking-wider">{{ etiquetaDatoPago() }}</p>
                    <p class="text-sm sm:text-base font-mono font-bold text-white truncate mt-0.5">{{ valorDatoPago() }}</p>
                  </div>
                  <button type="button"
                          (click)="copiarTexto(valorDatoPago(), 'dato')"
                          class="flex-shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all"
                          [class]="copiadoCampo() === 'dato'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700'">
                    @if (copiadoCampo() === 'dato') {
                      <span>¡Copiado!</span>
                    } @else {
                      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span>Copiar</span>
                    }
                  </button>
                </div>

                <div class="flex items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
                  <div>
                    <p class="text-[11px] text-slate-400 uppercase tracking-wider">Monto exacto a transferir</p>
                    <p class="text-sm sm:text-base font-mono font-bold text-emerald-400 mt-0.5">
                      {{ montoAPagar() | currency:'COP':'symbol':'1.0-0' }}
                    </p>
                  </div>
                  <button type="button"
                          (click)="copiarTexto(montoAPagar().toString(), 'monto')"
                          class="flex-shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all"
                          [class]="copiadoCampo() === 'monto'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700'">
                    @if (copiadoCampo() === 'monto') {
                      <span>¡Copiado!</span>
                    } @else {
                      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span>Copiar valor</span>
                    }
                  </button>
                </div>

                <div class="flex items-center justify-between text-xs">
                  <span class="text-slate-400">Titular: <strong class="text-slate-200">{{ configuracion()?.titularCuenta || 'Administración BalonCam' }}</strong></span>
                  @if ((configuracion()?.porcentajeAnticipo || 100) < 100) {
                    <span class="text-amber-400 font-medium">Saldo en cancha: {{ saldoEnCancha() | currency:'COP':'symbol':'1.0-0' }}</span>
                  }
                </div>
              </div>

              <!-- Accesos Directos Inteligentes (Copia número + abre app/portal) -->
              <div class="space-y-2">
                <div class="flex flex-wrap gap-2">
                  <button type="button"
                          (click)="abrirBilletera('NEQUI')"
                          class="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-center text-xs font-semibold text-white transition-colors">
                    Copiar y abrir Nequi ↗
                  </button>
                  <button type="button"
                          (click)="abrirBilletera('DAVIPLATA')"
                          class="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-center text-xs font-semibold text-white transition-colors">
                    Copiar y abrir Daviplata ↗
                  </button>
                </div>
                @if (avisoBilletera()) {
                  <p class="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2 text-center">
                    {{ avisoBilletera() }}
                  </p>
                }
              </div>

              @if (configuracion()?.instruccionesPago) {
                <p class="text-xs text-slate-400 bg-slate-950/60 border border-slate-800/80 rounded-xl p-3">
                  {{ configuracion()?.instruccionesPago }}
                </p>
              }
            </div>

            <!-- Módulo 2: Datos del Capitán y Reporte a WhatsApp -->
            <div class="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
              <h2 class="text-base font-bold text-white">2. Tus Datos y Validación</h2>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="text-slate-400 text-xs font-medium block mb-1.5">Nombre completo *</label>
                  <input type="text"
                         class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                         [(ngModel)]="form.nombre"
                         placeholder="Ej: Carlos Rodríguez"
                         maxlength="100" />
                </div>
                <div>
                  <label class="text-slate-400 text-xs font-medium block mb-1.5">Teléfono WhatsApp *</label>
                  <input type="tel"
                         class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                         [(ngModel)]="form.telefono"
                         placeholder="Ej: 3001234567" />
                </div>
                <div>
                  <label class="text-slate-400 text-xs font-medium block mb-1.5">Referencia / Comprobante (opcional)</label>
                  <input type="text"
                         class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
                         [(ngModel)]="form.referenciaPago"
                         placeholder="Ej: M123456" />
                </div>
                <div>
                  <label class="text-slate-400 text-xs font-medium block mb-1.5">Correo electrónico (opcional)</label>
                  <input type="email"
                         class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                         [(ngModel)]="form.email"
                         placeholder="correo@ejemplo.com" />
                </div>
              </div>

              @if (configuracion()?.whatsappAdmin) {
                <div class="pt-2">
                  <a [href]="enlaceWhatsAppConfirmacion()"
                     target="_blank"
                     rel="noopener noreferrer"
                     class="w-full py-3 px-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all">
                    <svg class="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <span>Enviar comprobante al WhatsApp del complejo</span>
                  </a>
                </div>
              }

              @if (errorConfirmacion()) {
                <div class="bg-rose-950/40 border border-rose-500/30 rounded-xl p-3">
                  <p class="text-rose-300 text-xs font-medium">{{ errorConfirmacion() }}</p>
                </div>
              }

              <div class="hidden sm:flex gap-3 pt-2">
                <button type="button"
                        class="px-5 py-3 rounded-xl text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                        (click)="pasoActual.set(2)"
                        [disabled]="confirmando()">
                  ← Atrás
                </button>
                <button type="button"
                        class="flex-1 py-3.5 rounded-xl font-semibold text-sm bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white transition-all shadow-lg shadow-emerald-600/20"
                        [disabled]="!formularioValido() || confirmando() || tiempoRestante() <= 0"
                        (click)="confirmar()">
                  {{ confirmando() ? 'Generando Ticket...' : 'Finalizar y Generar Ticket Digital' }}
                </button>
              </div>
            </div>
          </div>
        }
      </div>

      <!-- BARRA MÓVIL FIJA (STICKY CHECKOUT BAR) -->
      @if (canchaSeleccionada()) {
        <div class="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800 px-4 py-3 shadow-2xl">
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="text-white font-bold text-xs truncate">
                {{ canchaSeleccionada()?.nombre }}
                @if (slotSeleccionado()) {
                  <span class="text-emerald-400"> · {{ formatHora(slotSeleccionado()?.horaInicio) }}</span>
                }
              </p>
              <p class="text-slate-400 text-[11px]">
                @if (pasoActual() === 3) {
                  <span>Pagar: <strong class="text-emerald-400">{{ montoAPagar() | currency:'COP':'symbol':'1.0-0' }}</strong></span>
                } @else {
                  <span>Tarifa: <strong class="text-emerald-400">{{ canchaSeleccionada()?.precioPorHora | currency:'COP':'symbol':'1.0-0' }}</strong>/hr</span>
                }
              </p>
            </div>

            @if (pasoActual() === 1) {
              <button type="button"
                      (click)="irAPaso2()"
                      [disabled]="!canchaSeleccionada() || !fecha"
                      class="px-5 py-2.5 rounded-xl bg-emerald-600 disabled:bg-slate-800 text-white text-xs font-bold flex-shrink-0">
                Horarios →
              </button>
            }

            @if (pasoActual() === 2) {
              <button type="button"
                      (click)="bloquearYAvanzar()"
                      [disabled]="!slotSeleccionado() || bloqueando()"
                      class="px-5 py-2.5 rounded-xl bg-emerald-600 disabled:bg-slate-800 text-white text-xs font-bold flex-shrink-0">
                {{ bloqueando() ? 'Apartando...' : 'Ir al Pago →' }}
              </button>
            }

            @if (pasoActual() === 3) {
              <button type="button"
                      (click)="confirmar()"
                      [disabled]="!formularioValido() || confirmando() || tiempoRestante() <= 0"
                      class="px-5 py-2.5 rounded-xl bg-emerald-600 disabled:bg-slate-800 text-white text-xs font-bold flex-shrink-0">
                {{ confirmando() ? 'Creando...' : 'Confirmar' }}
              </button>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class BookingWizardComponent implements OnInit {
  private canchaService = inject(CanchaService);
  private reservaService = inject(ReservaService);
  private configService = inject(ConfiguracionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  pasoActual = signal<Paso>(1);
  canchas = signal<Cancha[]>([]);
  canchaSeleccionada = signal<Cancha | null>(null);
  slots = signal<DisponibilidadSlot[]>([]);
  slotSeleccionado = signal<DisponibilidadSlot | null>(null);
  bloqueo = signal<BloqueoResponse | null>(null);
  configuracion = signal<ConfiguracionComplejo | null>(null);

  cargandoCanchas = signal(false);
  cargandoSlots = signal(false);
  bloqueando = signal(false);
  confirmando = signal(false);
  errorSlots = signal<string | null>(null);
  errorConfirmacion = signal<string | null>(null);
  tiempoRestante = signal(0);

  medioSeleccionado = signal<MedioPago>('LLAVE_BRE_B');
  copiadoCampo = signal<'dato' | 'monto' | null>(null);
  avisoBilletera = signal<string | null>(null);

  fecha: string = new Date().toISOString().split('T')[0];
  hoy = new Date().toISOString().split('T')[0];

  form = { nombre: '', telefono: '', email: '', referenciaPago: '' };

  pasos = [
    { num: 1 as Paso, label: 'Escenario' },
    { num: 2 as Paso, label: 'Horario' },
    { num: 3 as Paso, label: 'Pago y Ticket' },
  ];

  private countdown: ReturnType<typeof setInterval> | null = null;

  formularioValido(): boolean {
    return this.form.nombre.trim().length >= 2 &&
           this.form.telefono.trim().length >= 7;
  }
  montoAPagar = computed(() => {
    const tarifa = this.canchaSeleccionada()?.precioPorHora || 0;
    const pct = this.configuracion()?.porcentajeAnticipo || 100;
    return Math.round((tarifa * pct) / 100);
  });

  saldoEnCancha = computed(() => {
    const tarifa = this.canchaSeleccionada()?.precioPorHora || 0;
    return Math.max(0, tarifa - this.montoAPagar());
  });

  mediosDisponibles = computed(() => {
    const cfg = this.configuracion();
    const lista: { id: MedioPago; nombre: string; subtitulo: string }[] = [];
    if (cfg?.llaveBreB) lista.push({ id: 'LLAVE_BRE_B', nombre: 'Llave Bre-B', subtitulo: cfg.llaveBreB });
    if (cfg?.numeroNequi) lista.push({ id: 'NEQUI', nombre: 'Nequi', subtitulo: cfg.numeroNequi });
    if (cfg?.numeroDaviplata) lista.push({ id: 'DAVIPLATA', nombre: 'Daviplata', subtitulo: cfg.numeroDaviplata });
    if (cfg?.cuentaBancaria) lista.push({ id: 'TRANSFERENCIA', nombre: 'Banco', subtitulo: 'Cuenta directa' });
    if (lista.length === 0) {
      lista.push({ id: 'NEQUI', nombre: 'Transferencia', subtitulo: 'Pago directo' });
    }
    return lista;
  });

  etiquetaDatoPago = computed(() => {
    switch (this.medioSeleccionado()) {
      case 'LLAVE_BRE_B': return 'Llave Bre-B / Redeban';
      case 'NEQUI': return 'Número celular Nequi';
      case 'DAVIPLATA': return 'Número celular Daviplata';
      case 'TRANSFERENCIA': return 'Cuenta Bancaria';
    }
  });

  valorDatoPago = computed(() => {
    const cfg = this.configuracion();
    switch (this.medioSeleccionado()) {
      case 'LLAVE_BRE_B': return cfg?.llaveBreB || '@baloncam';
      case 'NEQUI': return cfg?.numeroNequi || '3000000000';
      case 'DAVIPLATA': return cfg?.numeroDaviplata || '3000000000';
      case 'TRANSFERENCIA': return cfg?.cuentaBancaria || cfg?.numeroNequi || 'Consultar en cancha';
    }
  });

  enlaceWhatsAppConfirmacion = computed(() => {
    const cfg = this.configuracion();
    const cancha = this.canchaSeleccionada();
    const slot = this.slotSeleccionado();
    if (!cfg?.whatsappAdmin || !cancha || !slot) return '#';

    const nombreCliente = this.form.nombre.trim() || 'Jugador';
    const ref = this.form.referenciaPago.trim() ? `\n• Referencia: ${this.form.referenciaPago.trim()}` : '';
    const mensaje =
      `Hola *${cfg.nombreComplejo}*, acabo de realizar la transferencia para mi reserva:\n` +
      `• *Cancha:* ${cancha.nombre}\n` +
      `• *Fecha:* ${this.fecha}\n` +
      `• *Horario:* ${this.formatHora(slot.horaInicio)} - ${this.formatHora(slot.horaFin)}\n` +
      `• *Jugador:* ${nombreCliente} (${this.form.telefono || 'Sin tel'})\n` +
      `• *Medio:* ${this.medioSeleccionado()}\n` +
      `• *Monto transferido:* $${this.montoAPagar().toLocaleString('es-CO')}${ref}\n\n` +
      `Adjunto el comprobante de pago.`;

    return this.configService.generarEnlaceWhatsApp(cfg.whatsappAdmin, mensaje);
  });

  ngOnInit() {
    this.configService.obtenerPublica().subscribe({
      next: (cfg) => {
        this.configuracion.set(cfg);
        if (cfg.llaveBreB) this.medioSeleccionado.set('LLAVE_BRE_B');
        else if (cfg.numeroNequi) this.medioSeleccionado.set('NEQUI');
        else if (cfg.numeroDaviplata) this.medioSeleccionado.set('DAVIPLATA');
      }
    });

    this.route.queryParams.subscribe(params => {
      if (params['fecha']) this.fecha = params['fecha'];
      this.cargarCanchas(params['canchaId'] ? +params['canchaId'] : null);
    });
  }

  cargarCanchas(preseleccionId: number | null = null) {
    this.cargandoCanchas.set(true);
    this.canchaService.listarTodas().subscribe({
      next: (canchas) => {
        this.canchas.set(canchas);
        this.cargandoCanchas.set(false);
        if (preseleccionId) {
          const c = canchas.find(c => c.id === preseleccionId);
          if (c) this.seleccionarCancha(c);
        }
      },
      error: () => this.cargandoCanchas.set(false)
    });
  }

  seleccionarCancha(cancha: Cancha) {
    this.canchaSeleccionada.set(cancha);
  }

  onFechaChange() {
    this.slotSeleccionado.set(null);
    if (this.pasoActual() === 2) this.cargarSlots();
  }

  irAPaso2() {
    if (!this.canchaSeleccionada()) return;
    this.pasoActual.set(2);
    this.cargarSlots();
  }

  cargarSlots() {
    const cancha = this.canchaSeleccionada();
    if (!cancha) return;
    this.cargandoSlots.set(true);
    this.errorSlots.set(null);
    this.canchaService.obtenerDisponibilidad(cancha.id, this.fecha).subscribe({
      next: (slots) => {
        this.slots.set(slots);
        this.cargandoSlots.set(false);
      },
      error: () => {
        this.errorSlots.set('No se pudo cargar la disponibilidad.');
        this.cargandoSlots.set(false);
      }
    });
  }

  seleccionarSlot(slot: DisponibilidadSlot) {
    if (slot.estado !== 'DISPONIBLE') return;
    this.slotSeleccionado.set(slot);
  }

  bloquearYAvanzar() {
    const slot = this.slotSeleccionado();
    const cancha = this.canchaSeleccionada();
    if (!slot || !cancha) return;

    this.bloqueando.set(true);
    this.reservaService.bloquearSlot({
      canchaId: cancha.id,
      fecha: this.fecha,
      horaInicio: slot.horaInicio
    }).subscribe({
      next: (resp) => {
        this.bloqueo.set(resp);
        this.bloqueando.set(false);
        this.pasoActual.set(3);
        this.iniciarCountdown(resp.expiresAt);
      },
      error: (err) => {
        this.bloqueando.set(false);
        const msg = err.error?.mensaje || 'Este horario ya no está disponible.';
        this.errorSlots.set(msg);
        this.cargarSlots();
      }
    });
  }

  copiarTexto(texto: string, campo: 'dato' | 'monto') {
    if (!texto) return;
    navigator.clipboard.writeText(texto).then(() => {
      this.copiadoCampo.set(campo);
      setTimeout(() => this.copiadoCampo.set(null), 2000);
    });
  }

  abrirBilletera(tipo: 'NEQUI' | 'DAVIPLATA') {
    const cfg = this.configuracion();
    const numero = tipo === 'NEQUI'
      ? (cfg?.numeroNequi || '3000000000')
      : (cfg?.numeroDaviplata || '3000000000');

    this.medioSeleccionado.set(tipo);
    navigator.clipboard.writeText(numero).catch(() => {});

    const esMovil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (esMovil) {
      this.avisoBilletera.set(`Número ${numero} copiado. Abriendo ${tipo}...`);
      window.location.href = tipo === 'NEQUI' ? 'nequi://' : 'daviplata://';
    } else {
      this.avisoBilletera.set(`Número ${numero} copiado al portapapeles. Abre la app ${tipo} en tu teléfono para transferir.`);
    }
    setTimeout(() => this.avisoBilletera.set(null), 5000);
  }

  confirmar() {
    const bloqueo = this.bloqueo();
    if (!bloqueo) return;

    this.confirmando.set(true);
    this.errorConfirmacion.set(null);
    this.reservaService.confirmarReserva({
      token: bloqueo.token,
      nombre: this.form.nombre,
      telefono: this.form.telefono,
      email: this.form.email || undefined,
      metodoPago: this.medioSeleccionado(),
      referenciaPago: this.form.referenciaPago || undefined,
      montoPagado: this.montoAPagar()
    }).subscribe({
      next: (reserva) => {
        this.confirmando.set(false);
        this.limpiarCountdown();
        this.router.navigate(['/reserva', reserva.token]);
      },
      error: (err) => {
        this.confirmando.set(false);
        const msg = err.error?.mensaje || 'No se pudo confirmar. Intenta nuevamente.';
        this.errorConfirmacion.set(msg);
      }
    });
  }

  reiniciar() {
    this.limpiarCountdown();
    this.slotSeleccionado.set(null);
    this.bloqueo.set(null);
    this.pasoActual.set(2);
    this.cargarSlots();
  }

  volver() {
    this.limpiarCountdown();
    this.router.navigate(['/']);
  }

  private iniciarCountdown(expiresAt: string) {
    this.limpiarCountdown();
    const expires = new Date(expiresAt).getTime();
    const tick = () => {
      const remaining = Math.max(0, Math.floor((expires - Date.now()) / 1000));
      this.tiempoRestante.set(remaining);
    };
    tick();
    this.countdown = setInterval(tick, 1000);
  }

  private limpiarCountdown() {
    if (this.countdown) { clearInterval(this.countdown); this.countdown = null; }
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

  formatTiempo(segundos: number): string {
    const m = Math.floor(segundos / 60);
    const s = segundos % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  getClaseSlot(slot: DisponibilidadSlot): string {
    if (slot === this.slotSeleccionado()) return 'slot-seleccionado';
    switch (slot.estado) {
      case 'DISPONIBLE': return 'slot-disponible';
      case 'OCUPADO': return 'slot-ocupado';
      case 'BLOQUEADO': return 'slot-bloqueado';
      default: return 'slot-inactivo';
    }
  }

  getTextoSlot(slot: DisponibilidadSlot): string {
    switch (slot.estado) {
      case 'DISPONIBLE': return `$${(slot.precioPorHora / 1000).toFixed(0)}K`;
      case 'OCUPADO': return 'Ocupado';
      case 'BLOQUEADO': return 'En proceso';
      default: return 'Pasado';
    }
  }
}