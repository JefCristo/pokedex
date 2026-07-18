// src/app/pokedex/pokedex.page.ts
import { Component, inject, OnInit, ChangeDetectionStrategy, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PokemonStore } from './state/pokemon.store';
import { toSignal } from '@angular/core/rxjs-interop';
import { PokemonDetailComponent } from './components/pokemon-detail/pokemon-detail.component';

@Component({
  selector: 'app-pokedex-page',
  standalone: true,
  imports: [CommonModule, PokemonDetailComponent],
  templateUrl: './pokedex.page.html',
  styleUrls: ['./pokedex.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PokedexPage implements OnInit {
  store = inject(PokemonStore);

  items = toSignal(this.store.displayedItems$, { initialValue: [] });
  loading = toSignal(this.store.loading$, { initialValue: false });
  error = toSignal(this.store.error$, { initialValue: null });
  sortField = toSignal(this.store.sortField$, { initialValue: 'id' });
  sortDirection = toSignal(this.store.sortDirection$, { initialValue: 'asc' });
  pageSize = toSignal(this.store.pageSize$, { initialValue: 10 });
  currentPage = toSignal(this.store.currentPage$, { initialValue: 0 });
  totalPages = toSignal(this.store.totalPages$, { initialValue: 0 });
  allTypes = toSignal(this.store.allTypes$, { initialValue: [] });

  selectedPokemonId = signal<number | null>(null);
  isDetailOpen = signal(false);

  constructor() {
    // Debug: log available types when they change
    effect(() => {
      console.log('📋 Available types:', this.allTypes());
    });
  }

  ngOnInit(): void {
    this.store.load(0);
  }

  retry(): void {
    this.store.load(0);
  }

  sortBy(field: string): void {
    this.store.setSort(field);
  }

  setPageSize(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setPageSize(Number(select.value) as 10 | 25 | 50);
  }

  goToPage(page: number): void {
    this.store.setPage(page);
  }

  getTotal(stats: { baseStat: number }[]): number {
    return this.store.getTotal(stats);
  }

  // ✅ New method for type filter dropdown
  onTypeFilterChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const value = select.value || null;
    console.log('🔍 Type filter changed to:', value);
    this.store.setTypeFilter(value);
  }
}