import React, { useState, useEffect } from 'react';
import { useTerminalStore } from '../store/terminalStore';
import { themes } from '../lib/themes';

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { theme, addOutput, addToHistory, setCurrentPath, clearOutput, setTheme } = useTerminalStore();
  const currentTheme = themes[theme];

  const commands = [
    { name: 'about', desc: 'About Dev' },
    { name: 'projects', desc: 'View projects' },
    { name: 'skills', desc: 'Interactive skills visualizer' },
    { name: 'experience', desc: 'View experience' },
    { name: 'neofetch', desc: 'System information' },
    { name: 'clear', desc: 'Clear terminal' },
    { name: 'theme hacker', desc: 'Switch to Hacker theme' },
    { name: 'theme matrix', desc: 'Switch to Matrix theme' },
    { name: 'theme dracula', desc: 'Switch to Dracula theme' },
    { name: 'tour', desc: 'Start guided tour' },
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isOpen) return null;

  const filteredCommands = commands.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.desc.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = async (cmdStr: string) => {
    setIsOpen(false);
    setSearch('');
    
    // Simulate typing the command
    addOutput({ type: 'command', content: cmdStr, path: useTerminalStore.getState().currentPath });
    addToHistory(cmdStr);
    
    // Execute command
    const { executeCommand } = await import('../lib/commands');
    const result = await executeCommand(
      cmdStr, 
      useTerminalStore.getState().currentPath, 
      setCurrentPath, 
      setTheme,
      clearOutput,
      addOutput
    );

    if (result) {
      addOutput({ type: 'output', content: result });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-20 z-50">
      <div className={`${currentTheme.surface} border border-gray-700 w-full max-w-lg rounded-lg shadow-2xl overflow-hidden`}>
        <div className="p-4 border-b border-gray-700">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search commands..."
            className="w-full bg-transparent outline-none text-white font-mono"
            autoFocus
          />
        </div>
        <div className="max-h-96 overflow-y-auto">
          {filteredCommands.map((cmd, i) => (
            <div 
              key={i}
              onClick={() => handleSelect(cmd.name)}
              className="p-3 hover:bg-white/10 cursor-pointer flex justify-between items-center font-mono"
            >
              <span className={currentTheme.executable}>{cmd.name}</span>
              <span className="text-gray-400 text-sm">{cmd.desc}</span>
            </div>
          ))}
          {filteredCommands.length === 0 && (
            <div className="p-4 text-gray-400 text-center font-mono">No commands found</div>
          )}
        </div>
      </div>
    </div>
  );
}
