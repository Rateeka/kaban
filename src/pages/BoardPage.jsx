// src/pages/BoardPage.jsx

import { useState, useEffect, useCallback } from 'react';
import { useTeam } from '../context/TeamContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import { 
  Layout, 
  Plus, 
  Users, 
  Settings, 
  LogOut, 
  ChevronLeft,
  UserPlus,
  Search,
  Filter,
  Loader2
} from 'lucide-react';
import { DragDropContext } from '@hello-pangea/dnd';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import Column from '../components/board/Column';
import CreateTaskModal from '../components/modals/CreateTaskModal';
import TaskDetailModal from '../components/modals/TaskDetailModal';
import InviteMemberModal from '../components/modals/InviteMemberModal';
import ManageMembersModal from '../components/modals/ManageMembersModal';
import { 
  subscribeToBoardColumns, 
  subscribeToBoardsInTeam,
  subscribeToTasksInColumn,
  moveTask,
  addColumn,
  deleteColumn,
  deleteBoard
} from '../services/dbService';

export default function BoardPage() {
  const navigate = useNavigate();
  const { activeTeam, activeBoard, setActiveBoard, logout, teamMembers } = useTeam();
  const { userProfile } = useAuth();
  
  const [columns, setColumns] = useState([]);
  const [tasksByColumn, setTasksByColumn] = useState({});
  const [loading, setLoading] = useState(true);
  const [boards, setBoards] = useState([]);

  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterAssignee, setFilterAssignee] = useState('All');
  const [filterTag, setFilterTag] = useState('');
  const [sortBy, setSortBy] = useState('Default');

  // Modal states
  const [createTaskColId, setCreateTaskColId] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedTaskColId, setSelectedTaskColId] = useState(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isManageMembersModalOpen, setIsManageMembersModalOpen] = useState(false);

  const isOwner = activeTeam?.ownerID === userProfile?.uid;

  // 1. Subscribe to all boards in this team
  useEffect(() => {
    if (!activeTeam) return;
    const unsubscribe = subscribeToBoardsInTeam(activeTeam.id, (fetchedBoards) => {
      setBoards(fetchedBoards);
      if (fetchedBoards.length > 0 && !activeBoard) {
        setActiveBoard(fetchedBoards[0]);
      } else if (fetchedBoards.length === 0) {
        setLoading(false);
      }
    });
    return unsubscribe;
  }, [activeTeam, activeBoard, setActiveBoard]);

  // 2. Subscribe to columns for the active board
  useEffect(() => {
    if (!activeTeam || !activeBoard) return;
    
    setLoading(true);
    const unsubscribe = subscribeToBoardColumns(activeTeam.id, activeBoard.id, (fetchedColumns) => {
      setColumns(fetchedColumns);
      setLoading(false);
    });
    
    return unsubscribe;
  }, [activeTeam, activeBoard]);

  // 3. Subscribe to tasks for each column
  useEffect(() => {
    if (!activeTeam || !activeBoard || columns.length === 0) return;
    
    const unsubscribes = columns.map(col => 
      subscribeToTasksInColumn(activeTeam.id, activeBoard.id, col.id, (tasks) => {
        setTasksByColumn(prev => ({ ...prev, [col.id]: tasks }));
      })
    );
    
    return () => unsubscribes.forEach(unsub => unsub());
  }, [activeTeam, activeBoard, columns]);

  const columnsWithTasks = columns.map(col => ({
    ...col,
    tasks: tasksByColumn[col.id] || []
  }));

  const onDragEnd = useCallback(async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) return;

    // Optimistic UI update (optional, but good for UX)
    // For now, let's just let Firestore handle it via the subscription

    const sourceCol = columnsWithTasks.find(c => c.id === source.droppableId);
    const destCol = columnsWithTasks.find(c => c.id === destination.droppableId);
    const task = sourceCol.tasks.find(t => t.id === draggableId);

    // Calculate new order
    // Simplified: just use index for now, but in a real app you might use a more robust ordering system
    const newOrder = destination.index;

    try {
      await moveTask(
        activeTeam.id,
        activeBoard.id,
        source.droppableId,
        destination.droppableId,
        draggableId,
        task,
        newOrder
      );
    } catch (err) {
      console.error("Failed to move task:", err);
      // Revert UI if needed
    }
  }, [activeTeam, activeBoard, columnsWithTasks]);

  const handleAddColumn = async () => {
    const title = prompt("Enter column title:");
    if (!title) return;
    try {
      await addColumn(activeTeam.id, activeBoard.id, title, '#6c63ff', columns.length);
    } catch (err) {
      console.error("Failed to add column:", err);
    }
  };

  const handleDeleteColumn = async (columnId) => {
    if (!window.confirm("Are you sure you want to delete this column? All tasks inside will be lost.")) return;
    try {
      await deleteColumn(activeTeam.id, activeBoard.id, columnId);
    } catch (err) {
      console.error("Failed to delete column:", err);
      alert("Failed to delete column.");
    }
  };

  const handleDeleteBoard = async () => {
    if (!window.confirm(`Are you sure you want to delete the board "${activeBoard.name}"? This action cannot be undone.`)) return;
    try {
      await deleteBoard(activeTeam.id, activeBoard.id);
      setActiveBoard(null); // will trigger selection of another board or empty state
    } catch (err) {
      console.error("Failed to delete board:", err);
      alert("Failed to delete board.");
    }
  };

  if (!activeTeam) return <Navigate to="/dashboard" />;

  return (
    <div className="h-full flex flex-col bg-[var(--bg-base)] overflow-hidden">
      {/* Board Toolbar */}
      <div className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between border-b border-[var(--border)] bg-[var(--bg-base)] gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--accent)] w-64 transition-all"
            />
          </div>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--accent)] transition-all"
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select
            value={filterAssignee}
            onChange={(e) => setFilterAssignee(e.target.value)}
            className="hidden md:block px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--accent)] transition-all"
          >
            <option value="All">All Assignees</option>
            <option value="Unassigned">Unassigned</option>
            {teamMembers?.map(member => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </select>
          <div className="relative hidden lg:block">
            <input 
              type="text" 
              placeholder="Filter by tag..." 
              value={filterTag}
              onChange={(e) => setFilterTag(e.target.value)}
              className="px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--accent)] w-32 transition-all"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--accent)] transition-all"
          >
            <option value="Default">Custom Order</option>
            <option value="Latest">Latest First</option>
            <option value="Deadline">Deadline</option>
          </select>
        </div>
        
          <div className="flex items-center gap-2">
            <div className="hidden md:flex -space-x-2 mr-2">
              {activeTeam.members?.slice(0, 3).map((uid, i) => (
                <Avatar key={uid} name={`User ${i}`} size="sm" className="ring-2 ring-[var(--bg-surface)]" />
              ))}
            </div>
            {isOwner && (
              <>
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={() => setIsManageMembersModalOpen(true)}
                  title="Manage Team"
                  className="px-2"
                >
                  <Users size={16} />
                </Button>
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={() => setIsInviteModalOpen(true)}
                  title="Invite"
                  className="px-2"
                >
                  <UserPlus size={16} />
                </Button>
              </>
            )}
            <div className="h-6 w-px bg-[var(--border)] mx-1 hidden sm:block" />
            <Button size="sm" className="gap-2" onClick={handleAddColumn}>
              <Plus size={16} />
              Add Column
            </Button>
            {isOwner && (
              <Button size="sm" variant="ghost" className="text-[var(--danger)] hover:bg-red-500/10 hover:text-red-500 px-2" onClick={handleDeleteBoard} title="Delete Board">
                Delete Board
              </Button>
            )}
          </div>
      </div>

      {/* Kanban Area */}
      <main className="flex-1 overflow-x-auto overflow-y-hidden p-6 bg-[var(--bg-base)]">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="animate-spin text-[var(--accent)]" size={32} />
          </div>
        ) : (
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex gap-6 h-full items-start">
              {columnsWithTasks.map((column) => (
                <Column 
                  key={column.id} 
                  column={column} 
                  searchQuery={searchQuery}
                  filterPriority={filterPriority}
                  filterAssignee={filterAssignee}
                  filterTag={filterTag}
                  sortBy={sortBy}
                  onAddTask={(colId) => setCreateTaskColId(colId)}
                  onEditTask={(task, colId) => {
                    setSelectedTask(task);
                    setSelectedTaskColId(colId);
                  }}
                  onDeleteColumn={handleDeleteColumn}
                  isOwner={isOwner}
                />
              ))}
              
              <button
                onClick={handleAddColumn}
                className="w-80 flex-shrink-0 bg-[var(--bg-surface)]/30 rounded-2xl border-2 border-dashed border-[var(--border)] flex flex-col items-center justify-center p-8 text-center hover:border-[var(--accent)] hover:bg-[var(--accent-glow)]/5 transition-all group"
              >
                <div className="p-4 rounded-full bg-[var(--bg-elevated)] text-[var(--text-muted)] mb-4 group-hover:scale-110 transition-transform">
                  <Plus size={32} />
                </div>
                <h4 className="font-bold text-[var(--text-primary)] mb-1">Add another column</h4>
                <p className="text-sm text-[var(--text-muted)]">Create a new stage for your workflow</p>
              </button>
            </div>
          </DragDropContext>
        )}
      </main>

      {/* Modals */}
      <CreateTaskModal 
        isOpen={!!createTaskColId} 
        onClose={() => setCreateTaskColId(null)} 
        columnId={createTaskColId}
      />

      <TaskDetailModal
        isOpen={!!selectedTask}
        onClose={() => {
          setSelectedTask(null);
          setSelectedTaskColId(null);
        }}
        task={selectedTask}
        columnId={selectedTaskColId}
        columns={columns}
      />

      <InviteMemberModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
      />

      <ManageMembersModal
        isOpen={isManageMembersModalOpen}
        onClose={() => setIsManageMembersModalOpen(false)}
      />
    </div>
  );
}
