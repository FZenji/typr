'use client';

import Peer, { DataConnection } from 'peerjs';
import { nanoid } from 'nanoid';
import type { PeerMessage, JoinPayload, ProgressPayload, FinishPayload } from './types';

const ROOM_PREFIX = 'typr-room-';

let peer: Peer | null = null;
let connections: Map<string, DataConnection> = new Map();
let messageHandler: ((msg: PeerMessage, senderId: string) => void) | null = null;

export function setMessageHandler(handler: (msg: PeerMessage, senderId: string) => void) {
  messageHandler = handler;
}

function generateRoomCode(): string {
  return nanoid(6).toUpperCase();
}

function getPeerId(roomCode: string): string {
  return `${ROOM_PREFIX}${roomCode}`;
}

export async function createRoom(): Promise<{ roomCode: string; peerId: string }> {
  const roomCode = generateRoomCode();
  const peerId = getPeerId(roomCode);

  return new Promise((resolve, reject) => {
    cleanup();
    peer = new Peer(peerId, {
      debug: 0,
    });

    peer.on('open', (id) => {
      resolve({ roomCode, peerId: id });
    });

    peer.on('error', (err) => {
      console.error('Peer error:', err);
      reject(err);
    });

    peer.on('connection', (conn) => {
      conn.on('open', () => {
        connections.set(conn.peer, conn);
      });

      conn.on('data', (data) => {
        const msg = data as PeerMessage;
        if (messageHandler) {
          messageHandler(msg, conn.peer);
        }
      });

      conn.on('close', () => {
        connections.delete(conn.peer);
        if (messageHandler) {
          messageHandler({ type: 'PLAYER_LEAVE', payload: { id: conn.peer } }, conn.peer);
        }
      });
    });
  });
}

export async function joinRoom(roomCode: string): Promise<{ peerId: string }> {
  const hostPeerId = getPeerId(roomCode);

  return new Promise((resolve, reject) => {
    cleanup();
    peer = new Peer({
      debug: 0,
    });

    peer.on('open', (id) => {
      const conn = peer!.connect(hostPeerId, { reliable: true });

      conn.on('open', () => {
        connections.set(hostPeerId, conn);
        resolve({ peerId: id });
      });

      conn.on('data', (data) => {
        const msg = data as PeerMessage;
        if (messageHandler) {
          messageHandler(msg, hostPeerId);
        }
      });

      conn.on('close', () => {
        connections.delete(hostPeerId);
        if (messageHandler) {
          messageHandler({ type: 'PLAYER_LEAVE', payload: { id: hostPeerId } }, hostPeerId);
        }
      });

      conn.on('error', (err) => {
        console.error('Connection error:', err);
        reject(err);
      });
    });

    peer.on('error', (err) => {
      console.error('Peer error:', err);
      reject(err);
    });
  });
}

export function sendToHost(message: PeerMessage) {
  // Non-host sends to the host (first connection)
  const hostConn = Array.from(connections.values())[0];
  if (hostConn && hostConn.open) {
    hostConn.send(message);
  }
}

export function broadcastToAll(message: PeerMessage) {
  connections.forEach((conn) => {
    if (conn.open) {
      conn.send(message);
    }
  });
}

export function sendToPeer(peerId: string, message: PeerMessage) {
  const conn = connections.get(peerId);
  if (conn && conn.open) {
    conn.send(message);
  }
}

export function cleanup() {
  connections.forEach((conn) => {
    try { conn.close(); } catch {}
  });
  connections.clear();
  if (peer) {
    try { peer.destroy(); } catch {}
    peer = null;
  }
  messageHandler = null;
}

export function isConnected(): boolean {
  return peer !== null && !peer.disconnected;
}

export function getConnectionCount(): number {
  return connections.size;
}
