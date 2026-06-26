const API_BASE = import.meta.env.VITE_API_URL ?? '';

export const TOKEN_KEY = 'taskflow_jwt';

export type Task = {
  _id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  category: string;
  createdAt?: string;
};

export type TasksResponse =
  | Task[]
  | {
      page: number;
      totalPages: number;
      totalTasks: number;
      tasks: Task[];
    };

export type TaskInput = {
  title: string;
  description?: string;
  category: string;
  priority?: string;
  status?: string;
};

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function parseJson<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data === 'object' && data !== null && 'message' in data
        ? String((data as { message: string }).message)
        : 'Request failed';
    throw new Error(message);
  }
  return data as T;
}

export function normalizeTasks(data: TasksResponse): Task[] {
  if (Array.isArray(data)) return data;
  return data.tasks ?? [];
}

export async function login(username: string, password: string) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return parseJson<{ message: string; token: string }>(response);
}

export async function register(username: string, password: string) {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return parseJson<{ message: string }>(response);
}

export async function getTasks(params?: {
  status?: string;
  priority?: string;
  category?: string;
  search?: string;
}) {
  const token = getToken();
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.priority) query.set('priority', params.priority);
  if (params?.category) query.set('category', params.category);
  if (params?.search) query.set('search', params.search);
  query.set('limit', '100');

  const qs = query.toString();
  const response = await fetch(`${API_BASE}/tasks${qs ? `?${qs}` : ''}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return parseJson<TasksResponse>(response);
}

export async function createTask(taskData: TaskInput) {
  const token = getToken();

  const response = await fetch(`${API_BASE}/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(taskData),
  });

  return parseJson<{ message: string; task: Task }>(response);
}

export async function updateTask(id: string, taskData: Partial<TaskInput>) {
  const token = getToken();

  const response = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(taskData),
  });

  return parseJson<{ message: string; task: Task }>(response);
}

export async function deleteTask(id: string) {
  const token = getToken();

  const response = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return parseJson<{ message: string }>(response);
}
