const scopes = new Map();
const MAX_CHANGES_PER_SCOPE = 500;

function ensureScope(scope) {
  if (!scopes.has(scope)) {
    scopes.set(scope, {
      scope,
      versionTs: Date.now(),
      lastEvent: null,
      changes: [],
    });
  }
  return scopes.get(scope);
}

function getScopeVersion(scope) {
  const data = ensureScope(scope);
  return {
    scope: data.scope,
    versionTs: data.versionTs,
    lastEvent: data.lastEvent,
  };
}

function touchScope(scope, eventName = null) {
  const data = ensureScope(scope);
  const ts = Date.now();
  data.versionTs = ts;
  data.lastEvent = eventName || data.lastEvent;
  const change = {
    ts,
    eventName: eventName || null,
  };
  data.changes.push(change);
  if (data.changes.length > MAX_CHANGES_PER_SCOPE) {
    data.changes = data.changes.slice(data.changes.length - MAX_CHANGES_PER_SCOPE);
  }
  return {
    scope: data.scope,
    versionTs: data.versionTs,
    lastEvent: data.lastEvent,
    change,
  };
}

function touchScopeWithMeta(scope, eventName = null, meta = {}) {
  const data = ensureScope(scope);
  const ts = Date.now();
  data.versionTs = ts;
  data.lastEvent = eventName || data.lastEvent;
  const change = {
    ts,
    eventName: eventName || null,
    id_survey: Number(meta?.id_survey || 0) || null,
    patch: meta?.patch && typeof meta.patch === "object" ? meta.patch : null,
  };
  data.changes.push(change);
  if (data.changes.length > MAX_CHANGES_PER_SCOPE) {
    data.changes = data.changes.slice(data.changes.length - MAX_CHANGES_PER_SCOPE);
  }
  return {
    scope: data.scope,
    versionTs: data.versionTs,
    lastEvent: data.lastEvent,
    change,
  };
}

function getScopeChanges(scope, { sinceTs = 0, limit = 100 } = {}) {
  const data = ensureScope(scope);
  const safeSince = Number.isFinite(Number(sinceTs)) ? Number(sinceTs) : 0;
  const safeLimit = Math.max(1, Math.min(Number(limit) || 100, MAX_CHANGES_PER_SCOPE));
  const changes = (data.changes || []).filter((c) => Number(c?.ts || 0) > safeSince);
  const trimmed = changes.slice(-safeLimit);
  return {
    scope: data.scope,
    versionTs: data.versionTs,
    changes: trimmed,
    serverTs: Date.now(),
  };
}

module.exports = {
  getScopeVersion,
  touchScope,
  touchScopeWithMeta,
  getScopeChanges,
};
