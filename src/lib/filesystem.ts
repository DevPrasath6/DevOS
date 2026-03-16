import React from 'react';

export interface FileNode {
  name: string;
  type: 'file' | 'directory' | 'executable';
  content?: string | (() => React.ReactNode);
  children?: Record<string, FileNode>;
  permissions: string;
  owner: string;
  size: number;
  date: string;
}

export const fileSystem: Record<string, FileNode> = {
  '~': {
    name: '~',
    type: 'directory',
    permissions: 'drwxr-xr-x',
    owner: 'dev',
    size: 4096,
    date: 'Mar 15 10:00',
    children: {
      'about.txt': {
        name: 'about.txt',
        type: 'file',
        permissions: '-rw-r--r--',
        owner: 'dev',
        size: 1024,
        date: 'Mar 15 10:01',
        content: "Hi, I'm Dev.\nI'm a Full Stack Developer specializing in Cloud, AI, and Web Systems.\nI love building scalable architectures and immersive user experiences."
      },
      'skills.json': {
        name: 'skills.json',
        type: 'file',
        permissions: '-rw-r--r--',
        owner: 'dev',
        size: 2048,
        date: 'Mar 15 10:02',
        content: '{\n  "languages": ["JavaScript", "TypeScript", "Python", "Go"],\n  "frontend": ["React", "Next.js", "TailwindCSS"],\n  "backend": ["Node.js", "Express", "MongoDB", "PostgreSQL"],\n  "cloud": ["AWS", "Docker", "Kubernetes"]\n}'
      },
      'contact.md': {
        name: 'contact.md',
        type: 'file',
        permissions: '-rw-r--r--',
        owner: 'dev',
        size: 512,
        date: 'Mar 15 10:03',
        content: '# Contact Info\n\nEmail: dev@example.com\nGitHub: github.com/dev\nLinkedIn: linkedin.com/in/dev'
      },
      'resume.pdf': {
        name: 'resume.pdf',
        type: 'file',
        permissions: '-rw-r--r--',
        owner: 'dev',
        size: 102400,
        date: 'Mar 15 10:04',
        content: 'Binary file (resume.pdf). Type `resume` to view.'
      },
      'projects': {
        name: 'projects',
        type: 'directory',
        permissions: 'drwxr-xr-x',
        owner: 'dev',
        size: 4096,
        date: 'Mar 15 10:05',
        children: {
          'ai-assistant.md': {
            name: 'ai-assistant.md',
            type: 'file',
            permissions: '-rw-r--r--',
            owner: 'dev',
            size: 1500,
            date: 'Mar 15 10:06',
            content: '# AI Code Assistant\n\nA context-aware code assistant powered by Gemini AI. Helps developers write, debug, and refactor code faster.'
          },
          'dev-os.md': {
            name: 'dev-os.md',
            type: 'file',
            permissions: '-rw-r--r--',
            owner: 'dev',
            size: 1200,
            date: 'Mar 15 10:07',
            content: '# DevOS Terminal Portfolio\n\nAn immersive, terminal-based portfolio built with Next.js and React. Simulates a full Linux environment in the browser.'
          },
          'cloud-deployer.md': {
            name: 'cloud-deployer.md',
            type: 'file',
            permissions: '-rw-r--r--',
            owner: 'dev',
            size: 1800,
            date: 'Mar 15 10:08',
            content: '# Cloud Deployment Tool\n\nA CLI tool for deploying full-stack applications to AWS with a single command. Handles infrastructure as code and CI/CD pipelines.'
          }
        }
      },
      'experience': {
        name: 'experience',
        type: 'directory',
        permissions: 'drwxr-xr-x',
        owner: 'dev',
        size: 4096,
        date: 'Mar 15 10:09',
        children: {
          'timeline.log': {
            name: 'timeline.log',
            type: 'file',
            permissions: '-rw-r--r--',
            owner: 'dev',
            size: 3000,
            date: 'Mar 15 10:10',
            content: '[2023-Present] Senior Full Stack Engineer @ TechCorp\n- Architected microservices\n- Led a team of 5 developers\n\n[2021-2023] Full Stack Developer @ StartupX\n- Built MVP from scratch\n- Scaled to 100k users'
          }
        }
      },
      'certs': {
        name: 'certs',
        type: 'directory',
        permissions: 'drwxr-xr-x',
        owner: 'dev',
        size: 4096,
        date: 'Mar 15 10:11',
        children: {}
      },
      'playground': {
        name: 'playground',
        type: 'directory',
        permissions: 'drwxr-xr-x',
        owner: 'dev',
        size: 4096,
        date: 'Mar 15 10:12',
        children: {
          'run-ai': {
            name: 'run-ai',
            type: 'executable',
            permissions: '-rwxr-xr-x',
            owner: 'dev',
            size: 8192,
            date: 'Mar 15 10:13',
            content: 'Executing AI Assistant Demo...'
          }
        }
      }
    }
  }
};

export function resolvePath(currentPath: string, targetPath: string): { node: FileNode | null, path: string } {
  if (targetPath === '/') return { node: fileSystem['~'], path: '~' };
  if (targetPath === '~') return { node: fileSystem['~'], path: '~' };
  
  let parts = targetPath.split('/').filter(Boolean);
  let current: FileNode | undefined = fileSystem['~'];
  let resolvedPath = currentPath;

  if (targetPath.startsWith('/')) {
    current = fileSystem['~'];
    resolvedPath = '~';
  } else {
    // Navigate to current path first
    const currentParts = currentPath === '~' ? [] : currentPath.replace(/^~\//, '').split('/');
    for (const part of currentParts) {
      if (current && current.children && current.children[part]) {
        current = current.children[part];
      }
    }
  }

  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      if (resolvedPath === '~') continue;
      const pathParts = resolvedPath.split('/');
      pathParts.pop();
      resolvedPath = pathParts.join('/') || '~';
      
      // Re-resolve from root
      current = fileSystem['~'];
      const newParts = resolvedPath === '~' ? [] : resolvedPath.replace(/^~\//, '').split('/');
      for (const p of newParts) {
        if (current && current.children && current.children[p]) {
          current = current.children[p];
        }
      }
      continue;
    }

    if (current && current.children && current.children[part]) {
      current = current.children[part];
      resolvedPath = resolvedPath === '~' ? `~/${part}` : `${resolvedPath}/${part}`;
    } else {
      return { node: null, path: '' };
    }
  }

  return { node: current || null, path: resolvedPath };
}
