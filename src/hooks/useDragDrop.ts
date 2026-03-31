import { useState, useCallback } from 'react';
import type { DragItem } from '../types';

interface UseDragDropOptions {
  onDrop: (item: DragItem, targetColumnId: string, targetIndex: number) => void;
}

export function useDragDrop({ onDrop }: UseDragDropOptions) {
  const [draggedItem, setDraggedItem] = useState<DragItem | null>(null);
  const [dropTarget, setDropTarget] = useState<{ columnId: string; index: number } | null>(null);

  const handleDragStart = useCallback((item: DragItem) => {
    setDraggedItem(item);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedItem(null);
    setDropTarget(null);
  }, []);

  const handleDragOver = useCallback((columnId: string, index: number) => {
    if (draggedItem) {
      setDropTarget({ columnId, index });
    }
  }, [draggedItem]);

  const handleDrop = useCallback((targetColumnId: string, targetIndex: number) => {
    if (draggedItem) {
      onDrop(draggedItem, targetColumnId, targetIndex);
    }
    setDraggedItem(null);
    setDropTarget(null);
  }, [draggedItem, onDrop]);

  return {
    draggedItem,
    dropTarget,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDrop,
  };
}