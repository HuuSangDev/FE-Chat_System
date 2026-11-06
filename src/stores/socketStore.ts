import { create } from 'zustand';
import type { SocketConnectionStatus } from '../services/socket/socket.types';

interface SocketState {
  status: SocketConnectionStatus;
  isConnected: boolean;
  setStatus: (status: SocketConnectionStatus) => void;
}

export const useSocketStore = create<SocketState>((set) => ({
  status: 'disconnected',
  isConnected: false,
  setStatus: (status) => set({ status, isConnected: status === 'connected' }),
}));
