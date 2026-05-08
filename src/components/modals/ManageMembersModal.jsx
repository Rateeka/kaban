// src/components/modals/ManageMembersModal.jsx

import { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import { removeMember } from '../../services/dbService';
import { useTeam } from '../../context/TeamContext';
import { useAuth } from '../../context/AuthContext';
import { Users, UserMinus, ShieldAlert } from 'lucide-react';

export default function ManageMembersModal({ isOpen, onClose }) {
  const { activeTeam, teamMembers } = useTeam();
  const { userProfile } = useAuth();
  const [removingId, setRemovingId] = useState(null);

  const isOwner = activeTeam?.ownerID === userProfile?.uid;

  async function handleRemove(memberId) {
    if (!window.confirm("Are you sure you want to remove this user from the workspace?")) return;
    setRemovingId(memberId);
    try {
      await removeMember(activeTeam.id, memberId);
    } catch (err) {
      console.error("Failed to remove member:", err);
      alert("Failed to remove member. " + err.message);
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Manage Team Members">
      <div className="flex flex-col gap-4">
        <div className="p-4 rounded-xl bg-[var(--accent-glow)]/5 border border-[var(--accent)]/10 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-[var(--accent-glow)] text-[var(--accent)]">
            <Users size={20} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[var(--text-primary)]">Workspace Members</h4>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              As an owner, you can manage who has access to this workspace.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
          {teamMembers.map(member => {
            const isMemberOwner = member.id === activeTeam?.ownerID;
            return (
              <div key={member.id} className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)]">
                <div className="flex items-center gap-3">
                  <Avatar name={member.name || member.email} size="sm" />
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {member.name || 'Unnamed User'}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">{member.email}</span>
                  </div>
                </div>
                
                {isMemberOwner ? (
                  <div className="flex items-center gap-1 text-xs font-bold text-[var(--accent)] bg-[var(--accent-glow)] px-2 py-1 rounded-md">
                    <ShieldAlert size={12} />
                    Owner
                  </div>
                ) : (
                  isOwner && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-[var(--danger)] hover:bg-red-500/10 hover:text-red-500 p-1.5"
                      onClick={() => handleRemove(member.id)}
                      loading={removingId === member.id}
                      title="Remove Member"
                    >
                      <UserMinus size={16} />
                    </Button>
                  )
                )}
              </div>
            );
          })}
          
          {teamMembers.length === 0 && (
            <div className="text-center py-4 text-sm text-[var(--text-muted)]">
              Loading members...
            </div>
          )}
        </div>
        
        <div className="flex justify-end mt-4 pt-4 border-t border-[var(--border)]">
          <Button onClick={onClose} variant="ghost">Close</Button>
        </div>
      </div>
    </Modal>
  );
}
