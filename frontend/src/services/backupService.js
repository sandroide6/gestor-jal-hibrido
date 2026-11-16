import { api } from './api';

const BASE = '/backup/drive';

export const backupService = {
  getConfig:         (token)            => api.get(`${BASE}/config`, { token }),
  saveConfig:        (data, token)      => api.put(`${BASE}/config`, data, { token }),
  getAuthUrl:        (token)            => api.get(`${BASE}/auth-url`, { token }),
  disconnect:        (token)            => api.delete(`${BASE}/disconnect`, { token }),
  runBackup:         (token)            => api.post(`${BASE}/run`, {}, { token }),
  getLogs:           (token)            => api.get(`${BASE}/logs`, { token }),
  getCopies:         (token)            => api.get(`${BASE}/copies`, { token }),
  retryCopies:       (token)            => api.post(`${BASE}/copies/retry`, {}, { token }),
  getDocumentCopies: (ref, token)       => api.get(`${BASE}/copies/document/${encodeURIComponent(ref)}`, { token }),
  createAgentToken:  (name, token)      => api.post(`${BASE}/agent-token`, { name }, { token }),
  revokeAgentToken:  (token)            => api.delete(`${BASE}/agent-token`, { token }),
  getLocalFiles:     (token)            => api.get(`${BASE}/local-files`, { token }),
  openFolder:        (token)            => api.post(`${BASE}/open-folder`, {}, { token }),
  downloadLocalFile: (filename, token)  =>
    api.download(`${BASE}/local-files/${encodeURIComponent(filename)}`, { token }, filename),
};
