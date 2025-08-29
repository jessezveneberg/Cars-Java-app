export class AdminUI {
    constructor(carService, bookingService, authService) {
        this.carService = carService;
        this.bookingService = bookingService;
        this.authService = authService;
    }

    renderAdminPanel(container) {
        if (!this.authService.isAdmin()) {
            container.innerHTML = '<p class="access-denied">Access denied. Admin privileges required.</p>';
            return;
        }

        container.innerHTML = `
      <div class="admin-panel">
        <h2>Admin Panel</h2>
        
        <div class="admin-tabs">
          <button class="tab-btn active" data-tab="cars">Manage Cars</button>
          <button class="tab-btn" data-tab="bookings">Manage Bookings</button>
        </div>
        
        <div id="cars-tab" class="tab-content active">
          <div class="admin-actions">
            <button id="addCarBtn" class="btn-primary">
              <i class="fas fa-plus"></i> Add New Car
            </button>
            <div class="search-box">
              <input type="text" id="searchCars" placeholder="Search cars...">
              <i class="fas fa-search"></i>
            </div>
          </div>
          <div id="cars-list" class="cars-grid"></div>
        </div>
        
        <div id="bookings-tab" class="tab-content">
          <div class="filter-controls">
            <select id="filterStatus">
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <input type="date" id="filterDate">
          </div>
          <div id="bookings-list" class="bookings-table"></div>
        </div>
      </div>
    `;

        // Инициализация вкладок
        this.setupTabSwitching(container);

        // Инициализация поиска
        this.setupSearch();

        // Инициализация фильтров бронирований
        this.setupBookingFilters();

        // Кнопка добавления автомобиля
        container.querySelector('#addCarBtn').addEventListener('click', () => {
            this.showAddCarForm();
        });

        // Первоначальная загрузка данных
        this.renderCarManagement(document.getElementById('cars-list'));
    }

    setupTabSwitching(container) {
        container.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                // Удаляем активный класс у всех вкладок
                container.querySelectorAll('.tab-btn, .tab-content').forEach(el => {
                    el.classList.remove('active');
                });

                // Добавляем активный класс текущей вкладке
                btn.classList.add('active');
                const tabId = `${btn.dataset.tab}-tab`;
                document.getElementById(tabId).classList.add('active');

                // Перерисовываем контент вкладки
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
            const bookings = this.bookingService.getAllBookings();

            let filtered = bookings;

            if (status !== 'all') {
                filtered = filtered.filter(b => b.status === status);
            }

            if (date) {
                const filterDate = new Date(date);
                filtered = filtered.filter(b =>
                    new Date(b.startDate).toDateString() === filterDate.toDateString() ||
                    new Date(b.endDate).toDateString() === filterDate.toDateString()
                );
            }

            this.renderBookingManagement(document.getElementById('bookings-list'), filtered);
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
            container.innerHTML = '<p class="no-results">No cars found</p>';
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
                ${car.isAvailable ? 'Available' : 'Rented'}
              </span>
            </div>
            <div class="car-details">
              <h3>${car.fullName}</h3>
              <div class="car-specs">
                <span><i class="fas fa-gas-pump"></i> ${car.fuelType}</span>
                <span><i class="fas fa-users"></i> ${car.seats} seats</span>
                <span><i class="fas fa-cog"></i> ${car.transmission}</span>
              </div>
              <div class="car-price">
                $${car.pricePerDay} <small>/ day</small>
              </div>
            </div>
            <div class="car-actions">
              <button class="btn-edit" data-id="${car.id}">
                <i class="fas fa-edit"></i> Edit
              </button>
              <button class="btn-delete" data-id="${car.id}">
                <i class="fas fa-trash"></i> Delete
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

        // Обработчики для кнопок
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
        if (confirm('Are you sure you want to delete this car? This action cannot be undone.')) {
            try {
                this.carService.deleteCar(carId);
                this.showNotification('Car deleted successfully', 'success');
                this.renderCarManagement(document.getElementById('cars-list'));
            } catch (error) {
                this.showNotification('Error deleting car', 'error');
                console.error('Error deleting car:', error);
            }
        }
    }

    renderBookingManagement(container, bookingsToShow = null) {
        const bookings = bookingsToShow || this.bookingService.getAllBookings();

        if (bookings.length === 0) {
            container.innerHTML = '<p class="no-results">No bookings found</p>';
            return;
        }

        container.innerHTML = `
      <div class="bookings-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Car</th>
              <th>Customer</th>
              <th>Dates</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${bookings.map(booking => {
            const car = this.carService.getCarById(booking.carId);
            return `
                <tr>
                  <td>#${booking.id}</td>
                  <td>${car ? car.fullName : 'Unknown Car'}</td>
                  <td>User #${booking.userId}</td>
                  <td>
                    ${booking.startDate.toLocaleDateString()} - 
                    ${booking.endDate.toLocaleDateString()}
                    <small>(${booking.duration} days)</small>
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
                        <i class="fas fa-check"></i> Confirm
                      </button>
                      <button class="btn-cancel" data-id="${booking.id}">
                        <i class="fas fa-times"></i> Cancel
                      </button>
                    ` : ''}
                    <button class="btn-view" data-id="${booking.id}">
                      <i class="fas fa-eye"></i> Details
                    </button>
                  </td>
                </tr>
              `;
        }).join('')}
          </tbody>
        </table>
      </div>
    `;

        // Обработчики для кнопок бронирований
        container.querySelectorAll('.btn-confirm').forEach(btn => {
            btn.addEventListener('click', () => {
                const bookingId = parseInt(btn.dataset.id);
                this.bookingService.updateBookingStatus(bookingId, 'confirmed');
                this.showNotification('Booking confirmed', 'success');
                this.renderBookingManagement(container);
            });
        });

        container.querySelectorAll('.btn-cancel').forEach(btn => {
            btn.addEventListener('click', () => {
                const bookingId = parseInt(btn.dataset.id);
                this.bookingService.updateBookingStatus(bookingId, 'cancelled');
                this.showNotification('Booking cancelled', 'warning');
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
        const formContainer = this.createModal('Add New Car');
        formContainer.innerHTML = `
      <form id="addCarForm">
        <div class="form-grid">
          <div class="form-group">
            <label for="brand">Brand*</label>
            <input type="text" id="brand" required>
          </div>
          <div class="form-group">
            <label for="model">Model*</label>
            <input type="text" id="model" required>
          </div>
          <div class="form-group">
            <label for="year">Year*</label>
            <input type="number" id="year" min="2000" max="${new Date().getFullYear()}" required>
          </div>
          <div class="form-group">
            <label for="price">Price per day*</label>
            <input type="number" id="price" min="1" step="0.01" required>
          </div>
          <div class="form-group">
            <label for="fuelType">Fuel Type*</label>
            <select id="fuelType" required>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Electric">Electric</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
          <div class="form-group">
            <label for="seats">Seats*</label>
            <input type="number" id="seats" min="2" max="8" required>
          </div>
          <div class="form-group">
            <label for="transmission">Transmission*</label>
            <select id="transmission" required>
              <option value="Automatic">Automatic</option>
              <option value="Manual">Manual</option>
            </select>
          </div>
          <div class="form-group full-width">
            <label for="imageUrl">Image URL</label>
            <input type="text" id="imageUrl" placeholder="Leave empty for default image">
          </div>
          <div class="form-group full-width">
            <label for="description">Description</label>
            <textarea id="description" rows="3"></textarea>
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn-primary">
            <i class="fas fa-save"></i> Save Car
          </button>
          <button type="button" class="btn-cancel">
            <i class="fas fa-times"></i> Cancel
          </button>
        </div>
      </form>
    `;

        formContainer.querySelector('#addCarForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddCar();
            document.body.removeChild(formContainer);
        });

        formContainer.querySelector('.btn-cancel').addEventListener('click', () => {
            document.body.removeChild(formContainer);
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
        this.showNotification('Car added successfully', 'success');
        this.renderCarManagement(document.getElementById('cars-list'));
    }

    showEditCarForm(carId) {
        const car = this.carService.getCarById(carId);
        if (!car) return;

        const formContainer = this.createModal(`Edit ${car.fullName}`);
        formContainer.innerHTML = `
      <form id="editCarForm">
        <div class="form-grid">
          <div class="form-group">
            <label for="editBrand">Brand*</label>
            <input type="text" id="editBrand" value="${car.brand}" required>
          </div>
          <div class="form-group">
            <label for="editModel">Model*</label>
            <input type="text" id="editModel" value="${car.model}" required>
          </div>
          <div class="form-group">
            <label for="editYear">Year*</label>
            <input type="number" id="editYear" value="${car.year}" min="2000" max="${new Date().getFullYear()}" required>
          </div>
          <div class="form-group">
            <label for="editPrice">Price per day*</label>
            <input type="number" id="editPrice" value="${car.pricePerDay}" min="1" step="0.01" required>
          </div>
          <div class="form-group">
            <label for="editFuelType">Fuel Type*</label>
            <select id="editFuelType" required>
              <option value="Petrol" ${car.fuelType === 'Petrol' ? 'selected' : ''}>Petrol</option>
              <option value="Diesel" ${car.fuelType === 'Diesel' ? 'selected' : ''}>Diesel</option>
              <option value="Electric" ${car.fuelType === 'Electric' ? 'selected' : ''}>Electric</option>
              <option value="Hybrid" ${car.fuelType === 'Hybrid' ? 'selected' : ''}>Hybrid</option>
            </select>
          </div>
          <div class="form-group">
            <label for="editSeats">Seats*</label>
            <input type="number" id="editSeats" value="${car.seats}" min="2" max="8" required>
          </div>
          <div class="form-group">
            <label for="editTransmission">Transmission*</label>
            <select id="editTransmission" required>
              <option value="Automatic" ${car.transmission === 'Automatic' ? 'selected' : ''}>Automatic</option>
              <option value="Manual" ${car.transmission === 'Manual' ? 'selected' : ''}>Manual</option>
            </select>
          </div>
          <div class="form-group full-width">
            <label for="editImageUrl">Image URL</label>
            <input type="text" id="editImageUrl" value="${car.imageUrl || ''}">
          </div>
          <div class="form-group full-width">
            <label for="editDescription">Description</label>
            <textarea id="editDescription" rows="3">${car.description || ''}</textarea>
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn-primary">
            <i class="fas fa-save"></i> Save Changes
          </button>
          <button type="button" class="btn-cancel">
            <i class="fas fa-times"></i> Cancel
          </button>
        </div>
      </form>
    `;

        formContainer.querySelector('#editCarForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleEditCar(carId);
            document.body.removeChild(formContainer);
        });

        formContainer.querySelector('.btn-cancel').addEventListener('click', () => {
            document.body.removeChild(formContainer);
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

        // В реальном приложении здесь будет вызов метода updateCar
        this.showNotification('Car updated successfully', 'success');
        console.log('Updating car:', carId, updatedCar);

        // Обновляем интерфейс
        this.renderCarManagement(document.getElementById('cars-list'));
    }

    showBookingDetails(bookingId) {
        const booking = this.bookingService.getBookingById(bookingId);
        if (!booking) return;

        const car = this.carService.getCarById(booking.carId);
        const user = this.authService.users.find(u => u.id === booking.userId);

        const modal = this.createModal(`Booking #${bookingId} Details`);
        modal.innerHTML = `
      <div class="booking-details">
        <div class="detail-row">
          <span class="detail-label">Status:</span>
          <span class="status-badge ${booking.status}">${booking.status}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Car:</span>
          <span>${car ? car.fullName : 'Unknown Car'}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Customer:</span>
          <span>${user ? user.name : 'User #' + booking.userId}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Dates:</span>
          <span>
            ${booking.startDate.toLocaleDateString()} - 
            ${booking.endDate.toLocaleDateString()}
            (${booking.duration} days)
          </span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Total Price:</span>
          <span>$${booking.totalPrice.toFixed(2)}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Created At:</span>
          <span>${new Date().toLocaleString()}</span>
        </div>
      </div>
      <div class="modal-actions">
        ${booking.status === 'pending' ? `
          <button class="btn-confirm" data-id="${bookingId}">
            <i class="fas fa-check"></i> Confirm Booking
          </button>
          <button class="btn-cancel-booking" data-id="${bookingId}">
            <i class="fas fa-times"></i> Cancel Booking
          </button>
        ` : ''}
        <button class="btn-close">
          <i class="fas fa-times"></i> Close
        </button>
      </div>
    `;

        modal.querySelector('.btn-close').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        if (booking.status === 'pending') {
            modal.querySelector('.btn-confirm').addEventListener('click', () => {
                this.bookingService.updateBookingStatus(bookingId, 'confirmed');
                this.showNotification('Booking confirmed', 'success');
                document.body.removeChild(modal);
                this.renderBookingManagement(document.getElementById('bookings-list'));
            });

            modal.querySelector('.btn-cancel-booking').addEventListener('click', () => {
                this.bookingService.updateBookingStatus(bookingId, 'cancelled');
                this.showNotification('Booking cancelled', 'warning');
                document.body.removeChild(modal);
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