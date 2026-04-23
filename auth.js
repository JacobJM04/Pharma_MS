// auth.js — Authentication for Pharmacist role

const Auth = (() => {
  let currentUser = null;

  function login(username, password) {
    const users = DB.getAll('users');
    const hash = DB.sha256(password);
    const user = users.find(u => u.username === username && u.password === hash);
    if (!user) return { ok: false, error: 'Invalid username or password.' };
    currentUser = user;
    DB.set('session', user.id);
    return { ok: true, user };
  }

  function logout() {
    currentUser = null;
    DB.set('session', null);
  }

  function restoreSession() {
    const id = DB.get('session');
    if (!id) return false;
    const users = DB.getAll('users');
    const user = users.find(u => u.id === id);
    if (user) { currentUser = user; return true; }
    return false;
  }

  function getUser() { return currentUser; }

  function isLoggedIn() { return !!currentUser; }

  // User management (pharmacist manages staff accounts)
  function getUsers() { return DB.getAll('users'); }

  function addUser(data) {
    const users = DB.getAll('users');
    if (users.find(u => u.username === data.username)) return { ok: false, error: 'Username already exists.' };
    const user = {
      id: DB.nextId('users'),
      username: data.username,
      password: DB.sha256(data.password),
      role: 'pharmacist',
      name: data.name,
      email: data.email || ''
    };
    users.push(user);
    DB.save('users', users);
    return { ok: true };
  }

  function deleteUser(id) {
    if (currentUser && currentUser.id === id) return { ok: false, error: 'Cannot delete your own account.' };
    const users = DB.getAll('users').filter(u => u.id !== id);
    DB.save('users', users);
    return { ok: true };
  }

  function changePassword(userId, newPassword) {
    const users = DB.getAll('users');
    const u = users.find(x => x.id === userId);
    if (!u) return { ok: false };
    u.password = DB.sha256(newPassword);
    DB.save('users', users);
    return { ok: true };
  }

  return { login, logout, restoreSession, getUser, isLoggedIn, getUsers, addUser, deleteUser, changePassword };
})();
