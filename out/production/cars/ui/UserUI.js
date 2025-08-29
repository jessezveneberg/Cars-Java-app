export class UserUI {
    constructor(authService, bookingService) {
        this.authService = authService;
        this.bookingService = bookingService;
    }

    renderLoginForm(container) {
        container.innerHTML = `
      <div class="auth-form">
        <h2>Login</h2>
        <form id="loginForm">
          <div class="form-group">
            <label for="email">Email:</label>
            <input type="email" id="email" required>
          </div>
          <div class="form-group">
            <label for="password">Password:</label>
            <input type="password" id="password" required>
          </div>
          <button type="submit">Login</button>
        </form>
        <p>Don't have an account? <a href="#" id="showRegister">Register</a></p>
      </div>
    `;

        container.querySelector('#loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const email = container.querySelector('#email').value;
            const password = container.querySelector('#password').value;

            if (this.authService.login(email, password)) {
                this.updateAuthUI();
            } else {
                alert('Invalid credentials');
            }
        });

        container.querySelector('#showRegister').addEventListener('click', (e) => {
            e.preventDefault();
            this.renderRegisterForm(container);
        });
    }

    renderRegisterForm(container) {
        container.innerHTML = `
      <div class="auth-form">
        <h2>Register</h2>
        <form id="registerForm">
          <div class="form-group">
            <label for="name">Name:</label>
            <input type="text" id="name" required>
          </div>
          <div class="form-group">
            <label for="email">Email:</label>
            <input type="email" id="email" required>
          </div>
          <div class="form-group">
            <label for="password">Password:</label>
            <input type="password" id="password" required>
          </div>
          <button type="submit">Register</button>
        </form>
        <p>Already have an account? <a href="#" id="showLogin">Login</a></p>
      </div>
    `;

        container.querySelector('#registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = container.querySelector('#name').value;
            const email = container.querySelector('#email').value;
            const password = container.querySelector('#password').value;

            this.authService.register(name, email, password);
            alert('Registration successful! Please login.');
            this.renderLoginForm(container);
        });

        container.querySelector('#showLogin').addEventListener('click', (e) => {
            e.preventDefault();
            this.renderLoginForm(container);
        });
    }

    renderUserProfile(container) {
        if (!this.authService.isAuthenticated()) return;

        const user = this.authService.currentUser;
        const bookings = this.bookingService.getUserBookings(user.id);

        container.innerHTML = `
      <div class="profile">
        <h2>Welcome, ${user.name}</h2>
        <p>Email: ${user.email}</p>
        
        <h3>Your Bookings</h3>
        ${bookings.length > 0 ?
            this.renderBookingList(bookings) :
            '<p>You have no bookings yet.</p>'}
        
        <button id="logoutBtn">Logout</button>
      </div>
    `;

        container.querySelector('#logoutBtn').addEventListener('click', () => {
            this.authService.logout();
            this.updateAuthUI();
        });
    }

    renderBookingList(bookings) {
        return `
      <div class="bookings-list">
        ${bookings.map(booking => `
          <div class="booking-item">
            <p>Booking #${booking.id}</p>
            <p>Status: ${booking.status}</p>
            <p>Dates: ${booking.startDate.toDateString()} to ${booking.endDate.toDateString()}</p>
            <p>Total: $${booking.totalPrice}</p>
          </div>
        `).join('')}
      </div>
    `;
    }

    updateAuthUI() {
        const authContainer = document.getElementById('auth-container');
        if (this.authService.isAuthenticated()) {
            this.renderUserProfile(authContainer);
        } else {
            this.renderLoginForm(authContainer);
        }
    }
}