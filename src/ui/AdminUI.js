export class AdminUI {
    constructor(carService, bookingService, authService) {
        this.carService = carService;
        this.bookingService = bookingService;
        this.authService = authService;
    }

    renderAdminPanel(container) {
        if (!this.authService.isAdmin()) {
            container.innerHTML = '<p class="access-denied">Доступ заборонено. Потрібні права адміністратора.</p>';
            return;
        }

        container.innerHTML = `
            <div class="admin-panel">
                <h2>Панель адміністратора</h2>
                
                <div class="admin-tabs">
                    <button class="tab-btn active" data-tab="cars">Керування авто</button>
                    <button class="tab-btn" data-tab="bookings">Керування бронюваннями</button>
                </div>
                
                <div id="cars-tab" class="tab-content active">
                    <div class="admin-actions">
                        <button id="addCarBtn" class="btn-primary">
                            <i class="fas fa-plus"></i> Додати авто
                        </button>
                        <div class="search-box">
                            <input type="text" id="searchCars" placeholder="Пошук авто...">
                            <i class="fas fa-search"></i>
                        </div>
                    </div>
                    <div id="cars-list" class="cars-grid"></div>
                </div>
                
                <div id="bookings-tab" class="tab-content">
                    <div class="filter-controls">
                        <select id="filterStatus">
                            <option value="all">Всі статуси</option>
                            <option value="pending">Очікують</option>
                            <option value="confirmed">Підтверджені</option>
                            <option value="cancelled">Скасовані</option>
                        </select>
                        <input type="date" id="filterDate">
                    </div>
                    <div id="bookings-list" class="bookings-table"></div>
                </div>
            </div>
        `;

        this.setupTabSwitching(container);
        this.setupSearch();
        this.setupBookingFilters();

        container.querySelector('#addCarBtn').addEventListener('click', () => {
            this.showAddCarForm();
        });

        this.renderCarManagement(document.getElementById('cars-list'));
    }

    setupTabSwitching(container) {
        container.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                container.querySelectorAll('.tab-btn, .tab-content').forEach(el => {
                    el.classList.remove('active');
                });

                btn.classList.add('active');
                const tabId = `${btn.dataset.tab}-tab`;
                document.getElementById(tabId).classList.add('active');

                if (btn.dataset.tab === 'cars') {
                    this.renderCarManagement(document.getElementById('cars-list'));
                } else if (btn.dataset.tab === 'bookings') {
                    this.renderBookingManagement(document.getElementById('bookings-list'));
                }
            });
        });
    }

    setupSearch() {
        const searchInput = document.getElementById('searchCars');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const searchTerm = e.target.value.toLowerCase();
                const cars = this.carService.getAllCars();
                const filteredCars = cars.filter(car =>
                    car.brand.toLowerCase().includes(searchTerm) ||
                    car.model.toLowerCase().includes(searchTerm)
                );
                this.renderCarCards(document.getElementById('cars-list'), filteredCars);
            });
        }
    }

    setupBookingFilters() {
        const statusFilter = document.getElementById('filterStatus');
        const dateFilter = document.getElementById('filterDate');

        const applyFilters = () => {
            const status = statusFilter.value;
            const date = dateFilter.value;
            const allBookings = this.bookingService.getAllBookings();

            let filteredBookings = allBookings;

            if (status !== 'all') {
                filteredBookings = filteredBookings.filter(b => b.status === status);
            }

            if (date) {
                const filterDate = new Date(date);
                filteredBookings = filteredBookings.filter(b =>
                    new Date(b.startDate).toDateString() === filterDate.toDateString() ||
                    new Date(b.endDate).toDateString() === filterDate.toDateString()
                );
            }

            this.renderBookingManagement(document.getElementById('bookings-list'), filteredBookings);
        };

        if (statusFilter) statusFilter.addEventListener('change', applyFilters);
        if (dateFilter) dateFilter.addEventListener('change', applyFilters);
    }

    renderCarManagement(container) {
        const cars = this.carService.getAllCars();
        this.renderCarCards(container, cars);
    }

    renderCarCards(container, cars) {
        container.innerHTML = '';

        if (cars.length === 0) {
            container.innerHTML = '<p class="no-results">Автомобілі не знайдені</p>';
            return;
        }

        container.innerHTML = `
            <div class="cars-grid">
                ${cars.map(car => `
                    <div class="car-card">
                        <div class="car-image">
                            <img src="${car.imageUrl || 'img/default-car.jpg'}" alt="${car.fullName}" 
                                onerror="this.src='img/default-car.jpg'">
                            <span class="availability ${car.isAvailable ? 'available' : 'rented'}">
                                ${car.isAvailable ? 'Доступний' : 'Орендований'}
                            </span>
                        </div>
                        <div class="car-details">
                            <h3>${car.fullName}</h3>
                            <div class="car-specs">
                                <span><i class="fas fa-gas-pump"></i> ${car.fuelType}</span>
                                <span><i class="fas fa-users"></i> ${car.seats} місць</span>
                                <span><i class="fas fa-cog"></i> ${car.transmission}</span>
                            </div>
                            <div class="car-price">
                                $${car.pricePerDay} <small>/ день</small>
                            </div>
                        </div>
                        <div class="car-actions">
                            <button class="btn-edit" data-id="${car.id}">
                                <i class="fas fa-edit"></i> Редагувати
                            </button>
                            <button class="btn-delete" data-id="${car.id}">
                                <i class="fas fa-trash"></i> Видалити
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        container.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', () => {
                const carId = parseInt(btn.dataset.id);
                this.showEditCarForm(carId);
            });
        });

        container.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                const carId = parseInt(btn.dataset.id);
                this.handleDeleteCar(carId);
            });
        });
    }

    handleDeleteCar(carId) {
        if (confirm('Ви впевнені, що хочете видалити цей автомобіль? Цю дію не можна скасувати.')) {
            try {
                if (this.carService && typeof this.carService.deleteCar === 'function') {
                    this.carService.deleteCar(carId);
                    this.showNotification('Автомобіль успішно видалено', 'success');
                    this.renderCarManagement(document.getElementById('cars-list'));
                } else {
                    throw new Error('Метод deleteCar не доступний в carService');
                }
            } catch (error) {
                this.showNotification('Помилка при видаленні автомобіля', 'error');
                console.error('Помилка видалення авто:', error);
            }
        }
    }

    renderBookingManagement(container, bookings = null) {
        const bookingsToRender = bookings || this.bookingService.getAllBookings();

        if (bookingsToRender.length === 0) {
            container.innerHTML = '<p class="no-results">Бронювання не знайдені</p>';
            return;
        }

        container.innerHTML = `
            <div class="bookings-table">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Авто</th>
                            <th>Клієнт</th>
                            <th>Дати</th>
                            <th>Вартість</th>
                            <th>Статус</th>
                            <th>Дії</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${bookingsToRender.map(booking => {
            const car = this.carService.getCarById(booking.carId);
            return `
                                <tr>
                                    <td>#${booking.id}</td>
                                    <td>${car ? car.fullName : 'Невідоме авто'}</td>
                                    <td>Користувач #${booking.userId}</td>
                                    <td>
                                        ${booking.startDate.toLocaleDateString()} - 
                                        ${booking.endDate.toLocaleDateString()}
                                        <small>(${booking.duration} днів)</small>
                                    </td>
                                    <td>$${booking.totalPrice.toFixed(2)}</td>
                                    <td>
                                        <span class="status-badge ${booking.status}">
                                            ${booking.status}
                                        </span>
                                    </td>
                                    <td class="actions">
                                        ${booking.status === 'pending' ? `
                                            <button class="btn-confirm" data-id="${booking.id}">
                                                <i class="fas fa-check"></i> Підтвердити
                                            </button>
                                            <button class="btn-cancel" data-id="${booking.id}">
                                                <i class="fas fa-times"></i> Скасувати
                                            </button>
                                        ` : ''}
                                        <button class="btn-view" data-id="${booking.id}">
                                            <i class="fas fa-eye"></i> Деталі
                                        </button>
                                    </td>
                                </tr>
                            `;
        }).join('')}
                    </tbody>
                </table>
            </div>
        `;

        container.querySelectorAll('.btn-confirm').forEach(btn => {
            btn.addEventListener('click', () => {
                const bookingId = parseInt(btn.dataset.id);
                this.bookingService.updateBookingStatus(bookingId, 'confirmed');
                this.showNotification('Бронювання підтверджено', 'success');
                this.renderBookingManagement(container);
            });
        });

        container.querySelectorAll('.btn-cancel').forEach(btn => {
            btn.addEventListener('click', () => {
                const bookingId = parseInt(btn.dataset.id);
                this.bookingService.updateBookingStatus(bookingId, 'cancelled');
                this.showNotification('Бронювання скасовано', 'warning');
                this.renderBookingManagement(container);
            });
        });

        container.querySelectorAll('.btn-view').forEach(btn => {
            btn.addEventListener('click', () => {
                const bookingId = parseInt(btn.dataset.id);
                this.showBookingDetails(bookingId);
            });
        });
    }

    showAddCarForm() {
        const formContainer = this.createModal('Додати автомобіль');
        formContainer.innerHTML = `
            <form id="addCarForm">
                <div class="form-grid">
                    <div class="form-group">
                        <label for="brand">Марка*</label>
                        <input type="text" id="brand" required>
                    </div>
                    <div class="form-group">
                        <label for="model">Модель*</label>
                        <input type="text" id="model" required>
                    </div>
                    <div class="form-group">
                        <label for="year">Рік*</label>
                        <input type="number" id="year" min="2000" max="${new Date().getFullYear()}" required>
                    </div>
                    <div class="form-group">
                        <label for="price">Ціна за день*</label>
                        <input type="number" id="price" min="1" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label for="fuelType">Тип палива*</label>
                        <select id="fuelType" required>
                            <option value="Petrol">Бензин</option>
                            <option value="Diesel">Дизель</option>
                            <option value="Electric">Електро</option>
                            <option value="Hybrid">Гібрид</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="seats">Кількість місць*</label>
                        <input type="number" id="seats" min="2" max="8" required>
                    </div>
                    <div class="form-group">
                        <label for="transmission">Коробка передач*</label>
                        <select id="transmission" required>
                            <option value="Automatic">Автоматична</option>
                            <option value="Manual">Механічна</option>
                        </select>
                    </div>
                    <div class="form-group full-width">
                        <label for="imageUrl">URL зображення</label>
                        <input type="text" id="imageUrl" placeholder="Залиште порожнім для стандартного зображення">
                    </div>
                    <div class="form-group full-width">
                        <label for="description">Опис</label>
                        <textarea id="description" rows="3"></textarea>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn-primary">
                        <i class="fas fa-save"></i> Зберегти авто
                    </button>
                    <button type="button" class="btn-cancel">
                        <i class="fas fa-times"></i> Скасувати
                    </button>
                </div>
            </form>
        `;

        formContainer.querySelector('#addCarForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddCar();
            document.body.removeChild(formContainer.parentElement);
        });

        formContainer.querySelector('.btn-cancel').addEventListener('click', () => {
            document.body.removeChild(formContainer.parentElement);
        });
    }

    handleAddCar() {
        const form = document.getElementById('addCarForm');
        const newCar = {
            brand: form.querySelector('#brand').value,
            model: form.querySelector('#model').value,
            year: parseInt(form.querySelector('#year').value),
            pricePerDay: parseFloat(form.querySelector('#price').value),
            fuelType: form.querySelector('#fuelType').value,
            seats: parseInt(form.querySelector('#seats').value),
            transmission: form.querySelector('#transmission').value,
            imageUrl: form.querySelector('#imageUrl').value || '',
            description: form.querySelector('#description').value
        };

        this.carService.addCar(newCar);
        this.showNotification('Автомобіль успішно додано', 'success');
        this.renderCarManagement(document.getElementById('cars-list'));
    }

    showEditCarForm(carId) {
        const car = this.carService.getCarById(carId);
        if (!car) return;

        const formContainer = this.createModal(`Редагувати ${car.fullName}`);
        formContainer.innerHTML = `
            <form id="editCarForm">
                <div class="form-grid">
                    <div class="form-group">
                        <label for="editBrand">Марка*</label>
                        <input type="text" id="editBrand" value="${car.brand}" required>
                    </div>
                    <div class="form-group">
                        <label for="editModel">Модель*</label>
                        <input type="text" id="editModel" value="${car.model}" required>
                    </div>
                    <div class="form-group">
                        <label for="editYear">Рік*</label>
                        <input type="number" id="editYear" value="${car.year}" min="2000" max="${new Date().getFullYear()}" required>
                    </div>
                    <div class="form-group">
                        <label for="editPrice">Ціна за день*</label>
                        <input type="number" id="editPrice" value="${car.pricePerDay}" min="1" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label for="editFuelType">Тип палива*</label>
                        <select id="editFuelType" required>
                            <option value="Petrol" ${car.fuelType === 'Petrol' ? 'selected' : ''}>Бензин</option>
                            <option value="Diesel" ${car.fuelType === 'Diesel' ? 'selected' : ''}>Дизель</option>
                            <option value="Electric" ${car.fuelType === 'Electric' ? 'selected' : ''}>Електро</option>
                            <option value="Hybrid" ${car.fuelType === 'Hybrid' ? 'selected' : ''}>Гібрид</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="editSeats">Кількість місць*</label>
                        <input type="number" id="editSeats" value="${car.seats}" min="2" max="8" required>
                    </div>
                    <div class="form-group">
                        <label for="editTransmission">Коробка передач*</label>
                        <select id="editTransmission" required>
                            <option value="Automatic" ${car.transmission === 'Automatic' ? 'selected' : ''}>Автоматична</option>
                            <option value="Manual" ${car.transmission === 'Manual' ? 'selected' : ''}>Механічна</option>
                        </select>
                    </div>
                    <div class="form-group full-width">
                        <label for="editImageUrl">URL зображення</label>
                        <input type="text" id="editImageUrl" value="${car.imageUrl || ''}">
                    </div>
                    <div class="form-group full-width">
                        <label for="editDescription">Опис</label>
                        <textarea id="editDescription" rows="3">${car.description || ''}</textarea>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn-primary">
                        <i class="fas fa-save"></i> Зберегти зміни
                    </button>
                    <button type="button" class="btn-cancel">
                        <i class="fas fa-times"></i> Скасувати
                    </button>
                </div>
            </form>
        `;

        formContainer.querySelector('#editCarForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleEditCar(carId);
            document.body.removeChild(formContainer.parentElement);
        });

        formContainer.querySelector('.btn-cancel').addEventListener('click', () => {
            document.body.removeChild(formContainer.parentElement);
        });
    }

    handleEditCar(carId) {
        const form = document.getElementById('editCarForm');
        const updatedCar = {
            brand: form.querySelector('#editBrand').value,
            model: form.querySelector('#editModel').value,
            year: parseInt(form.querySelector('#editYear').value),
            pricePerDay: parseFloat(form.querySelector('#editPrice').value),
            fuelType: form.querySelector('#editFuelType').value,
            seats: parseInt(form.querySelector('#editSeats').value),
            transmission: form.querySelector('#editTransmission').value,
            imageUrl: form.querySelector('#editImageUrl').value || '',
            description: form.querySelector('#editDescription').value
        };

        this.carService.updateCar(carId, updatedCar);
        this.showNotification('Автомобіль успішно оновлено', 'success');
        this.renderCarManagement(document.getElementById('cars-list'));
    }

    showBookingDetails(bookingId) {
        const booking = this.bookingService.getBookingById(bookingId);
        if (!booking) return;

        const car = this.carService.getCarById(booking.carId);
        const user = this.authService.users.find(u => u.id === booking.userId);

        const modal = this.createModal(`Деталі бронювання #${bookingId}`);
        modal.innerHTML = `
            <div class="booking-details">
                <div class="detail-row">
                    <span class="detail-label">Статус:</span>
                    <span class="status-badge ${booking.status}">${booking.status}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Автомобіль:</span>
                    <span>${car ? car.fullName : 'Невідомий автомобіль'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Клієнт:</span>
                    <span>${user ? user.name : 'Користувач #' + booking.userId}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Дати:</span>
                    <span>
                        ${booking.startDate.toLocaleDateString()} - 
                        ${booking.endDate.toLocaleDateString()}
                        (${booking.duration} днів)
                    </span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Загальна вартість:</span>
                    <span>$${booking.totalPrice.toFixed(2)}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Створено:</span>
                    <span>${new Date().toLocaleString()}</span>
                </div>
            </div>
            <div class="modal-actions">
                ${booking.status === 'pending' ? `
                    <button class="btn-confirm" data-id="${bookingId}">
                        <i class="fas fa-check"></i> Підтвердити бронювання
                    </button>
                    <button class="btn-cancel-booking" data-id="${bookingId}">
                        <i class="fas fa-times"></i> Скасувати бронювання
                    </button>
                ` : ''}
                <button class="btn-close">
                    <i class="fas fa-times"></i> Закрити
                </button>
            </div>
        `;

        modal.querySelector('.btn-close').addEventListener('click', () => {
            document.body.removeChild(modal.parentElement);
        });

        if (booking.status === 'pending') {
            modal.querySelector('.btn-confirm').addEventListener('click', () => {
                this.bookingService.updateBookingStatus(bookingId, 'confirmed');
                this.showNotification('Бронювання підтверджено', 'success');
                document.body.removeChild(modal.parentElement);
                this.renderBookingManagement(document.getElementById('bookings-list'));
            });

            modal.querySelector('.btn-cancel-booking').addEventListener('click', () => {
                this.bookingService.updateBookingStatus(bookingId, 'cancelled');
                this.showNotification('Бронювання скасовано', 'warning');
                document.body.removeChild(modal.parentElement);
                this.renderBookingManagement(document.getElementById('bookings-list'));
            });
        }
    }

    createModal(title) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-container">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-content"></div>
            </div>
        `;

        modal.querySelector('.modal-close').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        const content = modal.querySelector('.modal-content');
        document.body.appendChild(modal);
        return content;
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
}