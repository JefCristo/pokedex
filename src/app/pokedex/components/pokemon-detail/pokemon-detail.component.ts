import { Component, input, output, inject, signal, ChangeDetectionStrategy, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GraphqlService } from '../../../core/services/graphql.service';
import { NgxEchartsModule } from 'ngx-echarts';

@Component({
  selector: 'app-pokemon-detail',
  standalone: true,
  imports: [CommonModule, NgxEchartsModule],
  templateUrl: './pokemon-detail.component.html',
  styleUrls: ['./pokemon-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PokemonDetailComponent {
  private graphql = inject(GraphqlService);

  pokemonId = input<number | null>(null);
  isOpen = input(false);
  close = output<void>();

  loading = signal(false);
  error = signal<string | null>(null);
  pokemon = signal<any | null>(null);
  chartOptions = signal<any>({});

  constructor() {
    effect(() => {
      const id = this.pokemonId();
      if (id && this.isOpen()) {
        this.loadPokemon(id);
      }
    });
  }

  loadPokemon(id: number) {
    this.loading.set(true);
    this.error.set(null);
    this.graphql.getPokemonDetails(id).subscribe({
      next: (result: any) => {
        const data = result.data.pokemon_v2_pokemon[0];
        if (!data) {
          this.error.set('Pokémon not found');
          this.loading.set(false);
          return;
        }
        const stats = data.pokemon_v2_pokemonstats.map((s: any) => ({
          name: s.pokemon_v2_stat.name,
          value: s.base_stat
        }));
        this.pokemon.set(data);
        this.chartOptions.set({
          radar: {
            indicator: stats.map((s: any) => ({
              name: s.name.toUpperCase(),
              max: 150
            })),
            shape: 'polygon',
          },
          series: [{
            type: 'radar',
            data: [{
              value: stats.map((s: any) => s.value),
              name: data.name,
              areaStyle: { color: 'rgba(77, 107, 254, 0.3)' },
              lineStyle: { color: '#4d6bfe' },
              itemStyle: { color: '#4d6bfe' }
            }],
            symbol: 'circle',
            symbolSize: 6
          }],
          tooltip: { trigger: 'item' }
        });
        this.loading.set(false);
      },
      error: (err: any) => {
        this.error.set('Failed to load Pokémon details');
        this.loading.set(false);
        console.error(err);
      }
    });
  }

  getSprite(): string {
    const p = this.pokemon();
    if (!p) return '';
    const sprites = p.pokemon_v2_pokemonsprites?.[0]?.sprites;
    if (!sprites) return '';
    if (typeof sprites === 'string') {
      try { return JSON.parse(sprites).front_default || ''; } catch { return ''; }
    }
    return sprites.front_default || '';
  }

  getTypes(): string[] {
    const p = this.pokemon();
    if (!p) return [];
    return p.pokemon_v2_pokemontypes?.map((t: any) => t.pokemon_v2_type.name) || [];
  }

  onClose() {
    this.close.emit();
  }
}
