export class Booking {
    constructor(id, carId, userId, startDate, endDate, totalPrice, status = 'pending') {
        this.id = id;
        this.carId = carId;
        this.userId = userId;
        this.startDate = new Date(startDate);
        this.endDate = new Date(endDate);
        this.totalPrice = totalPrice;
        this.status = status; // 'pending', 'confirmed', 'cancelled', 'completed'
    }

    get duration() {
        const diffTime = Math.abs(this.endDate - this.startDate);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    // Добавить в класс Booking
    getStatusBadge() {
        const statusColors = {
            pending: 'orange',
            confirmed: 'green',
            cancelled: 'red',
            completed: 'blue'
        };
        return `<span class="status-badge" style="background:${statusColors[this.status]}">${this.status}</span>`;
    }
}