---
name: grpc-microservices-rpc
description: Implement gRPC services in Node.js for high-performance microservices communication. Covers protocol buffers, server/client setup, streaming, and error handling.
license: Apache-2.0
compatibility: Node.js 18+, protobuf compiler.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: backend
  runtime: nodejs
  platform: multi
  tags: [grpc, microservices, rpc, protobuf]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# gRPC Microservices

## When to use this skill

Use when building microservices requiring high-performance, type-safe RPC communication.

**Trigger Keywords:** gRPC, protocol buffers, protobuf, microservices RPC, streaming RPC

## Prerequisites

```bash
npm install @grpc/grpc-js @grpc/proto-loader
```

## Instructions

### Step 1: Define Protocol Buffers

```protobuf
// proto/user.proto
syntax = "proto3";
package user;

service UserService {
  rpc GetUser (GetUserRequest) returns (User);
  rpc CreateUser (CreateUserRequest) returns (User);
  rpc ListUsers (ListUsersRequest) returns (stream User);
}

message User {
  string id = 1;
  string email = 2;
  string name = 3;
}

message GetUserRequest { string id = 1; }
message CreateUserRequest { string email = 1; string name = 2; }
message ListUsersRequest { int32 page_size = 1; }
```

### Step 2: Create gRPC Server

```typescript
// server.ts
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const packageDef = protoLoader.loadSync('proto/user.proto');
const userProto = grpc.loadPackageDefinition(packageDef).user as any;

const users = new Map<string, any>();

const userService = {
  getUser: (call: any, callback: any) => {
    const user = users.get(call.request.id);
    if (!user) {
      callback({ code: grpc.status.NOT_FOUND, message: 'Not found' });
      return;
    }
    callback(null, user);
  },
  
  createUser: (call: any, callback: any) => {
    const user = { id: crypto.randomUUID(), ...call.request };
    users.set(user.id, user);
    callback(null, user);
  },
  
  listUsers: (call: any) => {
    for (const user of users.values()) call.write(user);
    call.end();
  },
};

const server = new grpc.Server();
server.addService(userProto.UserService.service, userService);
server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), () => {
  console.log('gRPC server on port 50051');
});
```

### Step 3: Create Client

```typescript
// client.ts
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const packageDef = protoLoader.loadSync('proto/user.proto');
const userProto = grpc.loadPackageDefinition(packageDef).user as any;

const client = new userProto.UserService('localhost:50051', grpc.credentials.createInsecure());

// Promisified wrapper
export const getUser = (id: string): Promise<any> =>
  new Promise((resolve, reject) => {
    client.getUser({ id }, (err: any, res: any) => err ? reject(err) : resolve(res));
  });
```

---

## Examples

### Example 1: Bidirectional Streaming

```typescript
// Server-side bidirectional stream
chat: (call: grpc.ServerDuplexStream<any, any>) => {
  call.on('data', (message: any) => {
    // Process incoming message
    console.log('Received:', message);
    
    // Send response back
    call.write({
      userId: 'server',
      content: `Echo: ${message.content}`,
      timestamp: Date.now(),
    });
  });
  
  call.on('end', () => {
    call.end();
  });
  
  call.on('error', (error) => {
    console.error('Stream error:', error);
  });
}

// Client-side
const call = client.chat();
call.on('data', (message) => console.log('Server:', message));
call.write({ userId: 'client', content: 'Hello' });
call.end();
```

### Example 2: Interceptors for Logging

```typescript
import * as grpc from '@grpc/grpc-js';

function loggingInterceptor(
  options: grpc.InterceptorOptions,
  nextCall: grpc.NextCall
) {
  return new grpc.InterceptingCall(nextCall(options), {
    start: (metadata, listener, next) => {
      console.log(`gRPC call: ${options.method_definition.path}`);
      const startTime = Date.now();
      
      next(metadata, {
        onReceiveMetadata: (metadata, next) => next(metadata),
        onReceiveMessage: (message, next) => next(message),
        onReceiveStatus: (status, next) => {
          console.log(`Duration: ${Date.now() - startTime}ms, Status: ${status.code}`);
          next(status);
        },
      });
    },
  });
}

// Apply to client
const client = new userProto.UserService(
  'localhost:50051',
  grpc.credentials.createInsecure(),
  { interceptors: [loggingInterceptor] }
);
```

---

## Edge Cases

### Case 1: Handling Deadlines

```typescript
// Client with deadline
const deadline = new Date();
deadline.setSeconds(deadline.getSeconds() + 5);

client.getUser({ id: '123' }, { deadline }, (err, response) => {
  if (err?.code === grpc.status.DEADLINE_EXCEEDED) {
    console.error('Request timed out');
  }
});
```

### Case 2: Retry Logic

```typescript
async function getWithRetry(id: string, maxRetries = 3): Promise<any> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await getUser(id);
    } catch (error: any) {
      if (error.code === grpc.status.UNAVAILABLE && i < maxRetries - 1) {
        await new Promise(r => setTimeout(r, 1000 * Math.pow(2, i)));
        continue;
      }
      throw error;
    }
  }
}
```

---

## Troubleshooting

### Issue 1: Connection Refused

**Symptom**: UNAVAILABLE error when connecting

**Solution**: Verify server is running and correct address:

```typescript
// Check server binding
server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), (err, port) => {
  if (err) console.error('Bind failed:', err);
  else console.log('Server bound to port:', port);
});
```

### Issue 2: Proto Loading Errors

**Symptom**: Service or method not found

**Solution**: Verify proto file path and package name:

```typescript
const packageDef = protoLoader.loadSync(path.join(__dirname, 'proto/user.proto'), {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
```

### Issue 3: Type Safety Issues

**Symptom**: TypeScript types not matching proto

**Solution**: Generate types from proto files:

```bash
npm install ts-proto
npx protoc --plugin=./node_modules/.bin/protoc-gen-ts_proto \
  --ts_proto_out=./src/generated \
  ./proto/*.proto
```

---

## Best Practices

1. **Use deadlines** - Prevent hanging requests
2. **Implement health checks** - Standard gRPC health protocol
3. **Use proper status codes** - NOT_FOUND, INVALID_ARGUMENT, etc.
4. **Add interceptors** - For logging, auth, metrics
5. **Generate TypeScript types** - Use ts-proto or grpc-tools
6. **Implement retry logic** - For transient failures

---

## Success Criteria

- [ ] Proto files define services and messages
- [ ] Server implements all RPC methods
- [ ] Client handles all response types
- [ ] Error handling with status codes
- [ ] Deadlines configured on clients
- [ ] Health check service implemented

---

## References

- [gRPC Node.js](https://grpc.io/docs/languages/node/)
- [Protocol Buffers](https://protobuf.dev/)
- [gRPC Status Codes](https://grpc.github.io/grpc/core/md_doc_statuscodes.html)

