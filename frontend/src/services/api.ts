const BASE = '/api/v1';

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

function authHeader(token: string) {
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}

export function getTestimonials() {
  return apiFetch(`${BASE}/testimonials`);
}

export function getBlogPosts(params?: { page?: number; limit?: number; category?: string; search?: string }) {
  const q = new URLSearchParams();
  if (params?.page) q.set('page', String(params.page));
  if (params?.limit) q.set('limit', String(params.limit));
  if (params?.category) q.set('category', params.category);
  if (params?.search) q.set('search', params.search);
  return apiFetch(`${BASE}/blog/posts?${q.toString()}`);
}

export function getBlogPost(slug: string) {
  return apiFetch(`${BASE}/blog/posts/${slug}`);
}

export function getJobs(params?: { page?: number; limit?: number; category?: string; location?: string; job_type?: string; search?: string }) {
  const q = new URLSearchParams();
  if (params?.page) q.set('page', String(params.page));
  if (params?.limit) q.set('limit', String(params.limit));
  if (params?.category) q.set('category', params.category);
  if (params?.location) q.set('location', params.location);
  if (params?.job_type) q.set('job_type', params.job_type);
  if (params?.search) q.set('search', params.search);
  return apiFetch(`${BASE}/jobs?${q.toString()}`);
}

export function getJob(id: number) {
  return apiFetch(`${BASE}/jobs/${id}`);
}

export function submitApplication(data: object) {
  return apiFetch(`${BASE}/applications/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export function submitContact(data: object) {
  return apiFetch(`${BASE}/contact/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export function adminLogin(email: string, password: string) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

export function getAdminDashboard(token: string) {
  return apiFetch(`${BASE}/admin/dashboard`, { headers: authHeader(token) });
}

export function adminGetJobs(token: string) {
  return apiFetch(`${BASE}/jobs?include_unpublished=true`, { headers: authHeader(token) });
}

export function adminCreateJob(token: string, data: object) {
  return apiFetch(`${BASE}/jobs`, { method: 'POST', headers: authHeader(token), body: JSON.stringify(data) });
}

export function adminUpdateJob(token: string, id: number, data: object) {
  return apiFetch(`${BASE}/jobs/${id}`, { method: 'PUT', headers: authHeader(token), body: JSON.stringify(data) });
}

export function adminDeleteJob(token: string, id: number) {
  return fetch(`${BASE}/jobs/${id}`, { method: 'DELETE', headers: authHeader(token) });
}

export function adminGetBlogPosts(token: string) {
  return apiFetch(`${BASE}/blog/posts?include_unpublished=true`, { headers: authHeader(token) });
}

export function adminCreateBlogPost(token: string, data: object) {
  return apiFetch(`${BASE}/blog/posts`, { method: 'POST', headers: authHeader(token), body: JSON.stringify(data) });
}

export function adminUpdateBlogPost(token: string, id: number, data: object) {
  return apiFetch(`${BASE}/blog/posts/${id}`, { method: 'PUT', headers: authHeader(token), body: JSON.stringify(data) });
}

export function adminDeleteBlogPost(token: string, id: number) {
  return fetch(`${BASE}/blog/posts/${id}`, { method: 'DELETE', headers: authHeader(token) });
}

export function adminGetApplications(token: string) {
  return apiFetch(`${BASE}/applications`, { headers: authHeader(token) });
}

export function adminUpdateApplicationStatus(token: string, id: number, status: string) {
  return apiFetch(`${BASE}/applications/${id}/status`, {
    method: 'PUT',
    headers: authHeader(token),
    body: JSON.stringify({ status }),
  });
}

export function adminGetTestimonials(token: string) {
  return apiFetch(`${BASE}/testimonials`, { headers: authHeader(token) });
}

export function adminCreateTestimonial(token: string, data: object) {
  return apiFetch(`${BASE}/testimonials`, { method: 'POST', headers: authHeader(token), body: JSON.stringify(data) });
}

export function adminUpdateTestimonial(token: string, id: number, data: object) {
  return apiFetch(`${BASE}/testimonials/${id}`, { method: 'PUT', headers: authHeader(token), body: JSON.stringify(data) });
}

export function adminDeleteTestimonial(token: string, id: number) {
  return fetch(`${BASE}/testimonials/${id}`, { method: 'DELETE', headers: authHeader(token) });
}

export function adminGetContactSubmissions(token: string) {
  return apiFetch(`${BASE}/contact/submissions`, { headers: authHeader(token) });
}

export function adminUpdateContactStatus(token: string, id: number, status: string) {
  return apiFetch(`${BASE}/contact/submissions/${id}/status`, {
    method: 'PUT',
    headers: authHeader(token),
    body: JSON.stringify({ status }),
  });
}
