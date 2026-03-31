import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import type { Board, BoardAction, Card, Column } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';

const initialBoard: Board = {
  id: 'board-1',
  title: 'My Kanban Board',
  columns: [
    { id: 'col-1', title: 'To Do', order: 0, cardIds: [] },
    { id: 'col-2', title: 'In Progress', order: 1, cardIds: [] },
    { id: 'col-3', title: 'Done', order: 2, cardIds: [] },
  ],
  cards: {},
};

function boardReducer(state: Board, action: BoardAction): Board {
  switch (action.type) {
    case 'SET_BOARD':
      return action.payload;

    case 'ADD_COLUMN': {
      const newColumn = action.payload;
      return {
        ...state,
        columns: [...state.columns, newColumn].sort((a, b) => a.order - b.order),
      };
    }

    case 'UPDATE_COLUMN': {
      const { id, updates } = action.payload;
      return {
        ...state,
        columns: state.columns.map((col) =>
          col.id === id ? { ...col, ...updates } : col
        ),
      };
    }

    case 'DELETE_COLUMN': {
      const columnId = action.payload;
      const column = state.columns.find((col) => col.id === columnId);
      if (!column) return state;

      const newCards = { ...state.cards };
      column.cardIds.forEach((cardId) => {
        delete newCards[cardId];
      });

      return {
        ...state,
        columns: state.columns.filter((col) => col.id !== columnId),
        cards: newCards,
      };
    }

    case 'ADD_CARD': {
      const card = action.payload;
      const column = state.columns.find((col) => col.id === card.columnId);
      if (!column) return state;

      return {
        ...state,
        cards: { ...state.cards, [card.id]: card },
        columns: state.columns.map((col) =>
          col.id === card.columnId
            ? { ...col, cardIds: [...col.cardIds, card.id] }
            : col
        ),
      };
    }

    case 'UPDATE_CARD': {
      const { id, updates } = action.payload;
      return {
        ...state,
        cards: {
          ...state.cards,
          [id]: { ...state.cards[id], ...updates, updatedAt: new Date().toISOString() },
        },
      };
    }

    case 'DELETE_CARD': {
      const cardId = action.payload;
      const card = state.cards[cardId];
      if (!card) return state;

      const newCards = { ...state.cards };
      delete newCards[cardId];

      return {
        ...state,
        cards: newCards,
        columns: state.columns.map((col) =>
          col.id === card.columnId
            ? { ...col, cardIds: col.cardIds.filter((id) => id !== cardId) }
            : col
        ),
      };
    }

    case 'MOVE_CARD': {
      const { cardId, targetColumnId, targetIndex } = action.payload;
      const card = state.cards[cardId];
      if (!card) return state;

      const sourceColumnId = card.columnId;
      const newCards = {
        ...state.cards,
        [cardId]: { ...card, columnId: targetColumnId },
      };

      let newColumns = [...state.columns];

      // Remove from source column
      newColumns = newColumns.map((col) => {
        if (col.id === sourceColumnId) {
          return { ...col, cardIds: col.cardIds.filter((id) => id !== cardId) };
        }
        return col;
      });

      // Add to target column
      newColumns = newColumns.map((col) => {
        if (col.id === targetColumnId) {
          const newCardIds = [...col.cardIds];
          newCardIds.splice(targetIndex, 0, cardId);
          return { ...col, cardIds: newCardIds };
        }
        return col;
      });

      return { ...state, cards: newCards, columns: newColumns };
    }

    case 'REORDER_CARDS': {
      const { columnId, cardIds } = action.payload;
      return {
        ...state,
        columns: state.columns.map((col) =>
          col.id === columnId ? { ...col, cardIds } : col
        ),
      };
    }

    default:
      return state;
  }
}

interface BoardContextType {
  board: Board;
  dispatch: React.Dispatch<BoardAction>;
  addColumn: (title: string) => void;
  updateColumn: (id: string, updates: Partial<Column>) => void;
  deleteColumn: (id: string) => void;
  addCard: (card: Omit<Card, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCard: (id: string, updates: Partial<Card>) => void;
  deleteCard: (id: string) => void;
  moveCard: (cardId: string, targetColumnId: string, targetIndex: number) => void;
}

const BoardContext = createContext<BoardContextType | null>(null);

export function BoardProvider({ children }: { children: ReactNode }) {
  const [storedBoard, setStoredBoard] = useLocalStorage<Board>('kanban-board', initialBoard);
  const [board, dispatch] = useReducer(boardReducer, storedBoard);

  // Sync to localStorage whenever board changes
  useEffect(() => {
    setStoredBoard(board);
  }, [board, setStoredBoard]);

  const addColumn = (title: string) => {
    const newColumn: Column = {
      id: `col-${Date.now()}`,
      title,
      order: board.columns.length,
      cardIds: [],
    };
    dispatch({ type: 'ADD_COLUMN', payload: newColumn });
  };

  const updateColumn = (id: string, updates: Partial<Column>) => {
    dispatch({ type: 'UPDATE_COLUMN', payload: { id, updates } });
  };

  const deleteColumn = (id: string) => {
    dispatch({ type: 'DELETE_COLUMN', payload: id });
  };

  const addCard = (cardData: Omit<Card, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const card: Card = {
      ...cardData,
      id: `card-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    dispatch({ type: 'ADD_CARD', payload: card });
  };

  const updateCard = (id: string, updates: Partial<Card>) => {
    dispatch({ type: 'UPDATE_CARD', payload: { id, updates } });
  };

  const deleteCard = (id: string) => {
    dispatch({ type: 'DELETE_CARD', payload: id });
  };

  const moveCard = (cardId: string, targetColumnId: string, targetIndex: number) => {
    dispatch({ type: 'MOVE_CARD', payload: { cardId, targetColumnId, targetIndex } });
  };

  return (
    <BoardContext.Provider
      value={{
        board,
        dispatch,
        addColumn,
        updateColumn,
        deleteColumn,
        addCard,
        updateCard,
        deleteCard,
        moveCard,
      }}
    >
      {children}
    </BoardContext.Provider>
  );
}

export function useBoard() {
  const context = useContext(BoardContext);
  if (!context) {
    throw new Error('useBoard must be used within a BoardProvider');
  }
  return context;
}