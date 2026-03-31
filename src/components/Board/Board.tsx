import { useState, useCallback } from 'react';
import { useBoard } from '../../context/BoardContext';
import { Column } from '../Column';
import { CardModal } from '../CardModal';
import { GlassButton } from '../UI';
import { useDragDrop } from '../../hooks/useDragDrop';
import type { Card, DragItem } from '../../types';

export function Board() {
  const { board, addColumn, moveCard } = useBoard();
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [showAddColumn, setShowAddColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');

  const onDropCallback = useCallback(
    (item: DragItem, targetColumnId: string, targetIndex: number) => {
      moveCard(item.cardId, targetColumnId, targetIndex);
    },
    [moveCard]
  );

  const { draggedItem, dropTarget, handleDragStart, handleDragEnd, handleDragOver, handleDrop } =
    useDragDrop({ onDrop: onDropCallback });

  const handleAddColumn = useCallback(() => {
    if (!newColumnTitle.trim()) return;
    addColumn(newColumnTitle.trim());
    setNewColumnTitle('');
    setShowAddColumn(false);
  }, [newColumnTitle, addColumn]);

  const handleCardClick = useCallback((card: Card) => {
    setEditingCard(card);
  }, []);

  const handleCloseModal = useCallback(() => {
    setEditingCard(null);
  }, []);

  return (
    <div className="h-full overflow-x-auto p-4">
      <div className="flex gap-4 h-full items-start">
        {/* Columns */}
        {board.columns.map((column) => {
          const cards = column.cardIds.map((cardId) => board.cards[cardId]).filter(Boolean);
          return (
            <Column
              key={column.id}
              id={column.id}
              title={column.title}
              cards={cards}
              onCardClick={handleCardClick}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              dropTarget={dropTarget}
            />
          );
        })}

        {/* Add column */}
        <div className="flex-shrink-0 w-72">
          {showAddColumn ? (
            <div className="glass p-3 space-y-2">
              <input
                type="text"
                value={newColumnTitle}
                onChange={(e) => setNewColumnTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddColumn();
                  if (e.key === 'Escape') {
                    setShowAddColumn(false);
                    setNewColumnTitle('');
                  }
                }}
                placeholder="Enter column title..."
                className="glass-input text-sm"
                autoFocus
              />
              <div className="flex gap-2">
                <GlassButton size="sm" onClick={handleAddColumn} className="flex-1">
                  Add Column
                </GlassButton>
                <GlassButton
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setShowAddColumn(false);
                    setNewColumnTitle('');
                  }}
                >
                  Cancel
                </GlassButton>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddColumn(true)}
              className="w-full py-3 glass text-white/70 hover:text-white hover:bg-white/20 transition-all rounded-lg flex items-center justify-center gap-2"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Column
            </button>
          )}
        </div>
      </div>

      {/* Card Modal */}
      <CardModal card={editingCard} isOpen={!!editingCard} onClose={handleCloseModal} />

      {/* Dragged item overlay */}
      {draggedItem && (
        <div className="fixed bottom-4 left-4 glass px-3 py-2 text-white/80 text-sm z-50">
          Moving card...
        </div>
      )}
    </div>
  );
}