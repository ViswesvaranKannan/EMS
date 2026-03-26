/**
 * state.js — Global Application State
 */
const AppState = (() => {
  let _state = {
    role: null,
    currentPage: null,
    data: null,
    loading: false,
    darkMode: localStorage.getItem('ems_dark') === '1',
  };

  const _listeners = [];

  function notify() {
    _listeners.forEach(fn => fn({ ..._state }));
  }

  function defaultPageFor(role) {
    return { admin:'dashboard', faculty:'dashboard', student:'dashboard', warden:'overview' }[role] || 'dashboard';
  }

  return {
    get() { return { ..._state }; },
    set(patch) {
      _state = { ..._state, ...patch };
      notify();
    },
    subscribe(fn) { _listeners.push(fn); },

    setRole(role) { this.set({ role, currentPage: defaultPageFor(role) }); },
    setPage(page) { this.set({ currentPage: page }); },
    setData(data) { this.set({ data }); },
    toggleDark() {
      const next = !_state.darkMode;
      this.set({ darkMode: next });
      document.body.classList.toggle('dark', next);
      localStorage.setItem('ems_dark', next ? '1' : '0');
    },
    logout() { this.set({ role: null, currentPage: null, data: null }); },
    isLoading() { return _state.loading; },
    startLoading() { this.set({ loading: true }); },
    stopLoading() { this.set({ loading: false }); },
  };
})();

/* ── initialise dark mode on load ── */
if (AppState.get().darkMode) document.body.classList.add('dark');
