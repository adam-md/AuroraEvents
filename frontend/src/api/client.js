const API_BASE = 'http://localhost:8080/api';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  getToken() {
    return this.token || localStorage.getItem('token');
  }

  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      this.setToken(null);
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data?.message || 'Something went wrong');
    }

    return data;
  }

  // Auth
  async register(data) {
    const response = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    this.setToken(response.token);
    return response;
  }

  async login(email, password) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(response.token);
    return response;
  }

  logout() {
    this.setToken(null);
  }

  // Events
  async getEvents() {
    return this.request('/events');
  }

  async getEvent(id) {
    return this.request(`/events/${id}`);
  }

  async getEventCategories(eventId) {
    return this.request(`/events/${eventId}/categories`);
  }

  // Purchases
  async purchaseTickets(items) {
    return this.request('/purchases', {
      method: 'POST',
      body: JSON.stringify({ items }),
    });
  }

  async getPurchases() {
    return this.request('/user/purchases');
  }

  async getPurchase(id) {
    return this.request(`/user/purchases/${id}`);
  }

  // Tickets
  async getTickets() {
    return this.request('/user/tickets');
  }

  async getTicket(id) {
    return this.request(`/user/tickets/${id}`);
  }

  // User
  async getProfile() {
    return this.request('/user/profile');
  }

  // Admin
  async createEvent(data) {
    return this.request('/admin/events', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateEvent(id, data) {
    return this.request(`/admin/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteEvent(id) {
    return this.request(`/admin/events/${id}`, {
      method: 'DELETE',
    });
  }

  async createCategory(eventId, data) {
    return this.request(`/admin/events/${eventId}/categories`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCategory(categoryId, data) {
    return this.request(`/admin/categories/${categoryId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCategory(categoryId) {
    return this.request(`/admin/categories/${categoryId}`, {
      method: 'DELETE',
    });
  }

  async validateTicket(qrCode) {
    return this.request(`/admin/tickets/validate/${qrCode}`);
  }

  async markTicketUsed(qrCode) {
    return this.request(`/admin/tickets/validate/${qrCode}`, {
      method: 'POST',
    });
  }

  // Admin Ticket Management
  async getAllTickets() {
    return this.request('/admin/tickets');
  }

  async updateTicketStatus(id, used) {
    return this.request(`/admin/tickets/${id}?used=${used}`, {
      method: 'PUT',
    });
  }

  async deleteTicket(id) {
    return this.request(`/admin/tickets/${id}`, {
      method: 'DELETE',
    });
  }
}

export const api = new ApiClient();
export default api;
