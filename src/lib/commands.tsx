import React, { useState, useEffect } from 'react';
import { useTerminalStore } from '../store/terminalStore';
import { fileSystem, resolvePath, FileNode } from './filesystem';
import { themes, ThemeName } from './themes';
import { motion } from 'framer-motion';

// Helper components for complex outputs
const Neofetch = () => (
  <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 my-4">
    <div className="text-accent font-bold whitespace-pre font-mono text-xs sm:text-sm">
{`██████╗ ███████╗██╗   ██╗
██╔══██╗██╔════╝██║   ██║
██║  ██║█████╗  ██║   ██║
██║  ██║██╔══╝  ╚██╗ ██╔╝
██████╔╝███████╗ ╚████╔╝
╚═════╝ ╚══════╝  ╚═══╝`}
    </div>
    <div className="flex flex-col gap-1">
      <div><span className="text-accent font-bold">dev</span>@<span className="text-accent font-bold">portfolio</span></div>
      <div className="text-gray-500">-------------------</div>
      <div><span className="text-accent font-bold">OS:</span> DevOS 3.0 x86_64</div>
      <div><span className="text-accent font-bold">Host:</span> Web Browser</div>
      <div><span className="text-accent font-bold">Kernel:</span> 5.15.0-generic</div>
      <div><span className="text-accent font-bold">Uptime:</span> {Math.floor(performance.now() / 60000)} mins</div>
      <div><span className="text-accent font-bold">Packages:</span> 1337 (npm)</div>
      <div><span className="text-accent font-bold">Shell:</span> bash 5.1.16</div>
      <div><span className="text-accent font-bold">Role:</span> Full Stack Developer</div>
      <div><span className="text-accent font-bold">Stack:</span> Next.js, React, MongoDB, AWS</div>
      <div><span className="text-accent font-bold">Location:</span> India</div>
      <div><span className="text-accent font-bold">GitHub:</span> github.com/dev</div>
      <div className="flex gap-2 mt-2">
        <div className="w-4 h-4 bg-black"></div>
        <div className="w-4 h-4 bg-red-500"></div>
        <div className="w-4 h-4 bg-green-500"></div>
        <div className="w-4 h-4 bg-yellow-500"></div>
        <div className="w-4 h-4 bg-blue-500"></div>
        <div className="w-4 h-4 bg-purple-500"></div>
        <div className="w-4 h-4 bg-cyan-500"></div>
        <div className="w-4 h-4 bg-white"></div>
      </div>
    </div>
  </div>
);

const SkillBar = ({ name, percent }: { name: string, percent: number }) => {
  const [width, setWidth] = useState(0);
  
  useEffect(() => {
    const timer = setTimeout(() => setWidth(percent), 100);
    return () => clearTimeout(timer);
  }, [percent]);

  const totalBlocks = 20;
  const filledBlocks = Math.floor((width / 100) * totalBlocks);
  const emptyBlocks = totalBlocks - filledBlocks;
  
  const bar = '█'.repeat(filledBlocks) + '░'.repeat(emptyBlocks);

  return (
    <div className="flex items-center gap-4 my-1">
      <div className="w-24 text-accent font-bold">{name}</div>
      <div className="text-success">[{bar}]</div>
      <div className="w-12 text-right">{width}%</div>
    </div>
  );
};

const Skills = () => (
  <div className="my-4">
    <div className="text-accent font-bold mb-2">Technical Skills</div>
    <SkillBar name="JavaScript" percent={95} />
    <SkillBar name="React" percent={90} />
    <SkillBar name="Next.js" percent={88} />
    <SkillBar name="TypeScript" percent={85} />
    <SkillBar name="Node.js" percent={85} />
    <SkillBar name="MongoDB" percent={82} />
    <SkillBar name="AWS" percent={75} />
    <SkillBar name="Docker" percent={70} />
  </div>
);

const Projects = () => (
  <div className="my-4">
    <div className="text-accent font-bold mb-2">Select a project to view details:</div>
    <div className="grid grid-cols-1 gap-2">
      <div className="flex gap-4"><span className="text-success">1</span> <span>→ AI Code Assistant</span></div>
      <div className="flex gap-4"><span className="text-success">2</span> <span>→ DevOS Portfolio</span></div>
      <div className="flex gap-4"><span className="text-success">3</span> <span>→ Cloud Deployment Tool</span></div>
    </div>
    <div className="mt-4 text-gray-400 italic">Type a number (1-3) to view project details.</div>
  </div>
);

