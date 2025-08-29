export class AuthService {
    constructor() {
        this.users = [
            { id: 1, name: 'Admin', email: 'admin@example.com', password: 'admin123', isAdmin: true }
        ];
        this.currentUser = null;
    }

    login(email, password) {
        const user = this.users.find(u => u.email === email && u.password === password);
        if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            return true;
        }
        return false;
    }

    register(name, email, password) {
        if (this.users.some(u => u.email === email)) {
            throw new Error('Email already exists');
        }

        const newUser = {
            id: Date.now(),
            name,
            email,
            password,
            isAdmin: false
        };

        this.users.push(newUser);
        return true;
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
    }

    isAuthenticated() {
        if (!this.currentUser) {
            const storedUser = localStorage.getItem('currentUser');
            this.currentUser = storedUser ? JSON.parse(storedUser) : null;
        }
        return !!this.currentUser;
    }

    isAdmin() {
        return this.isAuthenticated() && this.currentUser.isAdmin;
    }

    getCurrentUser() {
        return this.currentUser;
    }
}