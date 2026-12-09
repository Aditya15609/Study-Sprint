// state.js - Global state management
const State = {
  _state: {},
  _listeners: new Map(),

  get(key) {
    return this._state[key];
  },

  set(key, value) {
    this._state[key] = value;
    this._notify(key, value);
  },

  subscribe(key, callback) {
    if (!this._listeners.has(key)) {
      this._listeners.set(key, new Set());
    }
    this._listeners.get(key).add(callback);
  },

  unsubscribe(key, callback) {
    if (this._listeners.has(key)) {
      this._listeners.get(key).delete(callback);
    }
  },

  _notify(key, value) {
    if (this._listeners.has(key)) {
      this._listeners.get(key).forEach(cb => cb(value));
    }
  }
};

export default State;
