import React, { useState, useEffect, useRef } from 'react';
import { useTerminalStore } from '../store/terminalStore';
import { executeCommand } from '../lib/commands';
import { themes } from '../lib/themes';
import { motion, AnimatePresence } from 'framer-motion';

export default function Terminal() {
  const { 
    history, historyIndex, output, currentPath, theme, isBooting, user, hostname,
    addOutput, clearOutput, addToHistory, setHistoryIndex, setCurrentPath, setBooting
  } = useTerminalStore();
  
  const [input, setInput] = useState('');
  const [bootLines, setBootLines] = useState<string[]>([]);
  const [showLogin, setShowLogin] = useState(false);
  const [loginInput, setLoginInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);

  const currentTheme = themes[theme];

  // Boot sequence
  useEffect(() => {
    if (!isBooting) return;

    const lines = [
      "Booting DevOS 3.0...",
      "Loading kernel modules... [OK]",
      "Initializing network interface... [OK]",
      "Mounting /projects... [OK]",
      "Mounting /skills... [OK]",
      "Mounting /experience... [OK]",
      "Starting portfolio daemon... [OK]",
      "Starting DevShell... [OK]",
      ""
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < lines.length) {
        setBootLines(prev => [...prev, lines[i]]);
        i++;
      } else {
        clearInterval(interval);
        setTimeout(() => setShowLogin(true), 500);
      }
    }, 200);

    return () => clearInterval(interval);
  }, [isBooting]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [output, bootLines, showLogin]);

  // Focus input on click anywhere
  useEffect(() => {
    const handleClick = () => inputRef.current?.focus();
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (isBooting && showLogin) {
        setBooting(false);
        addOutput({
          type: 'system',
          content: (
            <div className="mb-4">
              <div className="text-accent font-bold whitespace-pre font-mono text-xs sm:text-sm">
{`██████╗ ███████╗██╗   ██╗
██╔══██╗██╔════╝██║   ██║
██║  ██║█████╗  ██║   ██║
██║  ██║██╔══╝  ╚██╗ ██╔╝
██████╔╝███████╗ ╚████╔╝
╚═════╝ ╚══════╝  ╚═══╝`}
              </div>
              <div className="mt-4 font-bold text-lg">DevOS Terminal Portfolio</div>
              <div className="text-gray-400">Full Stack Developer</div>
              <div className="text-gray-400">Cloud • AI • Web Systems</div>
              <div className="mt-4">Type <span className="text-success font-bold">help</span> to see commands.</div>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="text-accent cursor-pointer hover:underline" onClick={() => handleCommand('about')}>[ about ]</span>
                <span className="text-accent cursor-pointer hover:underline" onClick={() => handleCommand('projects')}>[ projects ]</span>
                <span className="text-accent cursor-pointer hover:underline" onClick={() => handleCommand('skills')}>[ skills ]</span>
                <span className="text-accent cursor-pointer hover:underline" onClick={() => handleCommand('experience')}>[ experience ]</span>
                <span className="text-accent cursor-pointer hover:underline" onClick={() => handleCommand('contact')}>[ contact ]</span>
              </div>
            </div>
          )
        });
        return;
      }

      if (!input.trim()) {
        addOutput({ type: 'command', content: '', path: currentPath });
        return;
      }

      await handleCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0 && historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setInput(history[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(history[newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Simple autocomplete logic could go here
    }
  };

  const handleCommand = async (cmdStr: string) => {
    addOutput({ type: 'command', content: cmdStr, path: currentPath });
    addToHistory(cmdStr);
    setInput('');

    // Remove thinking message if exists
    const thinkingId = Math.random().toString();
    
    const result = await executeCommand(
      cmdStr, 
      currentPath, 
      setCurrentPath, 
      useTerminalStore.getState().setTheme,
      clearOutput,
      addOutput
    );

    if (result) {
      addOutput({ type: 'output', content: result });
    }
  };

  if (isBooting) {
    return (
      <div className={`min-h-screen p-4 sm:p-8 font-mono text-sm sm:text-base ${currentTheme.bg} ${currentTheme.text}`}>
        {bootLines.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
        {showLogin && (
          <div className="flex items-center mt-2">
            <span className="mr-2">{user}@{hostname} login:</span>
            <input
              ref={inputRef}
              type="text"
              value={loginInput}
              onChange={(e) => setLoginInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="bg-transparent outline-none border-none flex-1 text-inherit"
              autoFocus
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      ref={terminalRef}
      className={`min-h-screen p-4 sm:p-8 font-mono text-sm sm:text-base ${currentTheme.bg} ${currentTheme.text} overflow-y-auto`}
    >
      <div className="max-w-4xl mx-auto">
        {output.map((line) => (
          <div key={line.id} className="mb-1">
            {line.type === 'command' && (
              <div className="flex items-center break-all">
                <span className={`${currentTheme.prompt} font-bold mr-2`}>{user}@{hostname}</span>
                <span className="mr-2">:</span>
                <span className={`${currentTheme.directory} font-bold mr-2`}>{line.path}</span>
                <span className="mr-2">$</span>
                <span>{line.content}</span>
              </div>
            )}
            {line.type !== 'command' && (
              <div className="break-words">{line.content}</div>
            )}
          </div>
        ))}
        
        <div className="flex items-center mt-2">
          <span className={`${currentTheme.prompt} font-bold mr-2`}>{user}@{hostname}</span>
          <span className="mr-2">:</span>
          <span className={`${currentTheme.directory} font-bold mr-2`}>{currentPath}</span>
          <span className="mr-2">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="bg-transparent outline-none border-none flex-1 text-inherit w-full"
            autoFocus
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        <div ref={bottomRef} className="h-4" />
      </div>
    </div>
  );
}
