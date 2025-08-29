export class PaymentUI {
    constructor(bookingService) {
        this.bookingService = bookingService;
    }

    showPaymentForm(bookingId) {
        const booking = this.bookingService.getBookingById(bookingId);
        if (!booking) return;

        const formContainer = document.createElement('div');
        formContainer.className = 'modal-overlay';
        formContainer.innerHTML = `
      <div class="payment-modal">
        <div class="payment-header">
          <h3>Завершення оплати</h3>
          <button class="close-btn">&times;</button>
        </div>
        <div class="payment-body">
          <div class="booking-summary">
            <p><strong>ID бронювання:</strong> #${booking.id}</p>
            <p><strong>Сума до сплати:</strong> $${booking.totalPrice}</p>
            <p><strong>Дати:</strong> ${booking.startDate.toDateString()} - ${booking.endDate.toDateString()}</p>
          </div>
          <form id="paymentForm">
            <div class="form-group">
              <label>Номер картки</label>
              <input type="text" placeholder="1234 5678 9012 3456" pattern="[0-9\\s]{16,19}" required>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Термін дії</label>
                <input type="month" required>
              </div>
              <div class="form-group">
                <label>CVV</label>
                <input type="text" placeholder="123" pattern="\\d{3}" required>
              </div>
            </div>
            <button type="submit" class="btn-pay">Сплатити зараз</button>
          </form>
        </div>
      </div>
    `;

        document.body.appendChild(formContainer);

        formContainer.querySelector('.close-btn').addEventListener('click', () => {
            document.body.removeChild(formContainer);
        });

        formContainer.querySelector('#paymentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.processPayment(bookingId);
            document.body.removeChild(formContainer);
        });
    }

    processPayment(bookingId) {
        // У реальному застосунку тут буде інтеграція з платіжною системою
        this.bookingService.updateBookingStatus(bookingId, 'підтверджено');

        // Показуємо повідомлення про успішну оплату
        const notification = document.createElement('div');
        notification.className = 'payment-notification success';
        notification.innerHTML = `
      <p>Оплата успішна! Ваше бронювання підтверджено.</p>
    `;
        document.body.appendChild(notification);

        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    }
}
