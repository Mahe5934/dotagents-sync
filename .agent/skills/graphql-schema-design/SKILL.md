---
name: graphql-schema-design
description: Design GraphQL schemas with types, queries, mutations, and subscriptions. Use when building APIs with complex data fetching requirements, mobile applications needing bandwidth efficiency, or systems with multiple frontend clients.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, graphql package, and a GraphQL server (Apollo, Yoga, etc.).
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: graphql
  category: backend
  runtime: nodejs
  platform: multi
  tags: [graphql, schema, types, queries, mutations, subscriptions, api-design]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# GraphQL Schema Design

## When to use this skill

Use this skill when designing GraphQL schemas for APIs that need flexible data fetching and strong typing.

**Primary Use Cases:**
- APIs serving multiple client types (web, mobile, IoT)
- Complex nested data with varying presentation needs
- Mobile apps requiring minimal bandwidth
- Federated microservices with unified schema

**Trigger Keywords**: 
GraphQL, schema, type definitions, query, mutation, subscription, resolver, SDL, Apollo, GraphQL Yoga, type system

**Related Skills**:
- `api-protocol-selection` - When to choose GraphQL
- `rest-api-design` - Alternative protocol

**When NOT to use**:
- Simple CRUD with fixed responses (use REST)
- Type-safe internal APIs (use tRPC)
- High-performance RPC (use gRPC)

---

## Prerequisites

### Required Packages
```bash
npm install graphql@^16.8.0 @graphql-tools/schema@^10.0.0
npm install graphql-yoga@^5.0.0 # or apollo-server
```

---

## Instructions

### Step 1: Define Schema Types

```graphql
# schema.graphql

# Custom scalars
scalar DateTime
scalar UUID

# Enums
enum OrderStatus {
  PENDING
  CONFIRMED
  SHIPPED
  DELIVERED
  CANCELLED
}

# Object types
type User {
  id: UUID!
  email: String!
  name: String!
  createdAt: DateTime!
  orders: [Order!]!
  address: Address
}

type Product {
  id: UUID!
  name: String!
  price: Float!
  category: String!
  inStock: Boolean!
}

type Order {
  id: UUID!
  user: User!
  items: [OrderItem!]!
  status: OrderStatus!
  total: Float!
  createdAt: DateTime!
}

type OrderItem {
  product: Product!
  quantity: Int!
  unitPrice: Float!
}
```

### Step 2: Define Queries and Mutations

```graphql
# Input types for mutations
input CreateUserInput {
  email: String!
  name: String!
  password: String!
}

input CreateOrderInput {
  items: [OrderItemInput!]!
}

input OrderItemInput {
  productId: UUID!
  quantity: Int!
}

# Query type
type Query {
  # User queries
  user(id: UUID!): User
  users(limit: Int = 10, offset: Int = 0): [User!]!
  me: User
  
  # Product queries
  product(id: UUID!): Product
  products(
    category: String
    inStock: Boolean
    limit: Int = 20
  ): [Product!]!
  
  # Order queries
  order(id: UUID!): Order
  orders(status: OrderStatus, limit: Int = 10): [Order!]!
}

# Mutation type
type Mutation {
  createUser(input: CreateUserInput!): User!
  updateUser(id: UUID!, input: UpdateUserInput!): User!
  deleteUser(id: UUID!): Boolean!
  
  createOrder(input: CreateOrderInput!): Order!
  updateOrderStatus(id: UUID!, status: OrderStatus!): Order!
  cancelOrder(id: UUID!): Order!
}

# Subscription type
type Subscription {
  orderStatusChanged(orderId: UUID!): Order!
  newOrder: Order!
}
```

### Step 3: Implement Resolvers

```typescript
// resolvers.ts
import { GraphQLError } from 'graphql';

export const resolvers = {
  Query: {
    user: async (_, { id }, { db }) => {
      return db.users.findById(id);
    },
    
    users: async (_, { limit, offset }, { db }) => {
      return db.users.findMany({ take: limit, skip: offset });
    },
    
    me: async (_, __, { user }) => {
      if (!user) throw new GraphQLError('Not authenticated');
      return user;
    },
    
    products: async (_, { category, inStock, limit }, { db }) => {
      return db.products.findMany({
        where: { category, inStock },
        take: limit
      });
    }
  },
  
  Mutation: {
    createUser: async (_, { input }, { db }) => {
      const existing = await db.users.findByEmail(input.email);
      if (existing) {
        throw new GraphQLError('Email already exists', {
          extensions: { code: 'CONFLICT' }
        });
      }
      return db.users.create(input);
    },
    
    createOrder: async (_, { input }, { db, user }) => {
      if (!user) throw new GraphQLError('Not authenticated');
      
      const items = await Promise.all(
        input.items.map(async (item) => {
          const product = await db.products.findById(item.productId);
          if (!product) throw new GraphQLError('Product not found');
          return { product, quantity: item.quantity };
        })
      );
      
      return db.orders.create({
        userId: user.id,
        items,
        status: 'PENDING'
      });
    }
  },
  
  // Field resolvers
  User: {
    orders: async (user, _, { db }) => {
      return db.orders.findByUserId(user.id);
    }
  },
  
  Order: {
    user: async (order, _, { db }) => {
      return db.users.findById(order.userId);
    },
    total: (order) => {
      return order.items.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity, 0
      );
    }
  }
};
```

