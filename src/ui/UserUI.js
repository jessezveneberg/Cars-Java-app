export class UserUI {
    constructor(authService, bookingService, carService) {
        this.authService = authService;
        this.bookingService = bookingService;
        this.carService = carService;
        this.initElements();
        this.initAuthHandlers();
    }

    initElements() {
        this.authForms = document.getElementById('auth-forms');
        this.loginForm = document.getElementById('login-form');
        this.registerForm = document.getElementById('register-form');
        this.loginBtn = document.getElementById('btn-login');
        this.registerBtn = document.getElementById('btn-register');
    }

    initAuthHandlers() {
        this.loginBtn?.addEventListener('click', (e) => this.handleLoginClick(e));
        this.registerBtn?.addEventListener('click', (e) => this.handleRegisterClick(e));

        this.loginForm?.addEventListener('submit', (e) => this.handleLoginSubmit(e));
        this.registerForm?.addEventListener('submit', (e) => this.handleRegisterSubmit(e));

        document.getElementById('show-register')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showRegisterForm();
        });

        document.getElementById('show-login')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showLoginForm();
        });
    }

    handleLoginClick(e) {
        e.preventDefault();
        this.showAuthForms();
        this.showLoginForm();
    }

    handleRegisterClick(e) {
        e.preventDefault();
        this.showAuthForms();
        this.showRegisterForm();
    }

    async handleLoginSubmit(e) {
        e.preventDefault();
        const email = this.loginForm.querySelector('#email').value;
        const password = this.loginForm.querySelector('#password').value;

        try {
            const loginResult = this.authService.login(email, password);
            if (loginResult instanceof Promise) {
                if (await loginResult) {
                    this.hideAuthForms();
                    this.updateAuthUI();
                    window.location.reload();
                } else {
                    alert('Невірний email або пароль');
                }
            } else if (loginResult) {
                this.hideAuthForms();
                this.updateAuthUI();
                window.location.reload();
            } else {
                alert('Невірний email або пароль');
            }
        } catch (error) {
            alert('Помилка при вході: ' + error.message);
        }
    }

    async handleRegisterSubmit(e) {
        e.preventDefault();
        const name = this.registerForm.querySelector('#reg-name').value;
        const email = this.registerForm.querySelector('#reg-email').value;
        const password = this.registerForm.querySelector('#reg-password').value;

        try {
            const registerResult = this.authService.register(name, email, password);
            if (registerResult instanceof Promise) {
                if (await registerResult) {
                    alert('Реєстрація успішна! Тепер ви можете увійти.');
                    this.showLoginForm();
                    this.loginForm.querySelector('#email').value = email;
                    this.loginForm.querySelector('#password').value = '';
                }
            } else if (registerResult) {
                alert('Реєстрація успішна! Тепер ви можете увійти.');
                this.showLoginForm();
                this.loginForm.querySelector('#email').value = email;
                this.loginForm.querySelector('#password').value = '';
            }
        } catch (error) {
            alert('Помилка реєстрації: ' + error.message);
        }
    }

    showAuthForms() {
        this.authForms.classList.remove('hidden');
    }

    hideAuthForms() {
        this.authForms.classList.add('hidden');
    }

    showLoginForm() {
        this.loginForm.classList.remove('hidden');
        this.registerForm.classList.add('hidden');
    }

    showRegisterForm() {
        this.loginForm.classList.add('hidden');
        this.registerForm.classList.remove('hidden');
    }

    updateAuthUI() {
        const isAuth = this.authService.isAuthenticated();
        if (this.loginBtn) this.loginBtn.classList.toggle('hidden', isAuth);
        if (this.registerBtn) this.registerBtn.classList.toggle('hidden', isAuth);
    }

    renderUserProfile(container) {
        if (!this.authService.isAuthenticated()) return;

        const user = this.authService.getCurrentUser();
        const bookings = this.bookingService.getUserBookings(user.id);

        container.innerHTML = `
            <div class="profile">
                <h2>Ласкаво просимо, ${user.name}</h2>
                <p>Email: ${user.email}</p>
                <h3>Ваші бронювання</h3>
                ${bookings.length > 0 ? this.renderBookingList(bookings) : '<p>У вас поки немає бронювань</p>'}
                <button id="logout-btn" class="btn">Вийти</button>
            </div>
        `;

        container.querySelector('#logout-btn').addEventListener('click', () => {
            this.authService.logout();
            this.updateAuthUI();
            window.location.reload();
        });
    }

    renderBookingList(bookings) {
        return `
            <div class="bookings-list">
                ${bookings.map(booking => {
            const car = this.carService.getCarById(booking.carId);
            const carInfo = car ? `${car.brand} ${car.model}` : 'Автомобіль не знайдено';
            const startDate = new Date(booking.startDate).toLocaleDateString();
            const endDate = new Date(booking.endDate).toLocaleDateString();

            return `
                    <div class="booking-item">
                        <p>Автомобіль: ${carInfo}</p>
                        <p>Дати: ${startDate} - ${endDate}</p>
                        <p>Вартість: ${booking.totalPrice} грн.</p>
                    </div>
                    `;
        }).join('')}
            </div>
        `;
    }
}
