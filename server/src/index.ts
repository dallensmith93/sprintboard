import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { gql } from "graphql-tag";

type Project = { id: string; name: string };
type Task = { id: string; projectId: string; title: string; done: boolean };

const projects: Project[] = [
  { id: "p1", name: "Portfolio Refresh" },
  { id: "p2", name: "OrderPulse Testing" }
];

let tasks: Task[] = [
  { id: "t1", projectId: "p1", title: "Update hero section", done: false },
  { id: "t2", projectId: "p1", title: "Add SDET projects", done: true },
  { id: "t3", projectId: "p2", title: "Write Playwright smoke test", done: false }
];

const typeDefs = gql`
  type Project {
    id: ID!
    name: String!
    tasks: [Task!]!
  }

  type Task {
    id: ID!
    projectId: ID!
    title: String!
    done: Boolean!
  }

  type Query {
    projects: [Project!]!
  }

  type Mutation {
    addTask(projectId: ID!, title: String!): Task!
    toggleTask(id: ID!): Task!
  }
`;

const resolvers = {
  Project: {
    tasks: (parent: Project) => tasks.filter((t) => t.projectId === parent.id)
  },
  Query: {
    projects: () => projects
  },
  Mutation: {
    addTask: (_: unknown, args: { projectId: string; title: string }) => {
      const newTask: Task = {
        id: `t${Math.random().toString(16).slice(2)}`,
        projectId: args.projectId,
        title: args.title.trim(),
        done: false
      };
      tasks = [newTask, ...tasks];
      return newTask;
    },
    toggleTask: (_: unknown, args: { id: string }) => {
      const t = tasks.find((x) => x.id === args.id);
      if (!t) throw new Error("Task not found");
      t.done = !t.done;
      return t;
    }
  }
};

async function main() {
  const server = new ApolloServer({ typeDefs, resolvers });
  const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 }
  });

  console.log(`🚀 GraphQL running at ${url}`);
}

main();