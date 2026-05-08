// src/context/TeamContext.jsx
// Manages the active team/board selection and provides teams list in real-time.

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { subscribeToUserTeams, getUsersByIds } from '../services/dbService';
import { useAuth } from './AuthContext';

const TeamContext = createContext(null);

export function TeamProvider({ children }) {
  const { currentUser } = useAuth();

  const [teams, setTeams] = useState([]);
  const [activeTeam, setActiveTeam] = useState(null);
  const [activeBoard, setActiveBoard] = useState(null);
  const [teamsLoading, setTeamsLoading] = useState(true);
  const [teamMembers, setTeamMembers] = useState([]);

  // Subscribe to user's teams in real-time
  useEffect(() => {
    if (!currentUser) {
      setTeams([]);
      setActiveTeam(null);
      setTeamsLoading(false);
      return;
    }

    setTeamsLoading(true);
    const unsubscribe = subscribeToUserTeams(currentUser.uid, (updatedTeams) => {
      setTeams(updatedTeams);

      // Auto-select first team if none selected
      setActiveTeam((prev) => {
        if (prev) {
          // Keep existing if still in list
          const still = updatedTeams.find((t) => t.id === prev.id);
          return still || updatedTeams[0] || null;
        }
        return updatedTeams[0] || null;
      });

      setTeamsLoading(false);
    });

    return unsubscribe;
  }, [currentUser]);

  // Fetch full profiles for activeTeam members
  useEffect(() => {
    if (!activeTeam?.members?.length) {
      setTeamMembers([]);
      return;
    }
    
    getUsersByIds(activeTeam.members).then(profiles => {
      setTeamMembers(profiles);
    }).catch(err => {
      console.error("Failed to fetch team member profiles:", err);
    });
  }, [activeTeam?.members]);

  const switchTeam = useCallback((team) => {
    setActiveTeam(team);
    setActiveBoard(null); // Reset board selection when switching teams
  }, []);

  const value = {
    teams,
    activeTeam,
    activeBoard,
    setActiveBoard,
    switchTeam,
    teamsLoading,
    teamMembers,
  };

  return <TeamContext.Provider value={value}>{children}</TeamContext.Provider>;
}

export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) throw new Error('useTeam must be used inside TeamProvider');
  return ctx;
}