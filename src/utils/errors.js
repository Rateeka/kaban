export function friendlyError(error) {
  if (!error) return 'Something went wrong. Please try again.';
  
  const code = error.code;
  const map = {
    // Auth errors
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password.',
    'auth/invalid-email': 'Please enter a valid email.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/invalid-credential': 'Invalid email or password.',
    'auth/email-already-in-use': 'This email is already registered.',
    'auth/weak-password': 'Password should be at least 6 characters.',
    'auth/popup-blocked': 'Login window was blocked by your browser. Please allow popups or try again.',
    
    // Firestore errors
    'permission-denied': 'You do not have permission to perform this action.',
    'unavailable': 'The service is currently unavailable. Check your connection.',
  };
  
  return map[code] || error.message || 'Something went wrong. Please try again.';
}
