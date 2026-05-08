// src/components/modals/CreateTeamModal.jsx

import { useState } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { createTeam } from '../../services/dbService';
import { useAuth } from '../../context/AuthContext';
import { friendlyError } from '../../utils/errors';

export default function CreateTeamModal({ isOpen, onClose }) {
  const { currentUser } = useAuth();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError('');
    try {
      await createTeam(name, currentUser.uid);
      setName('');
      onClose();
    } catch (err) {
      console.error("Workspace creation error:", err);
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Workspace">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Workspace Name"
          placeholder="e.g. Marketing Team, Product Development"
          value={name}
          onChange={(e) => setName(e.target.value)}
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
          <Button type="submit" loading={loading} disabled={!name.trim()}>
            Create Workspace
          </Button>
        </div>
      </form>
    </Modal>
  );
}