### Step 4: Set Up GraphQL Server

```typescript
// server.ts
import { createYoga, createSchema } from 'graphql-yoga';
import { createServer } from 'http';
import { readFileSync } from 'fs';
import { resolvers } from './resolvers';

const typeDefs = readFileSync('./schema.graphql', 'utf-8');

const yoga = createYoga({
  schema: createSchema({ typeDefs, resolvers }),
  context: async ({ request }) => {
    const token = request.headers.get('authorization');
    const user = token ? await verifyToken(token) : null;
    return { user, db };
  }
});

const server = createServer(yoga);
server.listen(4000, () => {
  console.log('GraphQL server running at http://localhost:4000/graphql');
});
```

---

## Examples

### Example 1: Pagination with Connections

```graphql
type PageInfo {
  hasNextPage: Boolean!
  hasPreviousPage: Boolean!
  startCursor: String
  endCursor: String
}

type ProductEdge {
  node: Product!
  cursor: String!
}

type ProductConnection {
  edges: [ProductEdge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}

type Query {
  products(first: Int, after: String): ProductConnection!
}
```

```typescript
// Resolver for cursor-based pagination
products: async (_, { first = 10, after }, { db }) => {
  const cursor = after ? decodeCursor(after) : undefined;
  
  const products = await db.products.findMany({
    take: first + 1,
    cursor: cursor ? { id: cursor } : undefined,
    orderBy: { createdAt: 'desc' }
  });
  
  const hasNextPage = products.length > first;
  if (hasNextPage) products.pop();
  
  return {
    edges: products.map(p => ({
      node: p,
      cursor: encodeCursor(p.id)
    })),
    pageInfo: {
      hasNextPage,
      hasPreviousPage: !!cursor,
      startCursor: products[0] ? encodeCursor(products[0].id) : null,
      endCursor: products.length ? encodeCursor(products[products.length - 1].id) : null
    },
    totalCount: await db.products.count()
  };
}
```

### Example 2: DataLoader for N+1 Prevention

```typescript
import DataLoader from 'dataloader';

function createLoaders(db) {
  return {
    userLoader: new DataLoader(async (ids) => {
      const users = await db.users.findMany({ where: { id: { in: ids } } });
      return ids.map(id => users.find(u => u.id === id));
    })
  };
}

// In resolver
Order: {
  user: async (order, _, { loaders }) => {
    return loaders.userLoader.load(order.userId);
  }
}
```

---

## Edge Cases

### Case 1: Circular References

```graphql
# Avoid infinite loops with proper field selection
type User {
  id: ID!
  posts: [Post!]!
}

type Post {
  id: ID!
  author: User!  # Circular reference
}
```

**Solution**: Use DataLoader and limit query depth.

---

## Troubleshooting

### Issue: N+1 Query Problem

**Solution**: Implement DataLoader for batch loading.

### Issue: Over-fetching in Resolvers

**Solution**: Check `info` parameter for requested fields.

```typescript
user: async (_, { id }, { db }, info) => {
  const fields = getRequestedFields(info);
  return db.users.findById(id, { select: fields });
}
```

---

## Best Practices

### 1. Use Input Types for Mutations
Wrap mutation arguments in input types for cleaner APIs.

### 2. Implement Pagination
Use cursor-based pagination for large datasets.

### 3. Handle Errors Consistently
Use GraphQL extensions for error codes.

---

## Success Criteria

- [ ] Schema defines clear types, queries, and mutations
- [ ] Resolvers handle all query and mutation operations
- [ ] N+1 queries prevented with DataLoader
- [ ] Pagination implemented for list queries

---

## References

- [GraphQL Specification](https://spec.graphql.org/)
- [Apollo Server Documentation](https://www.apollographql.com/docs/apollo-server/)
- [GraphQL Yoga Documentation](https://the-guild.dev/graphql/yoga-server)
