# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Status

This is a Kanban board demo application built with React, TypeScript, Vite, and Tailwind CSS.

## Commands

- `npm run dev` - Start development server (default: http://localhost:5173)
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Architecture

### Tech Stack
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS with custom glassmorphism utilities
- **State Management**: React Context + useReducer
- **Data Persistence**: LocalStorage

### Directory Structure
```
src/
├── components/
│   ├── Board/           # Main board container
│   ├── Column/          # Column component with drag-drop
│   ├── Card/            # Individual task cards
│   ├── CardModal/       # Card detail/edit modal
│   ├── FileUpload/      # File/image upload component
│   └── UI/              # Reusable glassmorphism components
├── hooks/
│   ├── useLocalStorage  # LocalStorage persistence hook
│   ├── useDragDrop      # Drag and drop logic
│   └── useFileUpload    # File handling hook
├── types/
│   └── index.ts         # TypeScript interfaces
├── utils/
│   └── fileUtils.ts     # File encoding/decoding utilities
├── context/
│   └── BoardContext.tsx # Global board state
└── App.tsx
```

### Key Features
- **CRUD Operations**: Create, read, update, delete columns and cards
- **Drag & Drop**: Move cards between columns
- **File Upload**: Upload images/files (Base64 in LocalStorage, 2MB limit)
- **Glassmorphism UI**: Frosted glass aesthetic with backdrop-blur

### State Management
Board state is managed via `BoardContext` with a reducer pattern. All changes are automatically persisted to LocalStorage under the key `kanban-board`.