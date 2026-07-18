import { Component, inject, ChangeDetectionStrategy, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TeamStore, Team } from '../../state/team.store';
import { PokemonStore } from '../../../pokedex/state/pokemon.store';
import { Pokemon } from '../../../core/services/graphql.service';

@Component({
  selector: 'app-team-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './team-list.component.html',
  styleUrls: ['./team-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamListComponent implements OnInit {
  teamStore: TeamStore = inject(TeamStore);
  private pokemonStore: PokemonStore = inject(PokemonStore);

  selectedTeamId = signal<string | null>(localStorage.getItem('selectedTeamId') || null);

  private persistSelection = effect(() => {
    const id = this.selectedTeamId();
    if (id) {
      localStorage.setItem('selectedTeamId', id);
    } else {
      localStorage.removeItem('selectedTeamId');
    }
  });

  // No explicit generics – inference works with `as` cast on initialValue
  teams = toSignal(this.teamStore.teams$, { initialValue: [] as Team[] });
  loading = toSignal(this.teamStore.loading$, { initialValue: false });
  error = toSignal(this.teamStore.error$, { initialValue: null });
  allPokemon = toSignal(this.pokemonStore.items$, { initialValue: [] as Pokemon[] });

  getPokemonById(id: number): Pokemon | undefined {
    return this.allPokemon().find((p: Pokemon) => p.id === id);
  }

  getTypeDistribution(team: Team): string {
    const types = new Set<string>();
    team.pokemonIds.forEach((id: number) => {
      const p = this.getPokemonById(id);
      if (p) p.types.forEach((t: string) => types.add(t));
    });
    return Array.from(types).join(', ');
  }

  deleteTeam(id: string): void {
    if (confirm('Delete this team?')) {
      this.teamStore.deleteTeam(id).subscribe();
    }
  }

  selectTeam(id: string): void {
    this.selectedTeamId.set(id);
  }

  ngOnInit(): void {
    this.teamStore.loadTeams();
  }
}
