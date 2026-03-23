import api from './client';

// AUTH
export const authAPI = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me:       ()     => api.get('/auth/me'),
};

// PROJECTS
export const projectAPI = {
  list:   (params) => api.get('/projects', { params }),
  get:    (id)     => api.get(`/projects/${id}`),
  create: (data)   => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id)     => api.delete(`/projects/${id}`),
};

// SHOPDRAWINGS
export const shopdrawingAPI = {
  list:   (params) => api.get('/shopdrawings', { params }),
  get:    (id)     => api.get(`/shopdrawings/${id}`),
  create: (data)   => api.post('/shopdrawings', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/shopdrawings/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id)     => api.delete(`/shopdrawings/${id}`),
};

// RFI
export const rfiAPI = {
  list:         (params)       => api.get('/rfi', { params }),
  get:          (id)           => api.get(`/rfi/${id}`),
  create:       (data)         => api.post('/rfi', data),
  update:       (id, data)     => api.put(`/rfi/${id}`, data),
  delete:       (id)           => api.delete(`/rfi/${id}`),
  getEmails:    (id)           => api.get(`/rfi/${id}/emails`),
  addEmail:     (id, data)     => api.post(`/rfi/${id}/emails`, data),
  deleteEmail:  (rfiId, emailId) => api.delete(`/rfi/${rfiId}/emails/${emailId}`),
};
