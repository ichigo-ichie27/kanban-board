import { useState, useEffect } from 'react';
import { GlassModal, GlassButton, GlassInput } from '../UI';
import { FileUpload } from '../FileUpload';
import { useBoard } from '../../context/BoardContext';
import type { Card, Attachment } from '../../types';

interface CardModalProps {
  card: Card | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CardModal({ card, isOpen, onClose }: CardModalProps) {
  const { updateCard } = useBoard();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Card['priority']>('medium');
  const [dueDate, setDueDate] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);

  // Populate form when card changes
  useEffect(() => {
    if (card) {
      setTitle(card.title);
      setDescription(card.description);
      setPriority(card.priority);
      setDueDate(card.dueDate || '');
      setAttachments(card.attachments);
    }
  }, [card]);

  function handleSave() {
    if (!card || !title.trim()) return;

    updateCard(card.id, {
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate: dueDate || null,
      attachments,
    });
    onClose();
  }

  function handleAddAttachments(newAttachments: Attachment[]) {
    setAttachments([...attachments, ...newAttachments]);
  }

  function handleRemoveAttachment(attachmentId: string) {
    setAttachments(attachments.filter((a) => a.id !== attachmentId));
  }

  function handleClose() {
    // Reset form
    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setAttachments([]);
    onClose();
  }

  if (!card) return null;

  return (
    <GlassModal isOpen={isOpen} onClose={handleClose} title="Edit Card">
      <div className="space-y-4">
        {/* Title */}
        <GlassInput
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter card title..."
        />

        {/* Description */}
        <div>
          <label className="block text-white/80 text-sm mb-1.5">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a description..."
            rows={4}
            className="glass-input resize-none"
          />
        </div>

        {/* Priority */}
        <div>
          <label className="block text-white/80 text-sm mb-1.5">Priority</label>
          <div className="flex gap-2">
            {(['low', 'medium', 'high'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPriority(p)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                  priority === p
                    ? p === 'low'
                      ? 'bg-green-500/40 text-green-200'
                      : p === 'medium'
                      ? 'bg-yellow-500/40 text-yellow-200'
                      : 'bg-red-500/40 text-red-200'
                    : 'bg-white/10 text-white/60 hover:bg-white/20'
                }`}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Due Date */}
        <GlassInput
          label="Due Date"
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        {/* Attachments */}
        <FileUpload
          attachments={attachments}
          onAddAttachments={handleAddAttachments}
          onRemoveAttachment={handleRemoveAttachment}
        />

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-white/10">
          <GlassButton variant="secondary" onClick={handleClose} className="flex-1">
            Cancel
          </GlassButton>
          <GlassButton variant="success" onClick={handleSave} className="flex-1" disabled={!title.trim()}>
            Save Changes
          </GlassButton>
        </div>
      </div>
    </GlassModal>
  );
}