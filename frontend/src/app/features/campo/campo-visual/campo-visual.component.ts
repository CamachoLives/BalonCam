import { Component, OnInit, Input, Output, EventEmitter, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, state, style, animate, transition } from '@angular/animations';
import { Cancha } from '../../../core/models/cancha.model';
import { DisponibilidadSlot } from '../../../core/models/reserva.model';
import { CanchaService } from '../../../core/services/cancha.service';

export interface CanchaConEstado {
  cancha: Cancha;
  slots: DisponibilidadSlot[];
  estadoGeneral: 'disponible' | 'parcial' | 'ocupada' | 'inactiva';
  slotSeleccionado?: DisponibilidadSlot;
}

@Component({
  selector: 'app-campo-visual',
  standalone: true,
  imports: [CommonModule],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.95)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ]),
    trigger('pulseGlow', [
      state('disponible', style({ boxShadow: '0 0 20px rgba(52, 211, 153, 0.35)' })),
      state('ocupada', style({ boxShadow: '0 0 15px rgba(251, 146, 60, 0.25)' })),
      state('inactiva', style({ boxShadow: 'none' })),
      transition('* => *', animate('500ms ease'))
    ])
  ],
  template: `
    <div class="relative w-full" [@fadeIn]>
      <!-- Leyenda empresarial -->
      <div class="flex flex-wrap gap-5 mb-6 justify-center">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20"></span>
          <span class="text-xs font-medium text-slate-300">Disponible</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full bg-amber-500 ring-4 ring-amber-500/20"></span>
          <span class="text-xs font-medium text-slate-300">Ocupación Parcial</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full bg-orange-500 ring-4 ring-orange-500/20"></span>
          <span class="text-xs font-medium text-slate-300">Sin Cupos</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full bg-slate-500"></span>
          <span class="text-xs font-medium text-slate-300">Fuera de Servicio</span>
        </div>
      </div>

      <!-- Campo principal: Fútbol 11 -->
      @if (canchaPrincipal()) {
        <div class="relative w-full rounded-2xl overflow-hidden shadow-2xl border border-slate-700/80"
             style="aspect-ratio: 1.9/1; min-height: 260px;">

          <div class="campo-grass absolute inset-0 flex items-center justify-center">
            <!-- Líneas reglamentarias -->
            <div class="absolute inset-0 opacity-20 pointer-events-none">
              <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full border-2 border-white"></div>
              <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full"></div>
              <div class="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white"></div>
              <div class="absolute top-1/4 left-0 h-1/2 w-1/4 border-r-2 border-white"></div>
              <div class="absolute top-1/4 right-0 h-1/2 w-1/4 border-l-2 border-white"></div>
            </div>

            <!-- Cabecera flotante campo completo -->
            <div class="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none">
              <div class="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl px-3.5 py-2 pointer-events-auto">
                <p class="text-white text-xs font-bold uppercase tracking-wider">
                  {{ canchaPrincipal()!.nombre }}
                </p>
                <p class="text-emerald-400 text-xs font-medium">
                  Fútbol 11 · {{ canchaPrincipal()!.precioPorHora | currency:'COP':'symbol':'1.0-0' }}/hr
                </p>
              </div>

              <button type="button"
                      (click)="abrirFicha($event, canchaPrincipal()!)"
                      class="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/85 hover:bg-slate-900 text-slate-200 hover:text-white border border-white/15 text-xs font-semibold backdrop-blur-md transition-all shadow-lg">
                <svg class="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>Ver Ficha ({{ canchaPrincipal()!.fotos?.length || 0 }})</span>
              </button>
            </div>

            <!-- Subcanchas de fútbol 5 -->
            @if (tieneSubcanchas()) {
              <div class="absolute inset-0 flex flex-col sm:flex-row gap-2 p-3 pt-16 z-10">
                @for (item of subcanchasConEstado(); track item.cancha.id) {
                  <div class="flex-1 rounded-xl cursor-pointer transition-all duration-300 relative overflow-hidden group border"
                       [@pulseGlow]="item.estadoGeneral"
                       [class]="getClaseSubcancha(item)"
                       (click)="seleccionarSubcancha(item)"
                       (mouseenter)="hoveredCancha = item.cancha.id"
                       (mouseleave)="hoveredCancha = null">

                    <!-- Botón superior derecho de Ficha Visual -->
                    <button type="button"
                            (click)="abrirFicha($event, item.cancha)"
                            title="Ver fotos y especificaciones"
                            class="absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950/75 hover:bg-slate-900 text-slate-200 hover:text-white border border-white/15 text-[11px] font-medium backdrop-blur-sm transition-all">
                      <svg class="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <span>Ficha</span>
                    </button>

                    <!-- Contenido del slot -->
                    <div class="absolute inset-0 flex flex-col items-center justify-center p-3">
                      <span class="w-2.5 h-2.5 rounded-full mb-2" [class]="getPuntoEstadoSubcancha(item)"></span>
                      <p class="text-white font-bold text-base text-center leading-tight">
                        {{ item.cancha.nombre }}
                      </p>
                      <p class="text-slate-300 text-xs text-center mt-0.5 font-medium">Fútbol 5</p>

                      <div class="mt-2.5 px-2.5 py-0.5 rounded-md text-xs font-semibold"
                           [class]="getBadgeClaseSubcancha(item)">
                        {{ getTextoEstadoSubcancha(item) }}
                      </div>

                      <p class="text-slate-200 font-semibold text-xs mt-1.5">
                        {{ item.cancha.precioPorHora | currency:'COP':'symbol':'1.0-0' }}/hr
                      </p>
                    </div>

                    @if (hoveredCancha === item.cancha.id && item.estadoGeneral !== 'inactiva') {
                      <div class="absolute inset-x-0 bottom-0 bg-slate-950/70 py-1.5 flex items-center justify-center backdrop-blur-xs" [@fadeIn]>
                        <span class="text-emerald-300 text-xs font-semibold tracking-wide">
                          Seleccionar horario →
                        </span>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>
        </div>
      }

      <!-- Loading state -->
      @if (!canchaPrincipal() && !error()) {
        <div class="w-full rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-center"
             style="aspect-ratio: 1.9/1; min-height: 240px;">
          <div class="text-center">
            <div class="w-10 h-10 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto mb-3"></div>
            <p class="text-slate-400 text-sm">Sincronizando disponibilidad en tiempo real...</p>
          </div>
        </div>
      }

      @if (error()) {
        <div class="w-full rounded-2xl bg-rose-950/30 border border-rose-500/30 flex items-center justify-center p-8"
             style="min-height: 200px;">
          <div class="text-center">
            <p class="text-rose-300 font-medium text-sm">{{ error() }}</p>
            <button class="btn-secondary mt-4 text-xs" (click)="cargar()">Reintentar conexión</button>
          </div>
        </div>
      }
    </div>
  `,
})
export class CampoVisualComponent implements OnInit {
  @Input() fecha: string = new Date().toISOString().split('T')[0];
  @Output() canchaSeleccionada = new EventEmitter<{ cancha: Cancha; fecha: string }>();
  @Output() verFichaCancha = new EventEmitter<Cancha>();

