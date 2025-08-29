export class CarUI {
    constructor(carService, bookingService, authService) {
        this.carService = carService;
        this.bookingService = bookingService;
        this.authService = authService;
    }

    renderCarList(container, cars) {
        container.innerHTML = '';

        if (cars.length === 0) {
            container.innerHTML = '<p>No cars available.</p>';
            return;
        }

        cars.forEach(car => {
            const carElement = document.createElement('div');
            carElement.className = 'car-card';
            carElement.innerHTML = `
        <img src="${car.imageUrl}" alt="${car.fullName}">
        <h3>${car.fullName}</h3>
        <p>Fuel: ${car.fuelType} | Seats: ${car.seats} | Transmission: ${car.transmission}</p>
        <p>$${car.pricePerDay} per day</p>
        ${car.isAvailable ?
                `<button class="rent-btn" data-id="${car.id}">Rent Now</button>` :
                '<p class="not-available">Not Available</p>'}
      `;

            container.appendChild(carElement);
        });

        // Add event listeners to rent buttons
        container.querySelectorAll('.rent-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                if (!this.authService.isAuthenticated()) {
                    alert('Please login to rent a car');
                    return;
                }

                const carId = parseInt(e.target.getAttribute('data-id'));
                this.showRentForm(carId);
            });
        });
    }

    showRentForm(carId) {
        const car = this.carService.getCarById(carId);
        if (!car) return;

        const formContainer = document.createElement('div');
        formContainer.className = 'rent-form-container';
        formContainer.innerHTML = `
      <div class="rent-form">
        <h3>Rent ${car.fullName}</h3>
        <form id="rentForm">
          <div class="form-group">
            <label for="startDate">Start Date:</label>
            <input type="date" id="startDate" required>
          </div>
          <div class="form-group">
            <label for="endDate">End Date:</label>
            <input type="date" id="endDate" required>
          </div>
          <div class="form-group">
            <button type="submit">Confirm Booking</button>
            <button type="button" class="cancel-btn">Cancel</button>
          </div>
        </form>
      </div>
    `;

        document.body.appendChild(formContainer);

        // Set min date to today
        const today = new Date().toISOString().split('T')[0];
        formContainer.querySelector('#startDate').min = today;
        formContainer.querySelector('#endDate').min = today;

        // Form submission
        formContainer.querySelector('#rentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const startDate = formContainer.querySelector('#startDate').value;
            const endDate = formContainer.querySelector('#endDate').value;

            if (new Date(endDate) <= new Date(startDate)) {
                alert('End date must be after start date');
                return;
            }

            const booking = this.bookingService.createBooking(
                carId,
                this.authService.currentUser.id,
                startDate,
                endDate
            );

            if (booking) {
                alert(`Booking confirmed! Total price: $${booking.totalPrice}`);
                document.body.removeChild(formContainer);
                this.renderCarList(document.getElementById('car-list'), this.carService.getAvailableCars());
            } else {
                alert('Failed to create booking. Please try again.');
            }
        });

        // Cancel button
        formContainer.querySelector('.cancel-btn').addEventListener('click', () => {
            document.body.removeChild(formContainer);
        });
    }
    // Добавить в класс CarUI
    renderSearchForm(container) {
        const searchForm = document.createElement('div');
        searchForm.className = 'search-form';
        searchForm.innerHTML = `
    <h3>Search Cars</h3>
    <form id="searchForm">
      <input type="text" placeholder="Brand" id="searchBrand">
      <select id="searchFuelType">
        <option value="">Any Fuel</option>
        <option value="Petrol">Petrol</option>
        <option value="Diesel">Diesel</option>
      </select>
      <input type="number" placeholder="Max price" id="searchMaxPrice">
      <button type="submit">Search</button>
    </form>
  `;

        container.prepend(searchForm);

        searchForm.querySelector('#searchForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const searchParams = {
                brand: document.getElementById('searchBrand').value,
                fuelType: document.getElementById('searchFuelType').value,
                maxPrice: document.getElementById('searchMaxPrice').value
            };
            this.renderCarList(
                document.getElementById('car-list'),
                this.carService.searchCars(searchParams)
            );
        });
    }
}