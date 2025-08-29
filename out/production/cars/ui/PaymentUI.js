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
          <h3>Complete Payment</h3>
          <button class="close-btn">&times;</button>
        </div>
        <div class="payment-body">
          <div class="booking-summary">
            <p><strong>Booking ID:</strong> #${booking.id}</p>
            <p><strong>Amount Due:</strong> $${booking.totalPrice}</p>
            <p><strong>Dates:</strong> ${booking.startDate.toDateString()} - ${booking.endDate.toDateString()}</p>
          </div>
          <form id="paymentForm">
            <div class="form-group">
              <label>Card Number</label>
              <input type="text" placeholder="1234 5678 9012 3456" pattern="[0-9\s]{16,19}" required>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Expiry Date</label>
                <input type="month" required>
              </div>
              <div class="form-group">
                <label>CVV</label>
                <input type="text" placeholder="123" pattern="\\d{3}" required>
              </div>
            </div>
            <button type="submit" class="btn-pay">Pay Now</button>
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
        // В реальном приложении здесь будет интеграция с платежной системой
        this.bookingService.updateBookingStatus(bookingId, 'confirmed');

        // Показываем уведомление об успешной оплате
        const notification = document.createElement('div');
        notification.className = 'payment-notification success';
        notification.innerHTML = `
      <p>Payment successful! Your booking is confirmed.</p>
    `;
        document.body.appendChild(notification);

        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    }
}