  private canchaService = inject(CanchaService);

  canchas = signal<Cancha[]>([]);
  disponibilidad = signal<Record<number, DisponibilidadSlot[]>>({});
  error = signal<string | null>(null);
  hoveredCancha: number | null = null;

  canchaPrincipal = computed(() => this.canchas().find(c => !c.canchaPadre) ?? null);
  subcanchas = computed(() => this.canchas().filter(c => !!c.canchaPadre));
  tieneSubcanchas = computed(() => this.subcanchas().length > 0);

  subcanchasConEstado = computed<CanchaConEstado[]>(() => {
    return this.subcanchas().map(cancha => {
      const slots = this.disponibilidad()[cancha.id] ?? [];
      return {
        cancha,
        slots,
        estadoGeneral: this.calcularEstadoGeneral(slots, cancha.estado)
      };
    });
  });

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.error.set(null);
    this.canchaService.listarTodas().subscribe({
      next: (canchas) => {
        this.canchas.set(canchas);
        this.cargarDisponibilidad();
      },
      error: (err) => {
        this.error.set('No se pudo conectar con el servidor de reservas.');
        console.error(err);
      }
    });
  }

  cargarDisponibilidad() {
    this.canchaService.obtenerDisponibilidadTodas(this.fecha).subscribe({
      next: (disp) => this.disponibilidad.set(disp),
      error: () => {}
    });
  }

  private calcularEstadoGeneral(slots: DisponibilidadSlot[], estado: string): CanchaConEstado['estadoGeneral'] {
    if (estado !== 'ACTIVA') return 'inactiva';
    if (slots.length === 0) return 'disponible';
    const disponibles = slots.filter(s => s.estado === 'DISPONIBLE').length;
    const total = slots.length;
    if (disponibles === 0) return 'ocupada';
    if (disponibles < total) return 'parcial';
    return 'disponible';
  }

  getClaseSubcancha(item: CanchaConEstado): string {
    const base = 'shadow-xl backdrop-blur-xs';
    switch (item.estadoGeneral) {
      case 'disponible': return `${base} bg-slate-950/65 border-emerald-500/60 hover:bg-slate-900/75 hover:border-emerald-400`;
      case 'parcial': return `${base} bg-slate-950/65 border-amber-500/60 hover:bg-slate-900/75 hover:border-amber-400`;
      case 'ocupada': return `${base} bg-slate-950/75 border-orange-500/50`;
      case 'inactiva': return `${base} bg-slate-950/85 border-slate-700 cursor-not-allowed opacity-65`;
    }
  }

  getBadgeClaseSubcancha(item: CanchaConEstado): string {
    switch (item.estadoGeneral) {
      case 'disponible': return 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
      case 'parcial': return 'bg-amber-500/20 text-amber-300 border border-amber-500/30';
      case 'ocupada': return 'bg-orange-500/20 text-orange-300 border border-orange-500/30';
      case 'inactiva': return 'bg-slate-800 text-slate-400 border border-slate-700';
    }
  }

  getPuntoEstadoSubcancha(item: CanchaConEstado): string {
    switch (item.estadoGeneral) {
      case 'disponible': return 'bg-emerald-400 shadow-sm shadow-emerald-400';
      case 'parcial': return 'bg-amber-400 shadow-sm shadow-amber-400';
      case 'ocupada': return 'bg-orange-400';
      case 'inactiva': return 'bg-slate-500';
    }
  }

  getTextoEstadoSubcancha(item: CanchaConEstado): string {
    const disp = item.slots.filter(s => s.estado === 'DISPONIBLE').length;
    switch (item.estadoGeneral) {
      case 'disponible':
      case 'parcial': return `${disp} horarios libres`;
      case 'ocupada': return 'Sin horarios';
      case 'inactiva': return 'Mantenimiento';
    }
  }

  abrirFicha(event: Event, cancha: Cancha) {
    event.stopPropagation();
    this.verFichaCancha.emit(cancha);
  }

  seleccionarSubcancha(item: CanchaConEstado) {
    if (item.estadoGeneral === 'inactiva') return;
    this.canchaSeleccionada.emit({ cancha: item.cancha, fecha: this.fecha });
  }
}