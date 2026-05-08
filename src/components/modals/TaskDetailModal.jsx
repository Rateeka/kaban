// src/components/modals/TaskDetailModal.jsx

import { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import { updateTask, deleteTask, moveTask, addComment, subscribeToComments } from '../../services/dbService';
import { useAuth } from '../../context/AuthContext';
import { useTeam } from '../../context/TeamContext';
import { Trash2, Clock, AlignLeft, AlertCircle, Sparkles, Layout, Users } from 'lucide-react';

export default function TaskDetailModal({ isOpen, onClose, task, columnId, columns = [] }) {
  const { activeTeam, activeBoard, teamMembers } = useTeam();
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    deadline: '',
    status: columnId,
    assignee: '',
    tags: '',
  });
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        deadline: task.deadline || '',
        status: columnId || '',
        assignee: task.assignees?.[0] || '',
        tags: task.tags?.join(', ') || '',
      });
      
      const unsub = subscribeToComments(activeTeam.id, activeBoard.id, columnId, task.id, (fetched) => {
        setComments(fetched);
      });
      return () => unsub();
    } else {
      setComments([]);
    }
  }, [task, columnId, activeTeam, activeBoard]);

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSave() {
    if (!form.title.trim()) return;
    setLoading(true);
    try {
      const parsedTags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      const updatePayload = {
        ...form,
        tags: parsedTags,
        assignees: form.assignee ? [form.assignee] : []
      };
      
      if (form.status && form.status !== columnId) {
        await moveTask(
          activeTeam.id,
          activeBoard.id,
          columnId,
          form.status,
          task.id,
          { ...task, ...updatePayload },
          Date.now()
        );
      } else {
        await updateTask(activeTeam.id, activeBoard.id, columnId, task.id, updatePayload);
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateDescription() {
    if (!form.title) {
      alert("Please enter a task title first.");
      return;
    }
    setIsGenerating(true);
    try {
      await new Promise(r => setTimeout(r, 1000));
      const aiDesc = `This task involves: ${form.title}.\n\nKey objectives:\n- Review requirements\n- Implement necessary changes\n- Test functionality\n- Deploy updates`;
      setForm(f => ({ ...f, description: aiDesc }));
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    setIsDeleting(true);
    try {
      await deleteTask(activeTeam.id, activeBoard.id, columnId, task.id);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();
    if (!newComment.trim() || !task) return;
    try {
      await addComment(activeTeam.id, activeBoard.id, columnId, task.id, userProfile.uid, newComment.trim());
      setNewComment('');
    } catch (err) {
      console.error('Failed to post comment', err);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Task Details" size="lg">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <Input
            label="Task Title"
            name="title"
            value={form.title}
            onChange={handleChange}
            className="text-lg font-bold"
          />

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)]">
                <AlignLeft size={16} />
                Description
              </label>
              <button 
                type="button" 
                onClick={handleGenerateDescription}
                disabled={isGenerating}
                className="flex items-center gap-1 text-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-glow)] px-2 py-0.5 rounded-md text-xs transition-colors"
              >
                <Sparkles size={12} />
                {isGenerating ? 'Generating...' : 'AI Suggest'}
              </button>
            </div>
            <textarea
              name="description"
              rows={4}
              className="w-full px-4 py-3 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--accent)] transition-all resize-none"
              placeholder="Add a more detailed description..."
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
                <AlertCircle size={16} />
                Priority
              </label>
              <select
                name="priority"
                className="w-full px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--accent)] transition-all appearance-none cursor-pointer"
                value={form.priority}
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
                <Layout size={16} />
                Status
              </label>
              <select
                name="status"
                className="w-full px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--accent)] transition-all appearance-none cursor-pointer"
                value={form.status}
                onChange={handleChange}
              >
                {columns.map(col => (
                  <option key={col.id} value={col.id}>{col.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
                <Users size={16} />
                Assignee
              </label>
              <select
                name="assignee"
                className="w-full px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--accent)] transition-all appearance-none cursor-pointer"
                value={form.assignee}
                onChange={handleChange}
              >
                <option value="">Unassigned</option>
                {teamMembers?.map(member => (
                  <option key={member.id} value={member.id}>
                    {member.name || member.email}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
                <Clock size={16} />
                Deadline
              </label>
              <Input
                name="deadline"
                type="date"
                value={form.deadline}
                onChange={handleChange}
              />
            </div>
            <div className="col-span-2">
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
                <Sparkles size={16} />
                Tags (comma separated)
              </label>
              <Input
                name="tags"
                placeholder="bug, frontend, urgent"
                value={form.tags}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Comments Section */}
        {task && (
          <div className="pt-6 border-t border-[var(--border)]">
            <h4 className="text-sm font-medium text-[var(--text-primary)] mb-4">Activity & Comments</h4>
            
            <div className="flex flex-col gap-4 mb-4 max-h-48 overflow-y-auto custom-scrollbar pr-2">
              {comments.map(comment => {
                const author = teamMembers?.find(m => m.id === comment.userId);
                return (
                  <div key={comment.id} className="flex gap-3">
                    <Avatar name={author?.name || 'User'} size="sm" />
                    <div className="flex-1 bg-[var(--bg-surface)] p-3 rounded-xl border border-[var(--border)]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-[var(--text-primary)]">{author?.name || 'Unknown User'}</span>
                        <span className="text-[10px] text-[var(--text-muted)]">
                          {comment.createdAt ? new Date(comment.createdAt.toMillis()).toLocaleString() : 'Just now'}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--text-secondary)]">{comment.text}</p>
                    </div>
                  </div>
                );
              })}
              {comments.length === 0 && (
                <p className="text-sm text-[var(--text-muted)] text-center py-4">No comments yet. Be the first to start the discussion!</p>
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex items-end gap-2">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--accent)] transition-all"
                />
              </div>
              <Button type="submit" size="sm" disabled={!newComment.trim()}>Post</Button>
            </form>
          </div>
        )}

        <div className="flex items-center justify-between mt-4 pt-6 border-t border-[var(--border)]">
          <Button 
            variant="ghost" 
            className="text-[var(--danger)] hover:bg-red-500/10 gap-2"
            onClick={handleDelete}
            loading={isDeleting}
          >
            <Trash2 size={18} />
            Delete Task
          </Button>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} loading={loading}>
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
