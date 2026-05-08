// src/services/dbService.js
// All Firestore read/write operations. No component imports Firestore directly.

import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

// ─── USERS ────────────────────────────────────────────────────

export async function getUserByEmail(email) {
  const q = query(collection(db, 'users'), where('email', '==', email));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() };
}

export async function getUsersByIds(uids) {
  if (!uids.length) return [];
  const promises = uids.map((uid) => getDoc(doc(db, 'users', uid)));
  const snaps = await Promise.all(promises);
  return snaps.filter((s) => s.exists()).map((s) => ({ id: s.id, ...s.data() }));
}

// ─── TEAMS ────────────────────────────────────────────────────

/**
 * Create a new workspace/team. The creator becomes the owner.
 * Uses a writeBatch to ensure atomicity.
 */
export async function createTeam(name, ownerUID) {
  const batch = writeBatch(db);
  
  // 1. Create Team
  const teamRef = doc(collection(db, 'teams'));
  const teamId = teamRef.id;
  batch.set(teamRef, {
    name,
    ownerID: ownerUID,
    members: [ownerUID],
    createdAt: serverTimestamp(),
  });

  // 2. Update User
  batch.set(doc(db, 'users', ownerUID), {
    teams: arrayUnion(teamId),
  }, { merge: true });

  // 3. Create Default Board
  const boardRef = doc(collection(db, 'teams', teamId, 'boards'));
  batch.set(boardRef, {
    name: 'Main Board',
    createdAt: serverTimestamp(),
  });

  // 4. Create Default Columns
  const defaultColumns = [
    { title: 'To Do', order: 0, color: '#6c63ff' },
    { title: 'In Progress', order: 1, color: '#f59e0b' },
    { title: 'Done', order: 2, color: '#22d3a0' },
  ];

  defaultColumns.forEach((col) => {
    const colRef = doc(collection(db, 'teams', teamId, 'boards', boardRef.id, 'columns'));
    batch.set(colRef, {
      ...col,
      createdAt: serverTimestamp(),
    });
  });

  await batch.commit();
  return teamId;
}

/**
 * Get a single team by ID.
 */
export async function getTeam(teamId) {
  const snap = await getDoc(doc(db, 'teams', teamId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

/**
 * Subscribe to all teams a user belongs to (real-time).
 */
export function subscribeToUserTeams(uid, callback) {
  const q = query(collection(db, 'teams'), where('members', 'array-contains', uid));
  return onSnapshot(q, (snap) => {
    const teams = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(teams);
  });
}

/**
 * Invite a member to a team by email. User must already have an account.
 */
export async function inviteMemberByEmail(teamId, email, inviterUID) {
  const user = await getUserByEmail(email);
  if (!user) throw new Error('No user found with that email address.');
  if (user.id === inviterUID) throw new Error('You cannot invite yourself.');

  const team = await getTeam(teamId);
  if (team.members.includes(user.id)) throw new Error('User is already a member.');

  const batch = writeBatch(db);
  batch.update(doc(db, 'teams', teamId), { members: arrayUnion(user.id) });
  batch.set(doc(db, 'users', user.id), { teams: arrayUnion(teamId) }, { merge: true });
  await batch.commit();

  return user;
}

/**
 * Remove a member from a team.
 */
export async function removeMember(teamId, memberUID) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'teams', teamId), { members: arrayRemove(memberUID) });
  batch.set(doc(db, 'users', memberUID), { teams: arrayRemove(teamId) }, { merge: true });
  await batch.commit();
}

/**
 * Delete a team and all its boards (owner only).
 */
export async function deleteTeam(teamId, memberUIDs) {
  // Remove teamID from all members
  const batch = writeBatch(db);
  memberUIDs.forEach((uid) => {
    batch.set(doc(db, 'users', uid), { teams: arrayRemove(teamId) }, { merge: true });
  });
  batch.delete(doc(db, 'teams', teamId));
  await batch.commit();
}

// ─── BOARDS ───────────────────────────────────────────────────

export async function createBoard(teamId, name) {
  const boardRef = await addDoc(collection(db, 'teams', teamId, 'boards'), {
    name,
    createdAt: serverTimestamp(),
  });

  // Seed default columns
  const defaultColumns = [
    { title: 'To Do', order: 0, color: '#6c63ff' },
    { title: 'In Progress', order: 1, color: '#f59e0b' },
    { title: 'Done', order: 2, color: '#22d3a0' },
  ];

  const colPromises = defaultColumns.map((col) =>
    addDoc(collection(db, 'teams', teamId, 'boards', boardRef.id, 'columns'), col)
  );
  await Promise.all(colPromises);

  return boardRef.id;
}

