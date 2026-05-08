// src/components/layout/AppLayout.jsx
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTeam } from '../../context/TeamContext';
import { useTheme } from '../../context/ThemeContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Layout, LogOut, Moon, Sun, Menu, X, Users, ChevronRight, Check } from 'lucide-react';
import Avatar from '../ui/Avatar';

export default function AppLayout({ children }) {
  const { userProfile, logout } = useAuth();
  const { teams, activeTeam, switchTeam, teamsLoading } = useTeam();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-base)]">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[var(--bg-surface)] border-r border-[var(--border)] transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:flex md:flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="h-16 flex items-center px-4 border-b border-[var(--border)] justify-between md:justify-start">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <div className="p-1.5 rounded-lg bg-[var(--accent-glow)] border border-[var(--accent)]/20">
              <Layout size={20} className="text-[var(--accent)]" />
            </div>
            <span className="font-bold text-lg font-display tracking-tight text-[var(--text-primary)]">Kanban</span>
          </div>
          <button className="md:hidden text-[var(--text-secondary)] hover:text-[var(--text-primary)]" onClick={toggleSidebar}>
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          <div className="px-4 mb-2">
            <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">Your Workspaces</p>
          </div>
          
          <nav className="px-2 space-y-1">
            {teamsLoading ? (
               <div className="px-4 py-2 text-sm text-[var(--text-muted)]">Loading...</div>
            ) : teams.length === 0 ? (
               <div className="px-4 py-2 text-sm text-[var(--text-muted)]">No workspaces yet</div>
            ) : (
              teams.map((team) => (
                <button
                  key={team.id}
                  onClick={() => {
                    switchTeam(team);
                    navigate('/board');
                    if (window.innerWidth < 768) setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeTeam?.id === team.id && location.pathname === '/board'
                      ? 'bg-[var(--accent-glow)] text-[var(--accent)] font-medium'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <Users size={16} />
                    <span className="truncate">{team.name}</span>
                  </div>
                  {activeTeam?.id === team.id && location.pathname === '/board' && (
                    <Check size={14} className="text-[var(--accent)]" />
                  )}
                </button>
              ))
            )}
          </nav>
        </div>

        <div className="p-4 border-t border-[var(--border)] flex flex-col gap-2">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer" onClick={() => navigate('/dashboard')}>
            <Avatar name={userProfile?.name || 'User'} size="sm" />
            <div className="flex flex-col truncate">
              <span className="text-sm font-semibold text-[var(--text-primary)] truncate">{userProfile?.name}</span>
              <span className="text-xs text-[var(--text-muted)] truncate">{userProfile?.email}</span>
            </div>
          </div>
          <div className="flex items-center justify-between mt-2 px-2">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button 
              onClick={logout}
              className="p-2 rounded-md text-[var(--text-secondary)] hover:text-[var(--danger)] hover:bg-red-500/10 transition-colors"
              title="Log Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="h-16 md:hidden flex items-center justify-between px-4 border-b border-[var(--border)] bg-[var(--bg-surface)]">
           <button className="p-2 text-[var(--text-secondary)]" onClick={toggleSidebar}>
             <Menu size={24} />
           </button>
           <div className="font-bold font-display text-[var(--text-primary)]">
             {activeTeam && location.pathname === '/board' ? activeTeam.name : 'Dashboard'}
           </div>
           <Avatar name={userProfile?.name || 'User'} size="sm" />
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar">
          {children}
        </main>
      </div>
    </div>
  );
}
