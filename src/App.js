import {CarUI} from "./ui/CarUI.js";
import {UserUI} from "./ui/UserUI.js"; // Импортируем UserUI из отдельного файла
import {AdminUI} from "./ui/AdminUI.js";
import {CarService} from "./services/CarService.js";
import {BookingService} from "./services/BookingService.js";
import {AuthService} from "./services/AuthService.js";
import {PaymentUI} from "./ui/PaymentUI.js";

class App {
    constructor() {
        this.authService = new AuthService();
        this.carService = new CarService();
        this.bookingService = new BookingService(this.carService);

        this.carUI = new CarUI(this.carService, this.bookingService, this.authService);
        this.userUI = new UserUI(this.authService, this.bookingService);
        this.adminUI = new AdminUI(this.carService, this.bookingService, this.authService);
        this.paymentUI = new PaymentUI(this.bookingService);

        this.init();
    }

    init() {
        this.userUI.updateAuthUI();
        this.initPaymentHandlers();
        this.setupNavigation();
        this.showHome();
    }

    setupNavigation() {
        document.getElementById('nav-home').addEventListener('click', (e) => {
            e.preventDefault();
            this.showHome();
        });

        document.getElementById('nav-profile').addEventListener('click', (e) => {
            e.preventDefault();
            this.showProfile();
        });

        document.getElementById('nav-admin').addEventListener('click', (e) => {
            e.preventDefault();
            this.showAdminPanel();
        });
    }

    initPaymentHandlers() {
        document.addEventListener('bookingCreated', (e) => {
            this.paymentUI.showPaymentForm(e.detail.bookingId);
        });
    }

    showHome() {
        document.getElementById('home-section').classList.remove('hidden');
        document.getElementById('profile-section').classList.add('hidden');
        document.getElementById('admin-section').classList.add('hidden');
        document.getElementById('auth-forms').classList.add('hidden');

        const carListContainer = document.getElementById('car-list');
        carListContainer.innerHTML = '';
        this.carUI.renderSearchForm(carListContainer);
        this.carUI.renderCarList(
            carListContainer,
            this.carService.getAvailableCars()
        );
    }

    showProfile() {
        if (!this.authService.isAuthenticated()) {
            alert('Please login to view your profile');
            document.getElementById('auth-forms').classList.remove('hidden');
            this.userUI.showLoginForm();
            return;
        }

        document.getElementById('home-section').classList.add('hidden');
        document.getElementById('profile-section').classList.remove('hidden');
        document.getElementById('admin-section').classList.add('hidden');
        document.getElementById('auth-forms').classList.add('hidden');

        const profileContent = document.getElementById('profile-content');
        profileContent.innerHTML = '';
        this.userUI.renderUserProfile(profileContent);
    }

    showAdminPanel() {
        if (!this.authService.isAdmin()) {
            alert('Admin access required');
            return;
        }

        document.getElementById('home-section').classList.add('hidden');
        document.getElementById('profile-section').classList.add('hidden');
        document.getElementById('admin-section').classList.remove('hidden');
        document.getElementById('auth-forms').classList.add('hidden');

        const adminContent = document.getElementById('admin-content');
        adminContent.innerHTML = '';
        this.adminUI.renderAdminPanel(adminContent);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new App();
});