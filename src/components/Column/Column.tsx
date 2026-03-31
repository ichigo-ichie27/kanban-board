import { useState, useCallback } from 'react';
import { useBoard } from '../../context/BoardContext';
import { Card } from '../Card';
import { GlassButton } from '../UI';
import type { Card as CardType, DragItem } from '../../types';

interface ColumnProps {
  id: string;
  title: string;
  cards: CardType[];
  onCardClick: (card: CardType) => void;
  onDragStart: (item: DragItem) => void;
  onDragEnd: () => void;
  onDragOver: (columnId: string, index: number) => void;
  onDrop: (columnId: string, index: number) => void;
  dropTarget: { columnId: string; index: number } | null;
}

export function Column({
  id,
  title,
  cards,
  onCardClick,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  dropTarget,
}: ColumnProps) {
  const { deleteColumn, addCard } = useBoard();
  const [showNewCard, setShowNewCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(title);

  const handleAddCard = useCallback(() => {
    if (!newCardTitle.trim()) return;

    addCard({
      title: newCardTitle.trim(),
      description: '',
      columnId: id,
      priority: 'medium',
      dueDate: null,
      attachments: [],
    });

    setNewCardTitle('');
    setShowNewCard(false);
  }, [newCardTitle, id, addCard]);

  const handleColumnDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      // Calculate which index we're hovering over
      const rect = e.currentTarget.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const cardHeight = 80; // Approximate card height
      const index = Math.floor(y / cardHeight);
      onDragOver(id, Math.min(index, cards.length));
    },
    [id, cards.length, onDragOver]
  );

  const handleColumnDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      // Drop at the end of the column
      onDrop(id, cards.length);
    },
    [id, cards.length, onDrop]
  );

  const handleDeleteColumn = useCallback(() => {
    if (window.confirm(`Delete "${title}" and all its cards?`)) {
      deleteColumn(id);
    }
  }, [id, title, deleteColumn]);

  return (
    <div className="flex-shrink-0 w-72 flex flex-col glass max-h-full">
      {/* Column header */}
      <div className="p-3 border-b border-white/10 flex items-center justify-between">
        {isEditingTitle ? (
          <input
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={() => setIsEditingTitle(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setIsEditingTitle(false);
              if (e.key === 'Escape') {
                setEditedTitle(title);
                setIsEditingTitle(false);
              }
            }}
            className="glass-input text-sm py-1"
            autoFocus
          />
        ) : (
          <h3
            className="text-white font-semibold cursor-pointer hover:bg-white/10 px-2 py-1 rounded"
            onClick={() => setIsEditingTitle(true)}
          >
            {title}
            <span className="ml-2 text-white/50 text-sm font-normal">
              {cards.length}
            </span>
          </h3>
        )}
        <button
          onClick={handleDeleteColumn}
          className="p-1 text-white/50 hover:text-red-300 hover:bg-red-500/20 rounded transition-colors"
          title="Delete column"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Cards container */}
      <div
        className="flex-1 overflow-y-auto p-2 space-y-2 min-h-[100px]"
        onDragOver={handleColumnDragOver}
        onDrop={handleColumnDrop}
      >
        {/* Drop indicator at top */}
        {dropTarget?.columnId === id && dropTarget?.index === 0 && (
          <div className="h-2 bg-white/30 rounded-lg mb-2" />
        )}

        {cards.map((card, index) => (
          <div key={card.id}>
            <div className="relative">
              <Card
                card={card}
                onClick={() => onCardClick(card)}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'move';
                  onDragStart({
                    cardId: card.id,
                    sourceColumnId: id,
                    sourceIndex: index,
                  });
                }}
                onDragEnd={onDragEnd}
              />
            </div>
            {/* Drop indicator between cards */}
            {dropTarget?.columnId === id && dropTarget?.index === index + 1 && (
              <div className="h-2 bg-white/30 rounded-lg my-2" />
            )}
          </div>
        ))}
      </div>

      {/* Add card section */}
      <div className="p-2 border-t border-white/10">
        {showNewCard ? (
          <div className="space-y-2">
            <input
              type="text"
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddCard();
                if (e.key === 'Escape') {
                  setShowNewCard(false);
                  setNewCardTitle('');
                }
              }}
              placeholder="Enter card title..."
              className="glass-input text-sm"
              autoFocus
            />
            <div className="flex gap-2">
              <GlassButton size="sm" onClick={handleAddCard} className="flex-1">
                Add
              </GlassButton>
              <GlassButton
                size="sm"
                variant="secondary"
                onClick={() => {
                  setShowNewCard(false);
                  setNewCardTitle('');
                }}
              >
                Cancel
              </GlassButton>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowNewCard(true)}
            className="w-full py-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors text-sm flex items-center justify-center gap-1"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Card
          </button>
        )}
      </div>
    </div>
  );
}