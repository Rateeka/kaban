// src/pages/DashboardPage.jsx

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTeam } from '../context/TeamContext';
import Button from '../components/ui/Button';
import CreateTeamModal from '../components/modals/CreateTeamModal';
import { Plus, Settings, Users, LogOut, Layout } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { userProfile, logout } = useAuth();
  const { teams, activeTeam, switchTeam, teamsLoading } = useTeam();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  if (teamsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent)]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[var(--bg-base)]">
      <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-12">
          <div>
            <h1 className="text-4xl font-bold font-display text-[var(--text-primary)] mb-2">
              Workspaces
            </h1>
            <p className="text-[var(--text-secondary)]">
              Select a workspace to start managing your projects
            </p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2 self-start">
            <Plus size={18} />
            New Workspace
          </Button>
        </header>

        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {teams.length > 0 ? (
            teams.map((team) => (
              <div
                key={team.id}
                className="group relative flex flex-col p-6 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)] transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="p-3 rounded-xl bg-[var(--accent-glow)] text-[var(--accent)] group-hover:scale-110 transition-transform">
                    <Users size={24} />
                  </div>
                  {team.ownerID === userProfile?.uid && (
                    <span className="px-2 py-0.5 rounded-md bg-[var(--accent-glow)] text-[var(--accent)] text-[10px] font-bold uppercase tracking-wider border border-[var(--accent)]/20">
                      Owner
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-1 group-hover:text-[var(--accent)] transition-colors">
                  {team.name}
                </h3>
                <p className="text-sm text-[var(--text-muted)] mb-8">
                  {team.members?.length || 0} members • {team.ownerID === userProfile?.uid ? 'Managed by you' : 'Shared with you'}
                </p>

                <div className="mt-auto flex gap-2">
                  <Button
                    fullWidth
                    onClick={() => {
                      switchTeam(team);
                      navigate('/board');
                    }}
                  >
                    Open Board
                  </Button>
                  {team.ownerID === userProfile?.uid && (
                    <Button variant="secondary" size="icon" title="Workspace Settings">
                      <Settings size={18} />
                    </Button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center border-2 border-dashed border-[var(--border)] rounded-3xl bg-[var(--bg-surface)]/30">
              <div className="inline-flex p-4 rounded-full bg-[var(--bg-elevated)] text-[var(--text-muted)] mb-4">
                <Users size={32} />
              </div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No workspaces found</h3>
              <p className="text-[var(--text-muted)] mb-8 max-w-sm mx-auto">
                Create your first workspace to start collaborating with your team members on projects.
              </p>
              <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2">
                <Plus size={18} />
                Create your first workspace
              </Button>
            </div>
          )}
        </section>
      </main>

      <CreateTeamModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
}
