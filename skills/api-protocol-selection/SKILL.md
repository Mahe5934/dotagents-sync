---
name: api-protocol-selection
description: Decision matrix for selecting API protocols (REST, tRPC, GraphQL, WebSocket, gRPC). Use when starting a new API project or evaluating protocol choices for specific requirements like type safety, real-time needs, or public consumption.
license: Apache-2.0
compatibility: Designed for Claude Code. Framework-agnostic decision guidance.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: decision
  runtime: multi
  platform: multi
  tags: [api, protocol, rest, graphql, trpc, grpc, websocket, decision-matrix]
allowed-tools: Read Write
---

# API Protocol Selection

## When to use this skill

Use this skill when choosing the right API protocol for a new project or evaluating whether to change protocols.

**Primary Use Cases:**
- Starting a new API project
- Evaluating type-safety requirements
- Choosing real-time communication approach
- Designing public vs internal APIs

**Trigger Keywords**: 
API protocol, REST vs GraphQL, tRPC vs REST, gRPC, WebSocket, which API, protocol comparison

---

## Quick Decision Matrix

```plaintext
| Factor              | REST    | GraphQL | tRPC   | gRPC    | WebSocket |
|---------------------|---------|---------|--------|---------|-----------|
| Public API          | ✅ Best | ✅ Good | ❌     | ⚠️      | ❌        |
| Type Safety         | ⚠️      | ✅      | ✅ Best| ✅      | ⚠️        |
| Multiple Clients    | ✅ Good | ✅ Best | ❌     | ✅      | ⚠️        |
| Real-time           | ❌      | ⚠️      | ⚠️     | ⚠️      | ✅ Best   |
| Microservices       | ✅      | ⚠️      | ❌     | ✅ Best | ❌        |
| Browser Support     | ✅      | ✅      | ✅     | ⚠️      | ✅        |
| Learning Curve      | Low     | Medium  | Low    | High    | Medium    |
| Caching             | ✅ Best | ⚠️      | ⚠️     | ⚠️      | ❌        |
| Bandwidth Efficiency| ⚠️      | ✅      | ✅     | ✅ Best | ⚠️        |
```

---

## Protocol Profiles

### REST
**Choose when:**
- Building public APIs for third-party developers
- Standard CRUD operations with predictable responses
- HTTP caching is important
- Team has varying experience levels

**Avoid when:**
- Complex nested data requirements
- Need for type-safe client generation
- Real-time requirements

### GraphQL
**Choose when:**
- Multiple clients with different data needs
- Complex, nested data structures
- Frontend teams want query flexibility
- Reducing over-fetching is critical (mobile)

**Avoid when:**
- Simple CRUD with fixed responses
- Team new to GraphQL concepts
- File uploads are primary use case

### tRPC
**Choose when:**
- Monorepo with shared TypeScript
- Full-stack TypeScript team
- Rapid development with type inference
- Internal APIs only

**Avoid when:**
- Public APIs
- Non-TypeScript clients
- Need REST/GraphQL semantics

### gRPC
**Choose when:**
- High-performance microservices
- Polyglot services (different languages)
- Streaming requirements
- Strict contracts with code generation

**Avoid when:**
- Browser clients without proxy
- Simple web APIs
- Team unfamiliar with Protocol Buffers

### WebSocket
**Choose when:**
- Real-time bidirectional communication
- Chat, gaming, live collaboration
- Push notifications without polling

**Avoid when:**
- Request-response patterns
- Infrequent updates (use SSE or polling)
- Stateless requirements

---

## Decision Flowchart

```plaintext
Start
  │
  ├─ Need real-time bidirectional? ─Yes─→ WebSocket
  │   │
  │   No
  │   │
  ├─ Public API for third parties? ─Yes─→ REST (consider GraphQL)
  │   │
  │   No
  │   │
  ├─ Full-stack TypeScript monorepo? ─Yes─→ tRPC
  │   │
  │   No
  │   │
  ├─ Multiple clients with different needs? ─Yes─→ GraphQL
  │   │
  │   No
  │   │
  ├─ High-performance microservices? ─Yes─→ gRPC
  │   │
  │   No
  │   │
  └─→ REST (default safe choice)
```

---

## Hybrid Approaches

Many production systems combine protocols:

```plaintext
┌─────────────────────────────────────────┐
│              API Gateway                │
├─────────────────────────────────────────┤
│  /api/v1/*  │  /graphql  │  /ws  │/grpc│
│    REST     │  GraphQL   │WebSocket│gRPC│
└─────────────────────────────────────────┘
        │           │          │        │
   ┌────▼────┐ ┌────▼────┐ ┌───▼───┐ ┌──▼───┐
   │ Public  │ │ Mobile  │ │ Chat  │ │ ML   │
   │ API     │ │ App     │ │Service│ │Service│
   └─────────┘ └─────────┘ └───────┘ └──────┘
```

---

## Success Criteria

- [ ] Protocol chosen aligns with client requirements
- [ ] Team skillset matches protocol complexity
- [ ] Performance requirements can be met
- [ ] Future scalability considered

---

## References

- [rest-api-design](../rest-api-design/SKILL.md)
- [graphql-schema-design](../graphql-schema-design/SKILL.md)
- [trpc-end-to-end-types](../trpc-end-to-end-types/SKILL.md)
- [websocket-production-patterns](../websocket-production-patterns/SKILL.md)
