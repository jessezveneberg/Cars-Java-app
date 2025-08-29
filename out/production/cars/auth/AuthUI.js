export class AuthUI {
    constructor(authService, userUI) {
        this.authService = authService;
        this.userUI = userUI;
        this.initAuthElements();
    }

    initAuthElements() {
        this.authModal = document.getElementById('auth-modal');
        this.authFormsContainer = document.getElementById('auth-forms');
        this.btnLogin = document.getElementById('btn-login');
        this.btnRegister = document.getElementById('btn-register');
        this.closeBtn = document.querySelector('.close-btn');

        this.btnLogin.addEventListener('click', () => this.showLoginForm());
        this.btnRegister.addEventListener('click', () => this.showRegisterForm());
        this.closeBtn.addEventListener('click', () => this.closeAuthModal());

        window.addEventListener('click', (e) => {
            if (e.target === this.authModal) {
                this.closeAuthModal();
            }
        });
    }

    showAuthModal() {
        this.authModal.classList.remove('hidden');
    }

    closeAuthModal() {
        this.authModal.classList.add('hidden');
        this.authFormsContainer.innerHTML = '';
    }

    showLoginForm() {
        this.authFormsContainer.innerHTML = `
            <div class="auth-form" id="login-form">
                <h2>Login</h2>
                <form id="loginForm">
                    <div class="form-group">
                        <label for="login-email">Email</label>
                        <input type="email" id="login-email" required>
                    </div>
                    <div class="form-group">
                        <label for="login-password">Password</label>
                        <input type="password" id="login-password" required>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn-submit">Login</button>
                    </div>
                    <div class="form-footer">
                        Don't have an account? <a id="switch-to-register">Register here</a>
                    </div>
                </form>
                <div id="login-error" class="error-message hidden"></div>
            </div>
        `;

        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        document.getElementById('switch-to-register').addEventListener('click', () => {
            this.showRegisterForm();
        });

        this.showAuthModal();
    }

    showRegisterForm() {
        this.authFormsContainer.innerHTML = `
            <div class="auth-form" id="register-form">
                <h2>Register</h2>
                <form id="registerForm">
                    <div class="form-group">
                        <label for="register-name">Full Name</label>
                        <input type="text" id="register-name" required>
                    </div>
                    <div class="form-group">
                        <label for="register-email">Email</label>
                        <input type="email" id="register-email" required>
                    </div>
                    <div class="form-group">
                        <label for="register-password">Password</label>
                        <input type="password" id="register-password" required>
                    </div>
                    <div class="form-group">
                        <label for="register-confirm-password">Confirm Password</label>
                        <input type="password" id="register-confirm-password" required>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn-submit">Register</button>
                    </div>
                    <div class="form-footer">
                        Already have an account? <a id="switch-to-login">Login here</a>
                    </div>
                </form>
                <div id="register-error" class="error-message hidden"></div>
            </div>
        `;

        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        document.getElementById('switch-to-login').addEventListener('click', () => {
            this.showLoginForm();
        });

        this.showAuthModal();
    }

    async handleLogin() {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const errorElement = document.getElementById('login-error');

        try {
            const success = this.authService.login(email, password);
            if (success) {
                this.closeAuthModal();
                this.userUI.updateAuthUI();
                this.showNotification('Login successful!', 'success');
            } else {
                throw new Error('Invalid email or password');
            }
        } catch (error) {
            errorElement.textContent = error.message;
            errorElement.classList.remove('hidden');
        }
    }

    async handleRegister() {
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;
        const errorElement = document.getElementById('register-error');

        // Валидация
        if (password !== confirmPassword) {
            errorElement.textContent = 'Passwords do not match';
            errorElement.classList.remove('hidden');
            return;
        }

        try {
            this.authService.register(name, email, password);
            this.closeAuthModal();
            this.showNotification('Registration successful! Please login.', 'success');
            this.showLoginForm();
        } catch (error) {
            errorElement.textContent = error.message;
            errorElement.classList.remove('hidden');
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        `;

        document.body.appendChild(notification);

        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });

        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }

    updateAuthButtons() {
        if (this.authService.isAuthenticated()) {
            this.btnLogin.style.display = 'none';
            this.btnRegister.style.display = 'none';
        } else {
            this.btnLogin.style.display = 'inline-block';
            this.btnRegister.style.display = 'inline-block';
        }
    }
}