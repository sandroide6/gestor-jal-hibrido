import { api } from './api';

const BASE = '/backup/drive';

export const backupService = {
  getConfig:         (token)            => api.get(`${BASE}/config`, { token }),
  getAuthUrl:        (token)            => api.get(`${BASE}/auth-url`, { token }),
  disconnect:        (token)            => api.delete(`${BASE}/disconnect`, { token }),
  runBackup:         (token)            => api.post(`${BASE}/run`, {}, { token }),
  getLogs:           (token)            => api.get(`${BASE}/logs`, { token }),
  getCopies:         (token)            => api.get(`${BASE}/copies`, { token }),
  retryCopies:       (token)            => api.post(`${BASE}/copies/retry`, {}, { token }),
  getDocumentCopies: (ref, token)       => api.get(`${BASE}/copies/document/${encodeURIComponent(ref)}`, { token }),
  createAgentToken:  (name, token)      => api.post(`${BASE}/agent-token`, { name }, { token }),
  revokeAgentToken:  (token)            => api.delete(`${BASE}/agent-token`, { token }),
};
