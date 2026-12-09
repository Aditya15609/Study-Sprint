// router.js - Simple hash-based router
const Router = {
  _routes: new Map(),
  _currentRoute: null,

  add(path, handler) {
    this._routes.set(path, handler);
  },

  navigate(path) {
    const target = path.startsWith('#') ? path.slice(1) : path;
    window.location.hash = target;
  },

  start() {
    window.addEventListener('hashchange', () => this._handleRoute());
    this._handleRoute();
  },

  _handleRoute() {
    const hash = window.location.hash.slice(1) || '/';
    const handler = this._routes.get(hash);

    if (handler) {
      this._currentRoute = hash;
      handler();
      return;
    }

    // Unknown route → recover to the dashboard without polluting history
    if (window.history && window.history.replaceState) {
      const { pathname, search } = window.location;
      window.history.replaceState(null, '', `${pathname}${search}#/`);
    } else {
      window.location.hash = '/';
    }

    const fallback = this._routes.get('/');
    if (fallback) {
      this._currentRoute = '/';
      fallback();
    }
  },

  getCurrentRoute() {
    return this._currentRoute;
  }
};

export default Router;
