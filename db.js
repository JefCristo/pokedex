// db.js - Complete mock GraphQL server for teams
module.exports = {
  teams: [
    { id: '1', name: 'Example Team', pokemonIds: [1, 4, 7] }
  ],
  __schema: {
    types: {
      Team: { fields: { id: 'ID!', name: 'String!', pokemonIds: '[Int!]!' } },
      TeamInput: { fields: { name: 'String!', pokemonIds: '[Int!]!' } }
    },
    mutations: {
      createTeam: {
        args: { input: 'TeamInput!' },
        resolve: (root, args, context) => {
          const { input } = args;
          const newTeam = { id: String(Date.now()), name: input.name, pokemonIds: input.pokemonIds };
          context.db.teams.push(newTeam);
          return newTeam;
        }
      },
      deleteTeam: {
        args: { id: 'ID!' },
        resolve: (root, args, context) => {
          const { id } = args;
          const index = context.db.teams.findIndex(t => t.id === id);
          if (index === -1) return false;
          context.db.teams.splice(index, 1);
          return true;
        }
      }
    }
  }
};