export function subscribeToBoardsInTeam(teamId, callback) {
  const q = query(collection(db, 'teams', teamId, 'boards'), orderBy('createdAt'));
  return onSnapshot(q, (snap) => {
    const boards = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(boards);
  });
}

export async function deleteBoard(teamId, boardId) {
  await deleteDoc(doc(db, 'teams', teamId, 'boards', boardId));
}

// ─── COLUMNS ──────────────────────────────────────────────────

export async function addColumn(teamId, boardId, title, color = '#6c63ff', order = 999) {
  const ref = await addDoc(
    collection(db, 'teams', teamId, 'boards', boardId, 'columns'),
    { title, color, order, createdAt: serverTimestamp() }
  );
  return ref.id;
}

/**
 * Update a column's title.
 */
export async function updateColumnTitle(teamId, boardId, columnId, newTitle) {
  const colRef = doc(db, 'teams', teamId, 'boards', boardId, 'columns', columnId);
  return updateDoc(colRef, { title: newTitle });
}

/**
 * Delete a column and all its tasks.
 */
export async function deleteColumn(teamId, boardId, columnId) {
  await deleteDoc(doc(db, 'teams', teamId, 'boards', boardId, 'columns', columnId));
}

export function subscribeToBoardColumns(teamId, boardId, callback) {
  const colRef = collection(db, 'teams', teamId, 'boards', boardId, 'columns');
  const colQuery = query(colRef, orderBy('order'));

  return onSnapshot(colQuery, (colSnap) => {
    const columns = colSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(columns);
  });
}

export function subscribeToTasksInColumn(teamId, boardId, columnId, callback) {
  const tasksRef = collection(
    db, 'teams', teamId, 'boards', boardId, 'columns', columnId, 'tasks'
  );
  const tasksQuery = query(tasksRef, orderBy('order'));
  
  return onSnapshot(tasksQuery, (snap) => {
    const tasks = snap.docs.map((t) => ({ id: t.id, ...t.data() }));
    callback(tasks);
  });
}

// ─── TASKS ────────────────────────────────────────────────────

export async function createTask(teamId, boardId, columnId, taskData) {
  const tasksRef = collection(
    db, 'teams', teamId, 'boards', boardId, 'columns', columnId, 'tasks'
  );
  const ref = await addDoc(tasksRef, {
    ...taskData,
    columnId,
    order: Date.now(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateTask(teamId, boardId, columnId, taskId, updates) {
  await updateDoc(
    doc(db, 'teams', teamId, 'boards', boardId, 'columns', columnId, 'tasks', taskId),
    { ...updates, updatedAt: serverTimestamp() }
  );
}

export async function deleteTask(teamId, boardId, columnId, taskId) {
  await deleteDoc(
    doc(db, 'teams', teamId, 'boards', boardId, 'columns', columnId, 'tasks', taskId)
  );
}

/**
 * Move a task from one column to another (or reorder within same column).
 * Uses a batch write to atomically delete from source and add to destination.
 */
export async function moveTask(
  teamId,
  boardId,
  sourceColumnId,
  destColumnId,
  taskId,
  taskData,
  newOrder
) {
  const batch = writeBatch(db);

  const sourceRef = doc(
    db, 'teams', teamId, 'boards', boardId, 'columns', sourceColumnId, 'tasks', taskId
  );
  const destRef = doc(
    db, 'teams', teamId, 'boards', boardId, 'columns', destColumnId, 'tasks', taskId
  );

  if (sourceColumnId !== destColumnId) {
    batch.delete(sourceRef);
    batch.set(destRef, {
      ...taskData,
      columnId: destColumnId,
      order: newOrder,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(sourceRef, { order: newOrder, updatedAt: serverTimestamp() });
  }

  await batch.commit();
}

// ─── COMMENTS ─────────────────────────────────────────────────

export async function addComment(teamId, boardId, columnId, taskId, userId, text) {
  const commentsRef = collection(
    db, 'teams', teamId, 'boards', boardId, 'columns', columnId, 'tasks', taskId, 'comments'
  );
  await addDoc(commentsRef, {
    userId,
    text,
    createdAt: serverTimestamp(),
  });
}

export function subscribeToComments(teamId, boardId, columnId, taskId, callback) {
  const commentsRef = collection(
    db, 'teams', teamId, 'boards', boardId, 'columns', columnId, 'tasks', taskId, 'comments'
  );
  const q = query(commentsRef, orderBy('createdAt', 'asc'));
  
  return onSnapshot(q, (snap) => {
    const comments = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(comments);
  });
}