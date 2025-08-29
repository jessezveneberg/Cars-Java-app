export class CarUI {
    constructor(carService, bookingService, authService) {
        this.carService = carService;
        this.bookingService = bookingService;
        this.authService = authService;
    }

    renderCarList(container, cars) {
        container.innerHTML = '';

        if (cars.length === 0) {
            container.innerHTML = '<p>Автомобілі відсутні.</p>';
            return;
        }

        cars.forEach(car => {
            const carElement = document.createElement('div');
            carElement.className = 'car-card';
            carElement.innerHTML = `
        <img src="${car.imageUrl}" alt="${car.fullName}">
        <h3>${car.fullName}</h3>
        <p>Паливо: ${car.fuelType} | Місць: ${car.seats} | Коробка: ${car.transmission}</p>
        <p>$${car.pricePerDay} за день</p>
        ${car.isAvailable ?
                `<button class="rent-btn" data-id="${car.id}">Орендувати</button>` :
                '<p class="not-available">Недоступний</p>'}
      `;

            container.appendChild(carElement);
        });

        // Додаємо обробники подій для кнопок оренди
        container.querySelectorAll('.rent-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                if (!this.authService.isAuthenticated()) {
                    alert('Будь ласка, увійдіть, щоб орендувати автомобіль');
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
        <h3>Оренда ${car.fullName}</h3>
        <form id="rentForm">
          <div class="form-group">
            <label for="startDate">Дата початку:</label>
            <input type="date" id="startDate" required>
          </div>
          <div class="form-group">
            <label for="endDate">Дата закінчення:</label>
            <input type="date" id="endDate" required>
          </div>
          <div class="form-group">
            <button type="submit">Підтвердити бронювання</button>
            <button type="button" class="cancel-btn">Скасувати</button>
          </div>
        </form>
      </div>
    `;

        document.body.appendChild(formContainer);

        // Встановлюємо мінімальну дату на сьогодні
        const today = new Date().toISOString().split('T')[0];
        formContainer.querySelector('#startDate').min = today;
        formContainer.querySelector('#endDate').min = today;

        // Обробка відправки форми
        formContainer.querySelector('#rentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const startDate = formContainer.querySelector('#startDate').value;
            const endDate = formContainer.querySelector('#endDate').value;

            if (new Date(endDate) <= new Date(startDate)) {
                alert('Дата закінчення має бути пізніше дати початку');
                return;
            }

            const booking = this.bookingService.createBooking(
                carId,
                this.authService.currentUser.id,
                startDate,
                endDate
            );

            if (booking) {
                alert(`Бронювання підтверджено! Загальна вартість: $${booking.totalPrice}`);
                document.body.removeChild(formContainer);
                this.renderCarList(document.getElementById('car-list'), this.carService.getAvailableCars());
            } else {
                alert('Не вдалося створити бронювання. Спробуйте ще раз.');
            }
        });

        // Кнопка скасування
        formContainer.querySelector('.cancel-btn').addEventListener('click', () => {
            document.body.removeChild(formContainer);
        });
    }

    // Додаємо метод для відображення форми пошуку автомобілів
    renderSearchForm(container) {
        const searchForm = document.createElement('div');
        searchForm.className = 'search-form';
        searchForm.innerHTML = `
    <h3>Пошук автомобілів</h3>
    <form id="searchForm">
      <input type="text" placeholder="Марка" id="searchBrand">
      <select id="searchFuelType">
        <option value="">Будь-яке паливо</option>
        <option value="Petrol">Бензин</option>
        <option value="Diesel">Дизель</option>
      </select>
      <input type="number" placeholder="Макс. ціна" id="searchMaxPrice">
      <button type="submit">Пошук</button>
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
