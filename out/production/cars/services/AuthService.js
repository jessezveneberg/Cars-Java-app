import { User } from '../models/User.js';

export class AuthService {
    constructor() {
        this.users = [
            new User(1, 'Admin', 'admin@rental.com', 'admin123', true),
            new User(2, 'John Doe', 'john@example.com', 'user123')
        ];
        this.currentUser = null;
    }

    login(email, password) {
        const user = this.users.find(u => u.email === email && u.password === password);
        if (user) {
            this.currentUser = user;
            return true;
        }
        return false;
    }

    logout() {
        this.currentUser = null;
    }

    register(name, email, password) {
        const id = this.users.length + 1;
        const newUser = new User(id, name, email, password);
        this.users.push(newUser);
        return newUser;
    }

    isAuthenticated() {
        return this.currentUser !== null;
    }

    isAdmin() {
        return this.currentUser?.isAdmin || false;
    }
}