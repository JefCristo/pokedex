import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, map, distinctUntilChanged, shareReplay } from 'rxjs';
import { GraphqlService, Pokemon } from '../../core/services/graphql.service';

interface PokemonState {
  items: Pokemon[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  nextOffset: number | null;
  sortField: 'id' | 'name' | 'hp' | 'attack' | 'defense' | 'special-attack' | 'special-defense' | 'speed' | 'total';
  sortDirection: 'asc' | 'desc';
  pageSize: 10 | 25 | 50;
  currentPage: number;
  searchQuery: string;
  selectedType: string | null;
}

@Injectable({ providedIn: 'root' })
export class PokemonStore {
  private graphql = inject(GraphqlService);

  private state = new BehaviorSubject<PokemonState>({
    items: [],
    loading: false,
    error: null,
    totalCount: 0,
    nextOffset: null,
    sortField: 'id',
    sortDirection: 'asc',
    pageSize: 10,
    currentPage: 0,
    searchQuery: '',
    selectedType: null,
  });

  // Selectors
  readonly items$ = this.state.pipe(map(s => s.items), shareReplay(1));
  readonly loading$ = this.state.pipe(map(s => s.loading), distinctUntilChanged());
  readonly error$ = this.state.pipe(map(s => s.error), distinctUntilChanged());
  readonly sortField$ = this.state.pipe(map(s => s.sortField), distinctUntilChanged());
  readonly sortDirection$ = this.state.pipe(map(s => s.sortDirection), distinctUntilChanged());
  readonly pageSize$ = this.state.pipe(map(s => s.pageSize), distinctUntilChanged());
  readonly currentPage$ = this.state.pipe(map(s => s.currentPage), distinctUntilChanged());
  readonly searchQuery$ = this.state.pipe(map(s => s.searchQuery), distinctUntilChanged());
  readonly selectedType$ = this.state.pipe(map(s => s.selectedType), distinctUntilChanged());

  readonly allTypes$ = this.items$.pipe(
    map(items => {
      const types = new Set<string>();
      items.forEach(p => p.types.forEach(t => types.add(t)));
      return Array.from(types).sort();
    })
  );

  readonly displayedItems$: Observable<Pokemon[]> = combineLatest([
    this.items$,
    this.searchQuery$,
    this.selectedType$,
    this.sortField$,
    this.sortDirection$,
    this.pageSize$,
    this.currentPage$,
  ]).pipe(
    map(([items, searchQuery, selectedType, sortField, sortDirection, pageSize, currentPage]) => {
      let filtered = items;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        filtered = filtered.filter(p => p.name.toLowerCase().includes(q));
      }
      if (selectedType) {
        filtered = filtered.filter(p => p.types.includes(selectedType));
      }

      const sorted = [...filtered].sort((a, b) => {
        let aVal: any, bVal: any;
        if (sortField === 'id') { aVal = a.id; bVal = b.id; }
        else if (sortField === 'name') { aVal = a.name; bVal = b.name; }
        else if (['hp', 'attack', 'defense', 'special-attack', 'special-defense', 'speed'].includes(sortField)) {
          const statMap: Record<string, number> = { 'hp': 0, 'attack': 1, 'defense': 2, 'special-attack': 3, 'special-defense': 4, 'speed': 5 };
          const idx = statMap[sortField];
          aVal = a.stats[idx]?.baseStat ?? 0;
          bVal = b.stats[idx]?.baseStat ?? 0;
        } else if (sortField === 'total') {
          aVal = a.stats.reduce((sum, s) => sum + s.baseStat, 0);
          bVal = b.stats.reduce((sum, s) => sum + s.baseStat, 0);
        } else { aVal = 0; bVal = 0; }
        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });

      const start = currentPage * pageSize;
      const end = start + pageSize;
      return sorted.slice(start, end);
    }),
    shareReplay(1)
  );

  readonly totalPages$: Observable<number> = combineLatest([
    this.items$,
    this.searchQuery$,
    this.selectedType$,
    this.pageSize$
  ]).pipe(
    map(([items, searchQuery, selectedType, pageSize]) => {
      let filtered = items;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        filtered = filtered.filter(p => p.name.toLowerCase().includes(q));
      }
      if (selectedType) {
        filtered = filtered.filter(p => p.types.includes(selectedType));
      }
      return Math.ceil(filtered.length / pageSize);
    })
  );

  // Actions
  load(offset: number = 0): void {
    this.state.next({ ...this.state.value, loading: true, error: null });
    this.graphql.getPokemonList(50, offset).subscribe({
      next: (items) => {
        this.state.next({
          ...this.state.value,
          items,
          loading: false,
          error: null,
          totalCount: items.length,
          nextOffset: items.length > 0 ? offset + 50 : null
        });
      },
      error: (err) => {
        console.error('Store error:', err);
        this.state.next({
          ...this.state.value,
          loading: false,
          error: err.message || 'Failed to load Pokemon. Please retry.'
        });
      }
    });
  }

  setSort(field: string): void {
    const current = this.state.value;
    const newDirection = current.sortField === field && current.sortDirection === 'asc' ? 'desc' : 'asc';
    this.state.next({ ...current, sortField: field as any, sortDirection: newDirection });
  }

  setPageSize(size: 10 | 25 | 50): void {
    this.state.next({ ...this.state.value, pageSize: size, currentPage: 0 });
  }

  setPage(page: number): void {
    const total = Math.ceil(this.state.value.items.length / this.state.value.pageSize);
    if (page >= 0 && page < total) {
      this.state.next({ ...this.state.value, currentPage: page });
    }
  }

  setSearch(query: string): void {
    this.state.next({ ...this.state.value, searchQuery: query, currentPage: 0 });
  }

  setTypeFilter(type: string | null): void {
    this.state.next({ ...this.state.value, selectedType: type, currentPage: 0 });
  }

  getTotal(stats: { baseStat: number }[]): number {
    return stats.reduce((sum, s) => sum + s.baseStat, 0);
  }
}
