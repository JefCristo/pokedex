// src/app/core/services/graphql.service.ts
import { Injectable, inject } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { Observable, map, catchError, throwError, retry, delay } from 'rxjs';
import { gql } from '@apollo/client/core';

export interface Pokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: string[];
  stats: { name: string; baseStat: number }[];
  sprite: string;
}

@Injectable({ providedIn: 'root' })
export class GraphqlService {
  private apollo = inject(Apollo);

  /**
   * Fetches a paginated list of Pokémon from the PokéAPI GraphQL endpoint.
   * @param limit - Number of items per page (default 50)
   * @param offset - Starting offset for pagination
   * @returns Observable of Pokemon[]
   */
  getPokemonList(limit: number = 50, offset: number = 0): Observable<Pokemon[]> {
    const query = gql`
      query GetPokemon($limit: Int, $offset: Int) {
        pokemon_v2_pokemon(limit: $limit, offset: $offset) {
          id
          name
          height
          weight
          pokemon_v2_pokemontypes {
            pokemon_v2_type {
              name
            }
          }
          pokemon_v2_pokemonstats {
            base_stat
            pokemon_v2_stat {
              name
            }
          }
          pokemon_v2_pokemonsprites {
            sprites
          }
        }
      }
    `;

    return this.apollo.query<any>({
      query,
      variables: { limit, offset },
      errorPolicy: 'all'
    }).pipe(
      retry({ count: 2, delay: 1000 }),
      map(result => {
        if (result.error) {
          console.error('GraphQL network error:', result.error);
          throw new Error(result.error.message);
        }
        if ((result as any).errors && (result as any).errors.length) {
          const errors = (result as any).errors;
          console.error('GraphQL errors:', errors);
          throw new Error(errors[0]?.message || 'GraphQL query failed');
        }
        const pokemonList = result.data?.pokemon_v2_pokemon;
        if (!pokemonList) {
          console.warn('No Pokémon data returned from API');
          return [];
        }
        return pokemonList.map((p: any) => {
          let sprite = '';
          const spritesData = p.pokemon_v2_pokemonsprites?.[0]?.sprites;
          if (spritesData) {
            if (typeof spritesData === 'object' && spritesData !== null) {
              sprite = spritesData.front_default || '';
            } else if (typeof spritesData === 'string') {
              try {
                const parsed = JSON.parse(spritesData);
                sprite = parsed.front_default || '';
              } catch {
                if (spritesData.startsWith('http')) {
                  sprite = spritesData;
                }
              }
            }
          }
          const types = p.pokemon_v2_pokemontypes?.map((t: any) => t.pokemon_v2_type.name) || [];
          const stats = p.pokemon_v2_pokemonstats?.map((s: any) => ({
            name: s.pokemon_v2_stat.name,
            baseStat: s.base_stat
          })) || [];
          return {
            id: p.id,
            name: p.name,
            height: p.height,
            weight: p.weight,
            types,
            stats,
            sprite
          };
        });
      }),
      catchError(error => {
        console.error('GraphQL request failed:', error);
        return throwError(() => new Error('Failed to load Pokémon. Please retry.'));
      })
    );
  }

  getPokemonDetails(id: number): Observable<any> {
    const query = gql`
      query GetPokemonDetails($id: Int!) {
        pokemon_v2_pokemon(where: { id: { _eq: $id } }) {
          id
          name
          height
          weight
          pokemon_v2_pokemontypes {
            pokemon_v2_type {
              name
            }
          }
          pokemon_v2_pokemonstats {
            base_stat
            pokemon_v2_stat {
              name
            }
          }
          pokemon_v2_pokemonsprites {
            sprites
          }
        }
      }
    `;
    return this.apollo.query({ query, variables: { id } });
  }
}
