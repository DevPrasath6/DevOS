import { create } from 'zustand';
import { ThemeName, themes } from '../lib/themes';
import React from 'react';

export interface OutputLine {
  id: string;
  type: 'command' | 'output' | 'error' | 'system' | 'component';
  content: string | React.ReactNode;
  path?: string;
}

interface TerminalState {
  history: string[];
  historyIndex: number;
  output: OutputLine[];
  currentPath: string;
  theme: ThemeName;
  isBooting: boolean;
  user: string;
  hostname: string;
  
  // Actions
  addOutput: (line: Omit<OutputLine, 'id'>) => void;
  clearOutput: () => void;
  addToHistory: (cmd: string) => void;
  setHistoryIndex: (index: number) => void;
  setCurrentPath: (path: string) => void;
  setTheme: (theme: ThemeName) => void;
  setBooting: (isBooting: boolean) => void;
}

export const useTerminalStore = create<TerminalState>((set) => ({
  history: [],
  historyIndex: -1,
  output: [],
  currentPath: '~',
  theme: 'default',
  isBooting: true,
  user: 'dev',
  hostname: 'portfolio',

  addOutput: (line) => set((state) => ({ 
    output: [...state.output, { ...line, id: Math.random().toString(36).substring(7) }] 
  })),
  clearOutput: () => set({ output: [] }),
  addToHistory: (cmd) => set((state) => ({ 
    history: [cmd, ...state.history],
    historyIndex: -1
  })),
  setHistoryIndex: (index) => set({ historyIndex: index }),
  setCurrentPath: (path) => set({ currentPath: path }),
  setTheme: (theme) => set({ theme }),
  setBooting: (isBooting) => set({ isBooting }),
}));
