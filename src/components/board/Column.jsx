// src/components/board/Column.jsx

import { useState, useRef, useEffect } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { MoreVertical, Plus, Trash2, Edit2 } from 'lucide-react';
import TaskCard from './TaskCard';
import EditColumnModal from '../modals/EditColumnModal';

export default function Column({ 
  column, 
  onAddTask, 
  onEditTask, 
  onDeleteColumn,
  searchQuery, 
  filterPriority, 
  filterAssignee, 
  filterTag, 
  sortBy,
  isOwner 
}) {
  const [showMenu, setShowMenu] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  let filteredTasks = column.tasks?.filter((task) => {
    const matchesSearch = !searchQuery || 
      (task.title || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
      (task.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesPriority = filterPriority === 'All' || task.priority?.toLowerCase() === filterPriority.toLowerCase();
    
    let matchesAssignee = true;
    if (filterAssignee === 'Unassigned') {
      matchesAssignee = !task.assignees || task.assignees.length === 0;
    } else if (filterAssignee !== 'All') {
      matchesAssignee = task.assignees?.includes(filterAssignee);
    }

    const matchesTag = !filterTag || task.tags?.some(t => t.toLowerCase().includes(filterTag.toLowerCase()));

    return matchesSearch && matchesPriority && matchesAssignee && matchesTag;
  }) || [];

  // Sorting logic
  if (sortBy === 'Latest') {
    filteredTasks.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  } else if (sortBy === 'Oldest') {
    filteredTasks.sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
  } else if (sortBy === 'Priority') {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    filteredTasks.sort((a, b) => (priorityOrder[a.priority] || 4) - (priorityOrder[b.priority] || 4));
  } else if (sortBy === 'Deadline') {
    filteredTasks.sort((a, b) => {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });
  }

  return (
    <div className="w-80 flex-shrink-0 flex flex-col h-full max-h-full">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <div 
            className="w-2 h-2 rounded-full" 
            style={{ backgroundColor: column.color || 'var(--accent)' }} 
          />
          <h3 className="font-bold text-[var(--text-primary)] font-display uppercase tracking-wider text-sm">
            {column.title}
          </h3>
          <span className="ml-2 px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-muted)] text-[10px] font-bold">
            {filteredTasks.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => onAddTask(column.id)}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--accent-glow)] transition-all"
          >
            <Plus size={16} />
          </button>
          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-all"
            >
              <MoreVertical size={16} />
            </button>
            
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] shadow-xl z-50 py-1 overflow-hidden animate-in fade-in zoom-in duration-200">
                <button
                  onClick={() => {
                    onAddTask(column.id);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--bg-elevated)] transition-colors"
                >
                  <Plus size={14} />
                  Add Task
                </button>
                {isOwner && (
                  <>
                    <button
                      onClick={() => {
                        setIsEditModalOpen(true);
                        setShowMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      <Edit2 size={14} />
                      Edit Column
                    </button>
                    <button
                      onClick={() => {
                        onDeleteColumn(column.id);
                        setShowMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 size={14} />
                      Delete Column
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Droppable Area */}
      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`
              flex-1 overflow-y-auto pr-2 custom-scrollbar min-h-[150px] transition-colors rounded-2xl
              ${snapshot.isDraggingOver ? 'bg-[var(--accent-glow)]/5' : ''}
            `}
          >
            {filteredTasks.map((task, index) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                index={index} 
                onClick={() => onEditTask(task, column.id)}
              />
            ))}
            {provided.placeholder}
            
            <button
              onClick={() => onAddTask(column.id)}
              className="w-full py-3 rounded-xl border-2 border-dashed border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-glow)]/5 transition-all text-sm font-medium flex items-center justify-center gap-2 group mt-2"
            >
              <Plus size={16} className="group-hover:scale-110 transition-transform" />
              Add Task
            </button>
          </div>
        )}
      </Droppable>

      <EditColumnModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        column={column}
      />
    </div>
  );
}
