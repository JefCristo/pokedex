import { Component, inject, signal, computed, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, AsyncValidatorFn } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, switchMap, first, of } from 'rxjs';
import { PokemonStore } from '../../../pokedex/state/pokemon.store';
import { TeamStore, Team } from '../../state/team.store';
import { Pokemon } from '../../../core/services/graphql.service';

@Component({
  selector: 'app-team-builder',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './team-builder.component.html',
  styleUrls: ['./team-builder.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamBuilderComponent implements OnInit {
  private fb = inject(FormBuilder);
  private teamStore = inject(TeamStore);
  private pokemonStore = inject(PokemonStore);

  allPokemon = toSignal(this.pokemonStore.items$, { initialValue: [] as Pokemon[] });
  pokemonLoading = toSignal(this.pokemonStore.loading$, { initialValue: false });

  loading = signal(false);

  uniqueNameValidator(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      if (!control.value) return of(null);
      // If control does not expose valueChanges (rare), fallback to immediate check
      const valueChanges = (control.valueChanges) ? control.valueChanges : of(control.value);
      return valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((value: string) => {
          const teams: Team[] = this.teamStore.getCurrentTeams() || [];
          const isTaken = teams.some((t: Team) => t.name.toLowerCase() === (value || '').toLowerCase().trim());
          return of(isTaken ? { nameTaken: true } : null);
        }),
        first()
      );
    };
  }

  teamForm: FormGroup = this.fb.group({
    name: [
      '',
      [Validators.required, Validators.minLength(3), Validators.maxLength(30)],
      [this.uniqueNameValidator()]
    ],
    pokemon: [[], [Validators.minLength(1), Validators.maxLength(6)]],
  });

  searchQuery = signal('');
  filteredPokemon = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const all = this.allPokemon();
    if (!query) return [] as Pokemon[];
    return all.filter((p: Pokemon) => p.name.toLowerCase().includes(query));
  });

  get selectedPokemonIds(): number[] {
    const value = this.teamForm.get('pokemon')?.value;
    return Array.isArray(value) ? value : [];
  }

  addPokemon(id: number) {
    const ids = this.selectedPokemonIds;
    console.log('[team-builder] addPokemon clicked', { id, ids });
    if (ids.includes(id) || ids.length >= 6) {
      console.log('[team-builder] addPokemon skipped', { alreadySelected: ids.includes(id), maxReached: ids.length >= 6 });
      return;
    }

    const next = [...ids, id];
    console.log('[team-builder] adding pokemon', { next });
    this.teamForm.get('pokemon')?.setValue(next, { emitEvent: true });
    this.teamForm.get('pokemon')?.markAsTouched();
  }

  onSuggestionMouseDown(event: MouseEvent) {
    // Prevent input blur before click handler runs
    event.preventDefault();
    console.log('[team-builder] suggestion mousedown');
  }

  onSuggestionClick(id: number, event: MouseEvent) {
    console.log('[team-builder] suggestion click', { id });
    this.addPokemon(id);
    event.stopPropagation();
  }

  removePokemon(id: number) {
    const ids = this.selectedPokemonIds;
    const next = ids.filter((i) => i !== id);
    console.log('[team-builder] removing pokemon', { id, ids, next });
    this.teamForm.get('pokemon')?.setValue(next, { emitEvent: true });
  }

  getPokemonById(id: number): Pokemon | undefined {
    return this.allPokemon().find((p) => p.id === id);
  }

  onSubmit() {
    if (this.teamForm.invalid) return;
    const name = this.teamForm.get('name')?.value?.trim();
    const pokemonIds = this.selectedPokemonIds;
    if (!name || pokemonIds.length === 0) return;

    this.loading.set(true);
    this.teamStore.createTeam({ name, pokemonIds }).subscribe({
      next: () => {
        this.loading.set(false);
        this.teamForm.reset({ name: '', pokemon: [] });
        this.searchQuery.set('');
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  ngOnInit(): void {
    this.pokemonStore.load(0);
    this.teamForm.get('pokemon')?.valueChanges.subscribe((value) => {
      console.log('[team-builder] pokemon control valueChanges', value);
    });
  }
}
