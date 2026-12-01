import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';
import { ReservaService } from '../../../core/services/reserva.service';
import { ConfiguracionService } from '../../../core/services/configuracion.service';
import { Reserva } from '../../../core/models/reserva.model';
import { ConfiguracionComplejo } from '../../../core/models/configuracion.model';

@Component({
  selector: 'app-confirmar-reserva',
  standalone: true,
  imports: [CommonModule, RouterLink],
  animations: [
    trigger('popIn', [
      transition(':enter', [
        style({ transform: 'scale(0.95)', opacity: 0 }),
        animate('400ms cubic-bezier(0.16, 1, 0.3, 1)', style({ transform: 'scale(1)', opacity: 1 }))
      ])
    ])
  ],
  template: `
    <div class="min-h-screen flex items-center justify-center py-10 px-4">
      @if (cargando()) {
        <div class="text-center">
          <div class="w-12 h-12 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p class="text-slate-400 text-sm">Generando pase digital de acceso...</p>
        </div>
      }

      @if (!cargando() && reserva(); as res) {
        <div class="max-w-md w-full" [@popIn]>

          <!-- Cabecera de confirmación -->
          <div class="text-center mb-6">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-3">
              <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
              Reserva Registrada
            </div>
            <h1 class="text-2xl sm:text-3xl font-black text-white tracking-tight">Ticket Digital de Partido</h1>
            <p class="text-slate-400 text-xs sm:text-sm mt-1">Presenta este código QR en portería al ingresar al complejo</p>
          </div>

          <!-- Tarjeta Pase de Abordar Deportivo -->
          <div class="bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden relative">
            <!-- Banda superior de marca -->
            <div class="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4 flex items-center justify-between">
              <div>
                <p class="text-emerald-100 text-[10px] font-bold uppercase tracking-widest">
                  {{ configuracion()?.nombreComplejo || 'Complejo Deportivo BalonCam' }}
                </p>
                <h2 class="text-white font-black text-lg tracking-tight mt-0.5">{{ res.canchaNombre }}</h2>
              </div>
              <span class="px-2.5 py-1 rounded-lg bg-slate-950/30 text-white text-xs font-mono font-bold border border-white/20">
                #{{ res.token.toUpperCase() | slice:0:8 }}
              </span>
            </div>

            <!-- Sección QR y Código -->
            <div class="p-6 flex flex-col items-center border-b border-dashed border-slate-700/80 relative">
              <!-- Muescas laterales estilo ticket -->
              <div class="w-6 h-6 rounded-full bg-[#161433] absolute -left-3 -bottom-3 border-r border-slate-700/80"></div>
              <div class="w-6 h-6 rounded-full bg-[#161433] absolute -right-3 -bottom-3 border-l border-slate-700/80"></div>

              <div class="p-3 bg-white rounded-2xl shadow-lg">
                <img [src]="urlCodigoQr()"
                     crossorigin="anonymous"
                     alt="Código QR de reserva"
                     class="w-40 h-40 object-contain" />
              </div>

              <p class="font-mono text-emerald-400 text-lg font-bold tracking-widest mt-3">
                {{ res.token.toUpperCase() | slice:0:8 }}
              </p>
              <p class="text-slate-500 text-[11px]">Validación electrónica de ingreso</p>
            </div>

            <!-- Detalles operativos del encuentro -->
            <div class="p-6 space-y-3.5 text-sm">
              <div class="grid grid-cols-2 gap-3 bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5">
                <div>
                  <p class="text-[11px] text-slate-400 uppercase tracking-wider">Fecha</p>
                  <p class="text-white font-bold text-xs sm:text-sm capitalize mt-0.5">
                    {{ res.fecha | date:'EEE d MMM yyyy':'':'es' }}
                  </p>
                </div>
                <div>
                  <p class="text-[11px] text-slate-400 uppercase tracking-wider">Horario</p>
                  <p class="text-emerald-400 font-bold text-xs sm:text-sm mt-0.5">
                    {{ formatHora(res.horaInicio) }} – {{ formatHora(res.horaFin) }}
                  </p>
                </div>
              </div>

              <div class="divide-y divide-slate-800/80 text-xs sm:text-sm">
                <div class="flex justify-between py-2.5">
                  <span class="text-slate-400">Capitán / Titular</span>
                  <span class="text-white font-semibold">{{ res.clienteNombre }}</span>
                </div>
                <div class="flex justify-between py-2.5">
                  <span class="text-slate-400">Teléfono</span>
                  <span class="text-white font-mono">{{ res.clienteTelefono }}</span>
                </div>
                <div class="flex justify-between py-2.5">
                  <span class="text-slate-400">Medio / Monto Reportado</span>
                  <span class="text-emerald-400 font-semibold">
                    {{ res.metodoPago || 'Transferencia' }} · {{ (res.montoPagado || 0) | currency:'COP':'symbol':'1.0-0' }}
                  </span>
                </div>
                <div class="flex justify-between py-2.5">
                  <span class="text-slate-400">Estado</span>
                  <span class="px-2 py-0.5 rounded text-xs font-bold"
                        [class]="res.estado === 'CONFIRMADA' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'">
                    {{ res.estado }}
                  </span>
                </div>
              </div>

              <!-- Ubicación GPS del Complejo -->
              <div class="pt-2 border-t border-slate-800">
                <p class="text-[11px] text-slate-400 uppercase tracking-wider mb-1">Ubicación del Escenario</p>
                <p class="text-xs text-slate-200 mb-3">
                  {{ configuracion()?.direccionComplejo || 'Complejo Deportivo BalonCam' }}
                </p>

                <div class="grid grid-cols-2 gap-2">
                  <a [href]="configuracion()?.urlGoogleMaps || 'https://maps.google.com'"
                     target="_blank"
                     rel="noopener noreferrer"
                     class="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors">
                    <svg class="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>Google Maps</span>
                  </a>
                  <a [href]="configuracion()?.urlWaze || 'https://waze.com/ul'"
                     target="_blank"
                     rel="noopener noreferrer"
                     class="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors">
                    <svg class="w-4 h-4 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    <span>Abrir en Waze</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Botones de Acción Comercial -->
          <div class="grid grid-cols-2 gap-3 mt-5">
            <button type="button"
                    (click)="descargarTicketPng()"
                    [disabled]="descargando()"
                    class="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/20">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>{{ descargando() ? 'Generando...' : 'Descargar Ticket' }}</span>
            </button>

            <a [href]="enlaceCompartirEquipo()"
               target="_blank"
               rel="noopener noreferrer"
               class="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all">
              <svg class="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              <span>Enviar al Equipo</span>
            </a>
          </div>

          <div class="flex gap-3 mt-3">
            <button type="button"
                    class="flex-1 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold"
                    (click)="copiarToken()">
              {{ copiado() ? '¡Código Copiado!' : 'Copiar Código de Reserva' }}
            </button>
            <a routerLink="/"
               class="flex-1 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold text-center">
              Volver al Inicio
            </a>
          </div>
        </div>
      }

      @if (!cargando() && error()) {
        <div class="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
          <h2 class="text-xl font-bold text-white">Reserva no encontrada</h2>
          <p class="text-slate-400 text-sm mt-2">{{ error() }}</p>
          <a routerLink="/" class="btn-primary inline-block mt-6 text-sm">Volver al inicio</a>
        </div>
      }
    </div>
  `,
})
export class ConfirmarReservaComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private reservaService = inject(ReservaService);
  private configService = inject(ConfiguracionService);

  reserva = signal<Reserva | null>(null);
  configuracion = signal<ConfiguracionComplejo | null>(null);
  cargando = signal(true);
  error = signal<string | null>(null);
  copiado = signal(false);
  descargando = signal(false);

  urlCodigoQr = computed(() => {
    const res = this.reserva();
    if (!res) return '';
    const payload = `BALONCAM|${res.token}|${res.canchaNombre}|${res.fecha}|${res.horaInicio}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data=${encodeURIComponent(payload)}`;
  });

  enlaceCompartirEquipo = computed(() => {
    const res = this.reserva();
    const cfg = this.configuracion();
    if (!res) return '#';
    const texto =
      `⚽ *¡Tenemos cancha confirmada!*\n` +
      `• *Lugar:* ${cfg?.nombreComplejo || 'BalonCam'}\n` +
      `• *Cancha:* ${res.canchaNombre}\n` +
      `• *Fecha:* ${res.fecha}\n` +
      `• *Hora:* ${this.formatHora(res.horaInicio)} - ${this.formatHora(res.horaFin)}\n` +
      `• *Código ingreso:* ${res.token.toUpperCase().slice(0, 8)}\n` +
      `• *Ubicación:* ${cfg?.urlGoogleMaps || cfg?.direccionComplejo || 'Consultar dirección'}`;
    return `https://wa.me/?text=${encodeURIComponent(texto)}`;
  });

  ngOnInit() {
    this.configService.obtenerPublica().subscribe({
      next: (cfg) => this.configuracion.set(cfg)
    });

    const token = this.route.snapshot.paramMap.get('token');
    if (!token) {
      this.cargando.set(false);
      this.error.set('Token inválido.');
      return;
    }
    this.reservaService.obtenerPorToken(token).subscribe({
      next: (r) => { this.reserva.set(r); this.cargando.set(false); },
      error: () => { this.error.set('No se encontró la reserva.'); this.cargando.set(false); }
    });
  }

  copiarToken() {
    const token = this.reserva()?.token;
    if (!token) return;
    navigator.clipboard.writeText(token.toUpperCase().slice(0, 8)).then(() => {
      this.copiado.set(true);
      setTimeout(() => this.copiado.set(false), 2000);
    });
  }

  async descargarTicketPng() {
    const res = this.reserva();
    const cfg = this.configuracion();
    if (!res) return;

    this.descargando.set(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 1040;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Fondo corporativo oscuro
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Cabecera esmeralda
      ctx.fillStyle = '#059669';
      ctx.fillRect(0, 0, canvas.width, 160);

      ctx.fillStyle = '#d1fae5';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText((cfg?.nombreComplejo || 'COMPLEJO DEPORTIVO BALONCAM').toUpperCase(), 48, 62);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 38px sans-serif';
      ctx.fillText(res.canchaNombre, 48, 118);

      // Cargar imagen QR
      const qrImg = new Image();
      qrImg.crossOrigin = 'anonymous';
      await new Promise<void>((resolve) => {
        qrImg.onload = () => resolve();
        qrImg.onerror = () => resolve();
        qrImg.src = this.urlCodigoQr();
      });

      // Recuadro blanco para QR
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(220, 200, 280, 280);
      if (qrImg.complete && qrImg.naturalWidth > 0) {
        ctx.drawImage(qrImg, 236, 216, 248, 248);
      }

      // Código de reserva
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 34px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`CÓDIGO: ${res.token.toUpperCase().slice(0, 8)}`, 360, 535);
      ctx.textAlign = 'left';

      // Línea divisoria
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(48, 575);
      ctx.lineTo(672, 575);
      ctx.stroke();

      // Filas de información
      const filas = [
        ['FECHA', res.fecha],
        ['HORARIO', `${this.formatHora(res.horaInicio)} - ${this.formatHora(res.horaFin)}`],
        ['TITULAR', res.clienteNombre],
        ['TELÉFONO', res.clienteTelefono],
        ['DIRECCIÓN', cfg?.direccionComplejo || 'Complejo BalonCam'],
        ['ESTADO', res.estado]
      ];

      let y = 635;
      for (const [label, valor] of filas) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(label, 48, y);

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText(String(valor).slice(0, 38), 230, y);
        y += 58;
      }

      const enlace = document.createElement('a');
      enlace.download = `Ticket-BalonCam-${res.token.toUpperCase().slice(0, 8)}.png`;
      enlace.href = canvas.toDataURL('image/png');
      enlace.click();
    } finally {
      this.descargando.set(false);
    }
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
}