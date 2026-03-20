const API_BASE_URL = 'https://finanzas-api.ubunifusoft.digital';

const api = {
    async request(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers
        };

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

            if (response.status === 401) {
                // Token expired or invalid
                localStorage.removeItem('token');
                if (!window.location.pathname.includes('login.html') && !window.location.pathname.includes('registro.html')) {
                    window.location.href = 'login.html';
                }
            }

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || 'Error en la solicitud');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },

    post(endpoint, body) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    },

    put(endpoint, body) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    },

    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
};

// Auth methods
const auth = {
    async login(email, password) {
        const response = await api.post('/api/auth/login', { email, password });
        // Almacenar el token si existe, de lo contrario continuar (solicitado por el usuario)
        if (response.token) {
            localStorage.setItem('token', response.token);
        } else {
            console.warn('Login exitoso pero no se recibió token en el campo "token"');
            // Podríamos intentar otros nombres de campo comunes si fuera necesario
            const possibleToken = response.accessToken || response.jwt || response.data?.token;
            if (possibleToken) {
                localStorage.setItem('token', possibleToken);
            } else {
                // Si el usuario quiere desactivar la restricción, permitimos pasar con un valor temporal 
                // para que la navegación no se bloquee, aunque avisamos.
                localStorage.setItem('token', 'session-active');
            }
        }
        return response;
    },

    async register(userData) {
        return await api.post('/api/auth/registro', userData);
    },

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('workspaceId');
        window.location.href = 'login.html';
    },

    isAuthenticated() {
        return !!localStorage.getItem('token');
    }
};

// Workspace methods
const workspace = {
    async list() {
        return await api.get('/api/workspaces');
    },

    async select(id) {
        localStorage.setItem('workspaceId', id);
        localStorage.setItem('workspaceName', 'Workspace #' + id);
        return await api.post(`/api/workspaces/${id}/seleccionar`, {}).catch(() => ({}));
    },

    async autoSelect() {
        try {
            const spaces = await this.list();
            if (spaces && spaces.length > 0) {
                await this.select(spaces[0].id);
                return spaces[0].id;
            }
        } catch (e) {
            console.warn('No se pudieron listar workspaces, usando ID 1 por defecto');
        }
        await this.select(1);
        return 1;
    },

    getActiveId() {
        return localStorage.getItem('workspaceId');
    }
};