const GitLog = () => (
  <div className="my-4 flex flex-col gap-4">
    <div>
      <div className="text-yellow-500 font-bold">commit 91a3f4b2c1d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7</div>
      <div>Author: Dev &lt;dev@portfolio&gt;</div>
      <div>Date:   Sun Mar 15 10:30:00 2026 +0000</div>
      <div className="mt-2 ml-4">Added AI Code Assistant project</div>
    </div>
    <div>
      <div className="text-yellow-500 font-bold">commit 81b2c1d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9</div>
      <div>Author: Dev &lt;dev@portfolio&gt;</div>
      <div>Date:   Sat Mar 14 15:45:00 2026 +0000</div>
      <div className="mt-2 ml-4">Updated portfolio skills</div>
    </div>
    <div>
      <div className="text-yellow-500 font-bold">commit 72a9e3f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1</div>
      <div>Author: Dev &lt;dev@portfolio&gt;</div>
      <div>Date:   Fri Mar 13 09:15:00 2026 +0000</div>
      <div className="mt-2 ml-4">Initial DevOS release</div>
    </div>
  </div>
);

export const executeCommand = async (
  cmdStr: string, 
  currentPath: string, 
  setCurrentPath: (path: string) => void,
  setTheme: (theme: ThemeName) => void,
  clearOutput: () => void,
  addOutput: (line: any) => void
): Promise<React.ReactNode | string | null> => {
  const args = cmdStr.trim().split(/\s+/);
  const cmd = args[0].toLowerCase();

  if (!cmd) return null;

  switch (cmd) {
    case 'help':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 my-2">
          <div><span className="text-success font-bold">ls</span> - List directory contents</div>
          <div><span className="text-success font-bold">cd</span> - Change directory</div>
          <div><span className="text-success font-bold">pwd</span> - Print working directory</div>
          <div><span className="text-success font-bold">cat</span> - Concatenate files and print</div>
          <div><span className="text-success font-bold">clear</span> - Clear the terminal screen</div>
          <div><span className="text-success font-bold">whoami</span> - Print effective userid</div>
          <div><span className="text-success font-bold">date</span> - Print the system date and time</div>
          <div><span className="text-success font-bold">theme</span> - Change terminal theme</div>
          <div><span className="text-success font-bold">neofetch</span> - System information tool</div>
          <div><span className="text-success font-bold">skills</span> - Interactive skills visualizer</div>
          <div><span className="text-success font-bold">projects</span> - List portfolio projects</div>
          <div><span className="text-success font-bold">git log</span> - View repository history</div>
          <div><span className="text-success font-bold">ask</span> - Ask the AI assistant</div>
          <div><span className="text-success font-bold">tour</span> - Start guided portfolio tour</div>
        </div>
      );

    case 'ls': {
      const targetPath = args[1] || '.';
      const { node } = resolvePath(currentPath, targetPath);
      
      if (!node) return <div className="text-error">ls: cannot access '{targetPath}': No such file or directory</div>;
      if (node.type !== 'directory') return <div>{node.name}</div>;
      
      if (!node.children || Object.keys(node.children).length === 0) return null;

      return (
        <div className="flex flex-wrap gap-4 my-2">
          {Object.values(node.children).map(child => (
            <span key={child.name} className={
              child.type === 'directory' ? 'text-accent font-bold' : 
              child.type === 'executable' ? 'text-success font-bold' : ''
            }>
              {child.name}{child.type === 'directory' ? '/' : child.type === 'executable' ? '*' : ''}
            </span>
          ))}
        </div>
      );
    }

    case 'cd': {
      const targetPath = args[1] || '~';
      const { node, path } = resolvePath(currentPath, targetPath);
      
      if (!node) return <div className="text-error">cd: {targetPath}: No such file or directory</div>;
      if (node.type !== 'directory') return <div className="text-error">cd: {targetPath}: Not a directory</div>;
      
      setCurrentPath(path);
      return null;
    }

    case 'pwd':
      return <div>{currentPath.replace('~', '/home/dev')}</div>;

    case 'cat': {
      if (!args[1]) return <div className="text-error">cat: missing operand</div>;
      
      const { node } = resolvePath(currentPath, args[1]);
      if (!node) return <div className="text-error">cat: {args[1]}: No such file or directory</div>;
      if (node.type === 'directory') return <div className="text-error">cat: {args[1]}: Is a directory</div>;
      
      return <div className="whitespace-pre-wrap my-2">{node.content as string}</div>;
    }

    case 'clear':
      clearOutput();
      return null;

    case 'whoami':
      return <div>dev</div>;

    case 'date':
      return <div>{new Date().toString()}</div>;

    case 'echo':
      return <div>{args.slice(1).join(' ')}</div>;

    case 'neofetch':
      return <Neofetch />;

    case 'skills':
      return <Skills />;

    case 'projects':
      return <Projects />;

    case 'git':
      if (args[1] === 'log') return <GitLog />;
      return <div className="text-error">git: '{args[1]}' is not a git command. See 'git --help'.</div>;

    case 'theme': {
      const newTheme = args[1] as ThemeName;
      if (!newTheme) {
        return (
          <div className="my-2">
            <div>Available themes:</div>
            <div className="flex gap-4 mt-2">
              {Object.keys(themes).map(t => <span key={t} className="text-accent">{t}</span>)}
            </div>
            <div className="mt-2 text-gray-400">Usage: theme &lt;name&gt;</div>
          </div>
        );
      }
      
      if (themes[newTheme]) {
        setTheme(newTheme);
        return <div className="text-success">Theme changed to {newTheme}</div>;
      }
      return <div className="text-error">Theme '{newTheme}' not found.</div>;
    }

    case 'sudo':
      if (args[1] === 'hire' && args[2] === 'dev') {
        return (
          <div className="my-2">
            <div className="text-success font-bold">Permission granted.</div>
            <div>Opening resume... (Simulated)</div>
            <div className="mt-2 text-accent">Contact: dev@example.com</div>
          </div>
        );
      }
      return <div className="text-error">dev is not in the sudoers file. This incident will be reported.</div>;

    case 'coffee':
      return (
        <div className="my-2">
          <div className="text-yellow-500">Brewing developer coffee ☕...</div>
          <div className="text-success mt-2">Ready. +10 Coding Speed.</div>
        </div>
      );

    case 'ask': {
      const question = args.slice(1).join(' ').replace(/['"]/g, '');
      if (!question) return <div className="text-error">Usage: ask "your question here"</div>;
      
      addOutput({ type: 'system', content: <div className="text-accent animate-pulse">Thinking...</div> });
      
      try {
        const response = await fetch('/api/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question })
        });
        
        if (!response.ok) throw new Error('Failed to get response');
        
        const data = await response.json();
        return <div className="my-2 text-success whitespace-pre-wrap">{data.answer}</div>;
      } catch (error) {
        return <div className="text-error">Error connecting to AI Assistant. Please try again later.</div>;
      }
    }

    case 'tour':
      return (
        <div className="my-2">
          <div className="text-accent font-bold">Starting portfolio tour...</div>
          <div className="mt-2 text-gray-400">The tour feature is currently running in manual mode.</div>
          <div className="mt-2">Try these commands:</div>
          <ul className="list-disc ml-6 mt-2">
            <li><span className="text-success">cat about.txt</span></li>
            <li><span className="text-success">skills</span></li>
            <li><span className="text-success">projects</span></li>
            <li><span className="text-success">neofetch</span></li>
          </ul>
        </div>
      );

    case '1':
    case '2':
    case '3':
      return (
        <div className="my-4 border border-gray-700 p-4 rounded bg-black/50">
          <div className="text-accent font-bold text-xl mb-2">
            {cmd === '1' ? 'AI Code Assistant' : cmd === '2' ? 'DevOS Portfolio' : 'Cloud Deployment Tool'}
          </div>
          <div className="mb-4">
            {cmd === '1' ? 'A context-aware code assistant powered by Gemini AI. Helps developers write, debug, and refactor code faster.' : 
             cmd === '2' ? 'An immersive, terminal-based portfolio built with Next.js and React. Simulates a full Linux environment in the browser.' : 
             'A CLI tool for deploying full-stack applications to AWS with a single command. Handles infrastructure as code and CI/CD pipelines.'}
          </div>
          <div className="flex gap-2 mb-4">
            <span className="px-2 py-1 bg-gray-800 text-xs rounded text-gray-300">React</span>
            <span className="px-2 py-1 bg-gray-800 text-xs rounded text-gray-300">Node.js</span>
            <span className="px-2 py-1 bg-gray-800 text-xs rounded text-gray-300">MongoDB</span>
          </div>
          <div className="flex gap-4">
            <a href="#" className="text-success hover:underline">[ View Source ]</a>
            <a href="#" className="text-accent hover:underline">[ Live Demo ]</a>
          </div>
        </div>
      );

    default:
      return <div className="text-error">{cmd}: command not found</div>;
  }
};
