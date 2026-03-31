export interface Attachment {
  id: string;
  name: string;
  type: string;
  data: string; // Base64 encoded data
  size: number;
}

export interface Card {
  id: string;
  title: string;
  description: string;
  columnId: string;
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
}

export interface Column {
  id: string;
  title: string;
  order: number;
  cardIds: string[];
}

export interface Board {
  id: string;
  title: string;
  columns: Column[];
  cards: Record<string, Card>;
}

export type BoardAction =
  | { type: 'SET_BOARD'; payload: Board }
  | { type: 'ADD_COLUMN'; payload: Column }
  | { type: 'UPDATE_COLUMN'; payload: { id: string; updates: Partial<Column> } }
  | { type: 'DELETE_COLUMN'; payload: string }
  | { type: 'ADD_CARD'; payload: Card }
  | { type: 'UPDATE_CARD'; payload: { id: string; updates: Partial<Card> } }
  | { type: 'DELETE_CARD'; payload: string }
  | { type: 'MOVE_CARD'; payload: { cardId: string; targetColumnId: string; targetIndex: number } }
  | { type: 'REORDER_CARDS'; payload: { columnId: string; cardIds: string[] } };

export interface DragItem {
  cardId: string;
  sourceColumnId: string;
  sourceIndex: number;
}