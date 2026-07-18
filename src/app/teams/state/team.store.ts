// src/app/teams/state/team.store.ts
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, map, catchError, throwError, shareReplay } from 'rxjs';
import { Apollo } from 'apollo-angular';
import { gql } from '@apollo/client/core';

export interface Team {
  id: string;
  name: string;
  pokemonIds: number[];
}

interface TeamState {
  teams: Team[];
  loading: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class TeamStore {
  private apollo = inject(Apollo);

  private state = new BehaviorSubject<TeamState>({
    teams: [],
    loading: false,
    error: null,
  });

  readonly teams$: Observable<Team[]> = this.state.pipe(
    map((s) => s.teams),
    shareReplay(1)
  );
  readonly loading$: Observable<boolean> = this.state.pipe(map((s) => s.loading));
  readonly error$: Observable<string | null> = this.state.pipe(map((s) => s.error));

  getCurrentTeams(): Team[] {
    return this.state.value.teams;
  }

  loadTeams(): void {
    this.state.next({ ...this.state.value, loading: true, error: null });
    const query = gql`
      query GetTeams {
        teams {
          id
          name
          pokemonIds
        }
      }
    `;
    this.apollo.query<{ teams: Team[] }>({ query }).subscribe({
      next: (result) => {
        this.state.next({
          teams: result.data?.teams ?? [],
          loading: false,
          error: null,
        });
      },
      error: (err) => {
        console.error('Failed to load teams:', err);
        this.state.next({
          ...this.state.value,
          loading: false,
          error: 'Failed to load teams. Please retry.',
        });
      },
    });
  }

  createTeam(team: Omit<Team, 'id'>): Observable<Team> {
    const mutation = gql`
      mutation CreateTeam($input: TeamInput!) {
        createTeam(input: $input) {
          id
          name
          pokemonIds
        }
      }
    `;

    const tempId = 'temp-' + Date.now();
    const optimisticTeam: Team = { ...team, id: tempId };

    const current = this.state.value;
    this.state.next({
      ...current,
      teams: [...current.teams, optimisticTeam],
      error: null,
    });

    return this.apollo
      .mutate<{ createTeam: Team }>({
        mutation,
        variables: { input: { name: team.name, pokemonIds: team.pokemonIds } },
      })
      .pipe(
        map((result) => {
          if (!result.data?.createTeam) {
            throw new Error('No data returned from createTeam');
          }
          const newTeam = result.data.createTeam;
          const teams = this.state.value.teams.map((t) =>
            t.id === tempId ? newTeam : t
          );
          this.state.next({ ...this.state.value, teams, error: null });
          return newTeam;
        }),
        catchError((error) => {
          const teams = this.state.value.teams.filter((t) => t.id !== tempId);
          this.state.next({
            ...this.state.value,
            teams,
            error: 'Failed to create team. Please try again.',
          });
          return throwError(() => error);
        })
      );
  }

  deleteTeam(id: string): Observable<void> {
    const mutation = gql`
      mutation DeleteTeam($id: ID!) {
        deleteTeam(id: $id)
      }
    `;

    const current = this.state.value;
    const teamToDelete = current.teams.find((t) => t.id === id);
    if (!teamToDelete) return throwError(() => new Error('Team not found'));

    this.state.next({
      ...current,
      teams: current.teams.filter((t) => t.id !== id),
      error: null,
    });

    return this.apollo
      .mutate<{ deleteTeam: boolean }>({
        mutation,
        variables: { id },
      })
      .pipe(
        map(() => undefined),
        catchError((error) => {
          const teams = [...this.state.value.teams, teamToDelete];
          this.state.next({
            ...this.state.value,
            teams,
            error: 'Failed to delete team. Please try again.',
          });
          return throwError(() => error);
        })
      );
  }
}