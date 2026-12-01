import { Component, Input, Output, EventEmitter, inject, signal, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';
import { Cancha } from '../../../core/models/cancha.model';
import { CanchaService } from '../../../core/services/cancha.service';

@Component({
  selector: 'app-ficha-cancha-modal',
  standalone: true,
  imports: [CommonModule],
  animations: [
    trigger('backdrop', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease-out', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('150ms ease-in', style({ opacity: 0 }))
      ])
    ]),
    trigger('panel', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(16px) scale(0.98)' }),
        animate('250ms cubic-bezier(0.16, 1, 0.3, 1)', style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
      ])
    ])
  ],
  template: `
    @if (cancha) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
           [@backdrop]
           (click)="cerrar.emit()">

        <div class="relative w-full max-w-3xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
             [@panel]
             (click)="$event.stopPropagation()">

          <!-- Barra superior corporativa -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/95">
            <div class="flex items-center gap-3">
              <span class="px-2.5 py-1 rounded-md text-xs font-semibold tracking-wide uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {{ formatearTipo(cancha.tipo) }}
              </span>
              <h3 class="text-lg font-bold text-white tracking-tight">{{ cancha.nombre }}</h3>
            </div>
            <button type="button"
                    (click)="cerrar.emit()"
                    class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    aria-label="Cerrar ficha">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Cuerpo con scroll -->
          <div class="overflow-y-auto p-6 space-y-6">

            <!-- Galería de fotografías -->
            <div class="space-y-3">
              <div class="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                @if (fotosResueltas().length > 0) {
                  <img [src]="fotosResueltas()[fotoActiva()]"
                       [alt]="cancha.nombre"
                       class="w-full h-full object-cover transition-all duration-300" />

                  @if (fotosResueltas().length > 1) {
                    <button type="button"
                            (click)="anteriorFoto()"
                            class="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/75 hover:bg-slate-900 text-white border border-white/15 flex items-center justify-center transition-all">
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button type="button"
                            (click)="siguienteFoto()"
                            class="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/75 hover:bg-slate-900 text-white border border-white/15 flex items-center justify-center transition-all">
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                    <div class="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-slate-950/80 text-xs font-medium text-slate-200 border border-white/10">
                      {{ fotoActiva() + 1 }} / {{ fotosResueltas().length }}
                    </div>
                  }
                } @else {
                  <div class="w-full h-full flex flex-col items-center justify-center text-slate-500 p-6 text-center bg-gradient-to-br from-slate-900 to-slate-950">
                    <svg class="w-12 h-12 mb-2 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                    </svg>
                    <p class="text-sm font-medium text-slate-400">Sin fotografías registradas aún</p>
                    <p class="text-xs text-slate-500 mt-0.5">El administrador puede cargar imágenes desde el panel de gestión</p>
                  </div>
                }
              </div>

              <!-- Miniaturas -->
              @if (fotosResueltas().length > 1) {
                <div class="flex gap-2 overflow-x-auto pb-1">
                  @for (foto of fotosResueltas(); track $index) {
                    <button type="button"
                            (click)="fotoActiva.set($index)"
                            class="relative w-20 h-14 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all"
                            [class]="fotoActiva() === $index ? 'border-emerald-500 ring-2 ring-emerald-500/30' : 'border-slate-800 opacity-60 hover:opacity-100'">
                      <img [src]="foto" alt="Miniatura" class="w-full h-full object-cover" />
                    </button>
                  }
                </div>
              }
            </div>

            <!-- Descripción -->
            <div>
              <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Descripción del Escenario</h4>
              <p class="text-slate-200 text-sm leading-relaxed">
                {{ cancha.descripcion || 'Escenario deportivo acondicionado para encuentros competitivos y recreativos.' }}
              </p>
            </div>

            <!-- Especificaciones Técnicas Grid -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <p class="text-xs text-slate-400 font-medium">Superficie</p>
                <p class="text-sm font-semibold text-white mt-1">{{ cancha.tipoSuperficie || 'Grama Sintética Certificada' }}</p>
              </div>
              <div class="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <p class="text-xs text-slate-400 font-medium">Dimensiones</p>
                <p class="text-sm font-semibold text-white mt-1">{{ cancha.dimensiones || 'Estándar Reglamentario' }}</p>
              </div>
              <div class="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <p class="text-xs text-slate-400 font-medium">Iluminación</p>
                <p class="text-sm font-semibold text-white mt-1">{{ cancha.iluminacion || 'Reflectores LED Nocturnos' }}</p>
              </div>
            </div>

            <!-- Amenidades -->
            @if (cancha.amenidades && cancha.amenidades.length > 0) {
              <div>
                <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">Servicios e Instalaciones</h4>
                <div class="flex flex-wrap gap-2">
                  @for (item of cancha.amenidades; track item) {
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700">
                      <svg class="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      {{ item }}
                    </span>
                  }
                </div>
              </div>
            }
          </div>

          <!-- Footer fijo de conversión -->
          <div class="px-6 py-4 border-t border-slate-800 bg-slate-950/90 flex items-center justify-between gap-4">
            <div>
              <p class="text-xs text-slate-400">Tarifa por hora</p>
              <p class="text-xl font-bold text-emerald-400">
                {{ cancha.precioPorHora | currency:'COP':'symbol':'1.0-0' }}
              </p>
            </div>
            <button type="button"
                    (click)="reservar.emit(cancha)"
                    [disabled]="cancha.estado !== 'ACTIVA'"
                    class="px-6 py-2.5 rounded-xl font-semibold text-sm bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2">
              <span>Reservar esta cancha</span>
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class FichaCanchaModalComponent implements OnChanges {
  @Input() cancha: Cancha | null = null;
  @Output() cerrar = new EventEmitter<void>();
  @Output() reservar = new EventEmitter<Cancha>();

  private canchaService = inject(CanchaService);

  fotoActiva = signal(0);
  fotosResueltas = signal<string[]>([]);

  ngOnChanges() {
    this.fotoActiva.set(0);
    if (this.cancha?.fotos) {
      this.fotosResueltas.set(this.cancha.fotos.map(f => this.canchaService.resolverUrlImagen(f)));
    } else {
      this.fotosResueltas.set([]);
    }
  }

  anteriorFoto() {
    const total = this.fotosResueltas().length;
    if (total <= 1) return;
    this.fotoActiva.update(i => (i - 1 + total) % total);
  }

  siguienteFoto() {
    const total = this.fotosResueltas().length;
    if (total <= 1) return;
    this.fotoActiva.update(i => (i + 1) % total);
  }

  formatearTipo(tipo: string): string {
    switch (tipo) {
      case 'FUTBOL_11': return 'Fútbol 11';
      case 'FUTBOL_10': return 'Fútbol 10';
      default: return 'Fútbol 5';
    }
  }
}