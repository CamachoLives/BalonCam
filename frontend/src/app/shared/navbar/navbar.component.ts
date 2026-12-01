import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="fixed top-0 left-0 right-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <!-- Logo -->
          <a routerLink="/" class="flex items-center gap-3 group">
            <div class="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-600/20 group-hover:bg-emerald-500 transition-colors">
              <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="9" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 7l3 2.5-1 3.5h-4l-1-3.5L12 7z" />
              </svg>
            </div>
            <span class="font-bold text-xl text-white tracking-tight">
              Balon<span class="text-emerald-400">Cam</span>
            </span>
          </a>

          <!-- Nav links -->
          <div class="hidden md:flex items-center gap-8">
            <a routerLink="/" routerLinkActive="text-emerald-400 font-semibold"
               [routerLinkActiveOptions]="{exact: true}"
               class="text-slate-300 hover:text-white transition-colors text-sm font-medium">
              Inicio
            </a>
            <a routerLink="/reservar" routerLinkActive="text-emerald-400 font-semibold"
               class="text-slate-300 hover:text-white transition-colors text-sm font-medium">
              Reservar
            </a>
            <a routerLink="/admin" routerLinkActive="text-emerald-400 font-semibold"
               class="text-slate-400 hover:text-white transition-colors text-xs font-medium uppercase tracking-wider">
              Administración
            </a>
          </div>

          <!-- CTA button -->
          <div class="flex items-center gap-3">
            <a routerLink="/admin" class="md:hidden text-xs text-slate-400 hover:text-white px-2 py-1">
              Admin
            </a>
            <a routerLink="/reservar"
               class="btn-primary text-sm py-2 px-4 shadow-emerald-600/20">
              Reservar Cancha
            </a>
          </div>
        </div>
      </div>
    </nav>
    <div class="h-16"></div>
  `,
})
export class NavbarComponent {}