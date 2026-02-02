---
name: websocket-production-patterns
description: Implement WebSocket real-time communication for production applications. Covers connection management, heartbeats, reconnection strategies, and scaling patterns. Use when building chat applications, live dashboards, or any bidirectional real-time feature.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, ws package or Socket.IO.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: backend
  runtime: nodejs
  platform: multi
  tags: [websocket, real-time, socket, bidirectional, ws, socket-io]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# WebSocket Production Patterns

## When to use this skill

Use this skill when implementing real-time bidirectional communication in production applications.

**Primary Use Cases:**
- Chat applications and messaging systems
- Live dashboards and monitoring
- Collaborative editing (document, whiteboard)
- Gaming and real-time multiplayer
- Live notifications and alerts

**Trigger Keywords**: 
WebSocket, real-time, socket, ws, Socket.IO, bidirectional, push notifications, live updates, streaming

**Related Skills**:
- `api-protocol-selection` - When to choose WebSockets
- `rate-limiting-strategies` - Protecting WebSocket endpoints

**When NOT to use**:
- One-way data streaming (use Server-Sent Events)
- Infrequent updates (use polling or webhooks)
- When client doesn't support WebSockets

---

## Prerequisites

### Required Packages
```bash
npm install ws@^8.16.0  # Native WebSocket
# OR
npm install socket.io@^4.7.0  # Feature-rich abstraction
```

---

## Instructions

### Step 1: Basic WebSocket Server

```typescript
// server.ts
import { WebSocketServer, WebSocket } from 'ws';
import { createServer } from 'http';

const server = createServer();
const wss = new WebSocketServer({ server });

// Connection handling
wss.on('connection', (ws: WebSocket, req) => {
  const clientId = generateId();
  console.log(`Client connected: ${clientId}`);
  
  // Send welcome message
  ws.send(JSON.stringify({ type: 'connected', clientId }));
  
  // Message handling
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      handleMessage(ws, message);
    } catch (err) {
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid JSON' }));
    }
  });
  
  // Cleanup on close
  ws.on('close', () => {
    console.log(`Client disconnected: ${clientId}`);
  });
  
  ws.on('error', (err) => {
    console.error(`WebSocket error: ${err.message}`);
  });
});

server.listen(3000);
```

### Step 2: Heartbeat/Ping-Pong

```typescript
// Keep connections alive with heartbeat
const HEARTBEAT_INTERVAL = 30000; // 30 seconds

wss.on('connection', (ws) => {
  (ws as any).isAlive = true;
  
  ws.on('pong', () => {
    (ws as any).isAlive = true;
  });
});

// Ping all clients periodically
const heartbeat = setInterval(() => {
  wss.clients.forEach((ws) => {
    if ((ws as any).isAlive === false) {
      return ws.terminate();
    }
    (ws as any).isAlive = false;
    ws.ping();
  });
}, HEARTBEAT_INTERVAL);

wss.on('close', () => {
  clearInterval(heartbeat);
});
```

### Step 3: Message Protocol

```typescript
// Define typed message protocol
interface BaseMessage {
  type: string;
  id?: string;
  timestamp?: number;
}

interface ChatMessage extends BaseMessage {
  type: 'chat';
  content: string;
  roomId: string;
}

interface SubscribeMessage extends BaseMessage {
  type: 'subscribe';
  channel: string;
}

type ClientMessage = ChatMessage | SubscribeMessage;

function handleMessage(ws: WebSocket, message: ClientMessage) {
  switch (message.type) {
    case 'chat':
      broadcastToRoom(message.roomId, {
        type: 'chat',
        content: message.content,
        timestamp: Date.now()
      });
      break;
    case 'subscribe':
      subscribeToChannel(ws, message.channel);
      break;
    default:
      ws.send(JSON.stringify({ type: 'error', message: 'Unknown message type' }));
  }
}
```

### Step 4: Room/Channel Management

```typescript
// Room-based broadcasting
const rooms = new Map<string, Set<WebSocket>>();

function joinRoom(ws: WebSocket, roomId: string) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }
  rooms.get(roomId)!.add(ws);
  
  ws.on('close', () => {
    rooms.get(roomId)?.delete(ws);
    if (rooms.get(roomId)?.size === 0) {
      rooms.delete(roomId);
    }
  });
}

function broadcastToRoom(roomId: string, message: object) {
  const room = rooms.get(roomId);
  if (!room) return;
  
  const data = JSON.stringify(message);
  room.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}
```

---

## Examples

### Example 1: Client Reconnection

```typescript
// client.ts
class WebSocketClient {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  
  connect(url: string) {
    this.ws = new WebSocket(url);
    
    this.ws.onopen = () => {
      console.log('Connected');
      this.reconnectAttempts = 0;
    };
    
    this.ws.onclose = () => {
      this.handleReconnect(url);
    };
    
    this.ws.onerror = (err) => {
      console.error('WebSocket error:', err);
    };
  }
  
  private handleReconnect(url: string) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      console.log(`Reconnecting in ${delay}ms...`);
      setTimeout(() => this.connect(url), delay);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }
}
```

### Example 2: Socket.IO with Rooms

```typescript
import { Server } from 'socket.io';

const io = new Server(server, {
  cors: { origin: '*' }
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    socket.to(roomId).emit('user-joined', { id: socket.id });
  });
  
  socket.on('chat-message', ({ roomId, content }) => {
    io.to(roomId).emit('chat-message', {
      from: socket.id,
      content,
      timestamp: Date.now()
    });
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});
```

---

## Edge Cases

### Case 1: Connection Limits

```typescript
const MAX_CONNECTIONS = 10000;

wss.on('connection', (ws, req) => {
  if (wss.clients.size > MAX_CONNECTIONS) {
    ws.close(1013, 'Server overloaded');
    return;
  }
  // Continue with normal handling
});
```

### Case 2: Message Size Limits

```typescript
const MAX_MESSAGE_SIZE = 1024 * 64; // 64KB

ws.on('message', (data) => {
  if (data.length > MAX_MESSAGE_SIZE) {
    ws.send(JSON.stringify({ type: 'error', message: 'Message too large' }));
    return;
  }
  // Process message
});
```

---

## Troubleshooting

### Issue: Connections Dropping

**Cause**: Missing heartbeat or network issues.
**Solution**: Implement ping/pong mechanism and handle reconnection on client.

### Issue: Memory Leaks

**Cause**: Not cleaning up event listeners or room memberships.
**Solution**: Always remove references on `close` event.

---

## Best Practices

### 1. Use Binary Protocol for Performance
Consider MessagePack or Protobuf for high-throughput scenarios.

### 2. Implement Rate Limiting
Prevent abuse by limiting messages per second per client.

### 3. Authenticate on Connect
Validate tokens during the upgrade handshake.

---

## Success Criteria

- [ ] Connections survive network interruptions with reconnection
- [ ] Heartbeat keeps connections alive
- [ ] Room broadcasting works correctly
- [ ] Memory is properly cleaned up on disconnect

---

## References

- [WebSocket API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [ws Package Documentation](https://github.com/websockets/ws)
- [Socket.IO Documentation](https://socket.io/docs/v4/)
