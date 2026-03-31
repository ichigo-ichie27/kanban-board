import { useBoard } from '../../context/BoardContext';
import type { Card as CardType } from '../../types';
import { isImageFile, getFileIcon } from '../../utils/fileUtils';

interface CardProps {
  card: CardType;
  onClick: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: () => void;
  isDragging?: boolean;
}

const priorityColors = {
  low: 'bg-green-400/30 text-green-200',
  medium: 'bg-yellow-400/30 text-yellow-200',
  high: 'bg-red-400/30 text-red-200',
};

export function Card({ card, onClick, onDragStart, onDragEnd, isDragging }: CardProps) {
  const { deleteCard } = useBoard();

  function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    deleteCard(card.id);
  }

  const imageAttachment = card.attachments.find((a) => isImageFile(a.type));
  const hasAttachments = card.attachments.length > 0;
  const isOverdue = card.dueDate && new Date(card.dueDate) < new Date();

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className={`glass-card p-3 cursor-pointer hover:bg-white/20 transition-all duration-200 group ${
        isDragging ? 'opacity-50 rotate-2 scale-105' : ''
      }`}
    >
      {/* Image preview */}
      {imageAttachment && (
        <div className="mb-2 -mx-3 -mt-3 overflow-hidden rounded-t-lg">
          <img
            src={imageAttachment.data}
            alt={imageAttachment.name}
            className="w-full h-32 object-cover"
          />
        </div>
      )}

      {/* Title */}
      <h4 className="text-white font-medium mb-2 line-clamp-2">{card.title}</h4>

      {/* Description preview */}
      {card.description && (
        <p className="text-white/60 text-sm mb-2 line-clamp-2">{card.description}</p>
      )}

      {/* Meta info */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Priority badge */}
        <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColors[card.priority]}`}>
          {card.priority}
        </span>

        {/* Due date */}
        {card.dueDate && (
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${
              isOverdue
                ? 'bg-red-500/40 text-red-200'
                : 'bg-white/10 text-white/70'
            }`}
          >
            {new Date(card.dueDate).toLocaleDateString()}
          </span>
        )}

        {/* Attachment count */}
        {hasAttachments && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/70 flex items-center gap-1">
            <span>{getFileIcon(card.attachments[0].type)}</span>
            {card.attachments.length}
          </span>
        )}
      </div>

      {/* Delete button (shown on hover) */}
      <button
        onClick={handleDelete}
        className="absolute top-2 right-2 p-1.5 bg-white/10 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-500/50 transition-all"
      >
        <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );
}