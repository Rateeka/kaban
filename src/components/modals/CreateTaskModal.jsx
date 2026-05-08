// src/components/modals/CreateTaskModal.jsx

import { useState } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { createTask } from '../../services/dbService';
import { useTeam } from '../../context/TeamContext';
import { Sparkles } from 'lucide-react';

export default function CreateTaskModal({ isOpen, onClose, columnId }) {
  const { activeTeam, activeBoard, teamMembers } = useTeam();
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    deadline: '',
    assignee: '',
    tags: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;

    setLoading(true);
    setError('');
    try {
      const parsedTags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      await createTask(activeTeam.id, activeBoard.id, columnId, {
        ...form,
        tags: parsedTags,
        assignees: form.assignee ? [form.assignee] : [], // Keep array format for backward compatibility or future multi-select
        status: 'pending'
      });
      setForm({ title: '', description: '', priority: 'medium', deadline: '', assignee: '', tags: '' });
      onClose();
    } catch (err) {
      setError('Failed to create task. Please try again.');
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

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Task">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Task Title"
          name="title"
          placeholder="What needs to be done?"
          value={form.title}
          onChange={handleChange}
          required
          autoFocus
        />

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-medium text-[var(--text-secondary)]">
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
            rows={3}
            className="w-full px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--accent)] transition-all resize-none"
            placeholder="Add more details..."
            value={form.description}
            onChange={handleChange}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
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
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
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
          <Input
            label="Deadline"
            name="deadline"
            type="date"
            value={form.deadline}
            onChange={handleChange}
          />
          <Input
            label="Tags (comma separated)"
            name="tags"
            placeholder="bug, frontend, urgent"
            value={form.tags}
            onChange={handleChange}
          />
        </div>

        {error && (
          <p className="text-sm text-[var(--danger)]">{error}</p>
        )}

        <div className="flex justify-end gap-3 mt-4">
          <Button variant="ghost" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button type="submit" loading={loading} disabled={!form.title.trim()}>
            Create Task
          </Button>
        </div>
      </form>
    </Modal>
  );
}
