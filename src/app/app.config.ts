import { ApplicationConfig, inject } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { APOLLO_OPTIONS, Apollo } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import { InMemoryCache } from '@apollo/client/core';
import { ApolloLink } from '@apollo/client/core';
import { getMainDefinition } from '@apollo/client/utilities';
import { provideEchartsCore } from 'ngx-echarts';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    provideAnimationsAsync(),
    provideEchartsCore({ echarts: () => import('echarts') }),
    {
      provide: APOLLO_OPTIONS,
      useFactory: () => {
        const httpLink = inject(HttpLink);

        const pokeApiLink = httpLink.create({
          uri: 'https://beta.pokeapi.co/graphql/v1beta',
        });
        const localApiLink = httpLink.create({
          uri: 'http://localhost:4000',
        });

        // Split: send teams-related operations to local, everything else to PokeAPI
        const link = ApolloLink.split(
          ({ query, operationName }) => {
            const definition = getMainDefinition(query);
            const isQuery = definition.kind === 'OperationDefinition' && definition.operation === 'query';
            const isMutation = definition.kind === 'OperationDefinition' && definition.operation === 'mutation';
            if (operationName && ['GetTeams', 'CreateTeam', 'DeleteTeam'].includes(operationName)) {
              return true; // local
            }
            if (isMutation) {
              return true; // mutations always go to local
            }
            return false; // all other queries go to PokeAPI
          },
          localApiLink,   // true → local
          pokeApiLink     // false → PokeAPI
        );

        return {
          cache: new InMemoryCache(),
          link,
        };
      },
    },
    Apollo,
  ],
};
