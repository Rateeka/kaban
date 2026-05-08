// src/components/board/TaskCard.jsx

import { Draggable } from '@hello-pangea/dnd';
import { 
  Calendar, 
  AlignLeft, 
  Paperclip, 
  MoreHorizontal,
  Clock,
  CheckCircle2,
  Edit2
} from 'lucide-react';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import { format } from 'date-fns';

export default function TaskCard({ task, index, onClick, isDoneColumn }) {
  const priorityColors = {
    low: 'bg-green-500/10 text-green-500 border-green-500/20',
    medium: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    high: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    critical: 'bg-red-500/10 text-red-500 border-red-500/20',
  };

  const isOverdue = task.deadline && new Date(task.deadline) < new Date() && task.status !== 'Done';

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className={`
            group relative bg-[var(--bg-surface)] p-4 rounded-xl border border-[var(--border)] 
            hover:border-[var(--accent)] hover:shadow-xl hover:shadow-[var(--accent-glow)] 
            transition-all duration-200 mb-3 cursor-grab active:cursor-grabbing
            ${snapshot.isDragging ? 'shadow-2xl border-[var(--accent)] scale-[1.02] z-50' : ''}
          `}
        >
          {/* Priority Badge */}
          <div className="flex items-center justify-between mb-3">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${priorityColors[task.priority] || priorityColors.medium}`}>
              {task.priority || 'medium'}
            </span>
            <button className="text-[var(--text-muted)] hover:text-[var(--accent)] p-1 opacity-0 group-hover:opacity-100 transition-opacity" title="Edit Task">
              <Edit2 size={14} />
            </button>
          </div>

          <div className="flex items-start justify-between gap-2 mb-2">
            <h4 className={`font-semibold leading-snug group-hover:text-[var(--accent)] transition-colors ${isDoneColumn ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
              {task.title}
            </h4>
            {isDoneColumn && (
              <CheckCircle2 size={16} className="text-[var(--success)] flex-shrink-0 mt-0.5" />
            )}
          </div>

          {task.description && (
            <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mb-4 leading-relaxed">
              {task.description}
            </p>
          )}

          {task.tags && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4">
              {task.tags.map(tag => (
                <span key={tag} className="px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)] text-[10px] font-medium border border-[var(--border)]">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-[var(--border)]">
            <div className="flex items-center gap-3">
              {task.deadline && (
                <div className={`flex items-center gap-1.5 text-[10px] font-medium ${isOverdue ? 'text-[var(--danger)]' : 'text-[var(--text-muted)]'}`}>
                  <Clock size={12} />
                  {format(new Date(task.deadline), 'MMM d')}
                </div>
              )}
              {task.description && (
                <div className="text-[var(--text-muted)]" title="This task has a description">
                  <AlignLeft size={12} />
                </div>
              )}
            </div>

            <div className="flex -space-x-1.5">
              {task.assignees?.map((name, i) => (
                <Avatar key={i} name={name} size="xs" className="ring-2 ring-[var(--bg-surface)]" />
              ))}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}
