// server.js
const { ApolloServer } = require('@apollo/server');
const { startStandaloneServer } = require('@apollo/server/standalone');

// In-memory storage
let teams = [];

const typeDefs = `
  type Team {
    id: ID!
    name: String!
    pokemonIds: [Int!]!
  }
  input TeamInput {
    name: String!
    pokemonIds: [Int!]!
  }
  type Query {
    teams: [Team!]!
  }
  type Mutation {
    createTeam(input: TeamInput!): Team!
    deleteTeam(id: ID!): Boolean!
  }
`;

const resolvers = {
  Query: {
    teams: () => teams,
  },
  Mutation: {
    createTeam: (_, { input }) => {
      const newTeam = { id: String(Date.now()), ...input };
      teams.push(newTeam);
      return newTeam;
    },
    deleteTeam: (_, { id }) => {
      const index = teams.findIndex(t => t.id === id);
      if (index === -1) return false;
      teams.splice(index, 1);
      return true;
    },
  },
};

const server = new ApolloServer({ typeDefs, resolvers });

startStandaloneServer(server, { listen: { port: 4000 } }).then(({ url }) => {
  console.log(`🚀 Mock GraphQL server ready at ${url}`);
});
