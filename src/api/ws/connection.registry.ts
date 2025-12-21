import type WebSocket from "ws";

export class ConnectionRegistry {
  private readonly connections = new Map<string, Set<WebSocket>>();

  add(orderId: string, socket: WebSocket) {
    if (!this.connections.has(orderId)) {
      this.connections.set(orderId, new Set());
    }
    this.connections.get(orderId)!.add(socket);
  }

  remove(orderId: string, socket: WebSocket) {
    const set = this.connections.get(orderId);
    if (!set) return;

    set.delete(socket);
    if (set.size === 0) {
      this.connections.delete(orderId);
    }
  }

  broadcast(orderId: string, payload: unknown) {
    const sockets = this.connections.get(orderId);
    if (!sockets) return;

    for (const socket of sockets) {
      if (socket.readyState === socket.OPEN) {
        socket.send(JSON.stringify(payload));
      }
    }
  }
}

export const connectionRegistry = new ConnectionRegistry();
