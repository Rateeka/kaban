// src/components/modals/InviteMemberModal.jsx

import { useState } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { inviteMemberByEmail } from '../../services/dbService';
import { useTeam } from '../../context/TeamContext';
import { useAuth } from '../../context/AuthContext';
import { UserPlus, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function InviteMemberModal({ isOpen, onClose }) {
  const { activeTeam } = useTeam();
  const { currentUser } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError('');
    setSuccess(false);
    try {
      await inviteMemberByEmail(activeTeam.id, email, currentUser.uid);
      setSuccess(true);
      setEmail('');
    } catch (err) {
      setError(err.message || 'Failed to invite user. Make sure they have an account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite Team Member">
      <div className="flex flex-col gap-6">
        <div className="p-4 rounded-xl bg-[var(--accent-glow)]/5 border border-[var(--accent)]/10 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-[var(--accent-glow)] text-[var(--accent)]">
            <UserPlus size={20} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[var(--text-primary)]">Invite by email</h4>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              The user must already have a KanbanBoard account to be added to your workspace.
            </p>
          </div>
        </div>

        {success ? (
          <div className="flex flex-col items-center py-4 text-center animate-fade-in">
            <div className="p-3 rounded-full bg-[var(--success)]/10 text-[var(--success)] mb-4">
              <CheckCircle2 size={32} />
            </div>
            <h4 className="font-bold text-[var(--text-primary)] mb-1">Invitation Sent!</h4>
            <p className="text-sm text-[var(--text-secondary)] mb-6">
              The user has been added to <span className="text-[var(--text-primary)] font-semibold">{activeTeam.name}</span>.
            </p>
            <Button variant="secondary" onClick={() => setSuccess(false)}>
              Invite Another
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="colleague@example.com"
              icon={<Mail size={16} />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-[var(--danger)]">
                <AlertCircle size={14} />
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3 mt-4">
              <Button variant="ghost" onClick={onClose} type="button">
                Cancel
              </Button>
              <Button type="submit" loading={loading} disabled={!email.trim()}>
                Add Member
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
