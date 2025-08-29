import {CarUI} from "./ui/CarUI";
import {UserUI} from "./ui/UserUI";
import {AdminUI} from "./ui/AdminUI";
import {CarService} from "./services/CarService";
import {BookingService} from "./services/BookingService";
import {AuthService} from "./services/AuthService";
import {PaymentUI} from "./ui/PaymentUI"; // Добавьте этот импор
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

        // Первоначальная загрузка
        this.showHome();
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

        const carListContainer = document.getElementById('car-list');
        this.carUI.renderSearchForm(carListContainer);
        this.carUI.renderCarList(
            carListContainer,
            this.carService.getAvailableCars()
        );
    }

    showProfile() {
        if (!this.authService.isAuthenticated()) {
            alert('Please login to view your profile');
            return;
        }

        document.getElementById('home-section').classList.add('hidden');
        document.getElementById('profile-section').classList.remove('hidden');
        document.getElementById('admin-section').classList.add('hidden');

        this.userUI.renderUserProfile(document.getElementById('profile-content'));
    }

    showAdminPanel() {
        if (!this.authService.isAdmin()) {
            alert('Admin access required');
            return;
        }

        document.getElementById('home-section').classList.add('hidden');
        document.getElementById('profile-section').classList.add('hidden');
        document.getElementById('admin-section').classList.remove('hidden');

        this.adminUI.renderAdminPanel(document.getElementById('admin-content'));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new App();
});