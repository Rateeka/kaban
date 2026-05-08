// src/components/modals/EditColumnModal.jsx

import { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { updateColumnTitle } from '../../services/dbService';
import { useTeam } from '../../context/TeamContext';

export default function EditColumnModal({ isOpen, onClose, column }) {
  const { activeTeam, activeBoard } = useTeam();
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (column) {
      setTitle(column.title || '');
    }
  }, [column]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    setError('');
    try {
      await updateColumnTitle(activeTeam.id, activeBoard.id, column.id, title);
      onClose();
    } catch (err) {
      console.error(err);
      setError('Failed to update column. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Column">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Column Title"
          placeholder="e.g. Done, Backlog"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          autoFocus
        />

        {error && (
          <p className="text-sm text-[var(--danger)]">{error}</p>
        )}

        <div className="flex justify-end gap-3 mt-4">
          <Button variant="ghost" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button type="submit" loading={loading} disabled={!title.trim()}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
