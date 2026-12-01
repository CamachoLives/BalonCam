import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';
import { CampoVisualComponent } from '../campo/campo-visual/campo-visual.component';
import { FichaCanchaModalComponent } from '../campo/ficha-cancha-modal/ficha-cancha-modal.component';
import { Cancha } from '../../core/models/cancha.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, CampoVisualComponent, FichaCanchaModalComponent],
  animations: [
    trigger('slideUp', [
      transition(':enter', [
        style({ transform: 'translateY(30px)', opacity: 0 }),
        animate('500ms 100ms ease-out', style({ transform: 'translateY(0)', opacity: 1 }))
      ])
    ])
  ],
  template: `
    <div class="min-h-screen">
      <section class="relative pt-10 pb-16 px-4 sm:px-6 overflow-hidden">
        <div class="absolute inset-0 overflow-hidden pointer-events-none">
          <div class="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"></div>
          <div class="absolute -bottom-40 -left-40 w-96 h-96 bg-slate-500/10 rounded-full blur-3xl"></div>
        </div>

        <div class="max-w-7xl mx-auto relative">
          <!-- Hero empresarial -->
          <div class="text-center mb-10" [@slideUp]>
            <span class="inline-flex items-center gap-2 bg-emerald-500/15 text-emerald-400 text-xs font-semibold uppercase tracking-wider px-4 py-1.5 rounded-full mb-4 border border-emerald-500/30">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Disponibilidad en tiempo real
            </span>
            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
              Tu Cancha,
              <span class="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                Tu Momento
              </span>
            </h1>
            <p class="text-slate-300/80 text-base sm:text-lg mt-4 max-w-xl mx-auto">
              Consulta disponibilidad en vivo, inspecciona las instalaciones y asegura tu horario en segundos sin llamadas.
            </p>
            <div class="flex flex-wrap gap-3 justify-center mt-7">
              <button class="btn-primary text-sm sm:text-base" (click)="irAReservar()">
                Reservar Ahora
              </button>
              <button class="btn-secondary text-sm sm:text-base" (click)="scrollAlMapa()">
                Explorar Canchas
              </button>
            </div>
          </div>

          <!-- Stats rápidas -->
          <div class="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-10">
            @for (stat of stats; track stat.label) {
              <div class="card text-center py-4" [@slideUp]>
                <p class="text-2xl font-black text-emerald-400">{{ stat.value }}</p>
                <p class="text-slate-400 text-xs font-medium mt-0.5">{{ stat.label }}</p>
              </div>
            }
          </div>

          <!-- Selector de fecha -->
          <div class="card max-w-sm mx-auto mb-8" id="mapa">
            <label class="text-slate-300 text-xs font-semibold uppercase tracking-wider block mb-2">
              Fecha de juego
            </label>
            <input type="date"
                   class="input-field"
                   [value]="fechaSeleccionada()"
                   [min]="hoy"
                   (change)="cambiarFecha($event)" />
          </div>

          <!-- Mapa de canchas -->
          <div class="max-w-4xl mx-auto">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h2 class="text-xl font-bold text-white tracking-tight">Mapa Interactivo del Complejo</h2>
                <p class="text-xs text-slate-400">Haz clic en "Ficha" para ver fotos o selecciona una cancha para agendar</p>
              </div>
              <span class="text-slate-300 text-sm font-medium capitalize">
                {{ fechaSeleccionada() | date:'EEEE d MMM':'':'es' }}
              </span>
            </div>

            <app-campo-visual
              [fecha]="fechaSeleccionada()"
              (canchaSeleccionada)="onCanchaSeleccionada($event)"
              (verFichaCancha)="canchaEnModal.set($event)" />
          </div>
        </div>
      </section>

      <!-- Modal Ficha Técnica y Galería -->
      <app-ficha-cancha-modal
        [cancha]="canchaEnModal()"
        (cerrar)="canchaEnModal.set(null)"
        (reservar)="reservarDesdeModal($event)" />
    </div>
  `,
})
export class HomeComponent {
  private router = inject(Router);

  fechaSeleccionada = signal<string>(new Date().toISOString().split('T')[0]);
  canchaEnModal = signal<Cancha | null>(null);
  hoy = new Date().toISOString().split('T')[0];

  stats = [
    { value: '4', label: 'Escenarios' },
    { value: '17h', label: 'Operación Diaria' },
    { value: '100%', label: 'En Tiempo Real' },
  ];

  cambiarFecha(event: Event) {
    const input = event.target as HTMLInputElement;
    this.fechaSeleccionada.set(input.value);
  }

  onCanchaSeleccionada(evt: { cancha: Cancha; fecha: string }) {
    this.router.navigate(['/reservar'], {
      queryParams: { canchaId: evt.cancha.id, fecha: evt.fecha }
    });
  }

  reservarDesdeModal(cancha: Cancha) {
    this.canchaEnModal.set(null);
    this.router.navigate(['/reservar'], {
      queryParams: { canchaId: cancha.id, fecha: this.fechaSeleccionada() }
    });
  }

  irAReservar() {
    this.router.navigate(['/reservar']);
  }

  scrollAlMapa() {
    document.getElementById('mapa')?.scrollIntoView({ behavior: 'smooth' });
  }
}