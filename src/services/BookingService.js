import { Booking } from "../models/Booking.js";

export class BookingService {
    constructor(carService) {
        this.carService = carService;
        this.bookings = [];
    }

    createBooking(carId, userId, startDate, endDate) {
        const car = this.carService.getCarById(carId);
        if (!car || !car.isAvailable) {
            console.error(`Car ${carId} not found or not available`);
            return null;
        }

        const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
        const totalPrice = days * car.pricePerDay;

        const id = this.bookings.length > 0
            ? Math.max(...this.bookings.map(b => b.id)) + 1
            : 1;

        const newBooking = new Booking(
            id,
            carId,
            userId,
            startDate,
            endDate,
            totalPrice
        );

        this.carService.updateCarAvailability(carId, false);
        this.bookings.push(newBooking);

        // Trigger payment process
        const event = new CustomEvent('bookingCreated', {
            detail: { bookingId: newBooking.id }
        });
        document.dispatchEvent(event);

        return newBooking;
    }

    getBookingById(id) {
        const booking = this.bookings.find(b => b.id === id);
        if (!booking) {
            console.warn(`Booking with ID ${id} not found`);
        }
        return booking;
    }

    getUserBookings(userId) {
        return this.bookings
            .filter(booking => booking.userId === userId)
            .sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
    }

    getAllBookings() {
        return [...this.bookings].sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
    }

    updateBookingStatus(bookingId, status) {
        const booking = this.getBookingById(bookingId);
        if (!booking) return false;

        const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
        if (!validStatuses.includes(status)) {
            console.error(`Invalid status: ${status}`);
            return false;
        }

        // If cancelling or completing, make car available again
        if (['cancelled', 'completed'].includes(status)) {
            this.carService.updateCarAvailability(booking.carId, true);
        }

        booking.status = status;
        return true;
    }

    cancelBooking(bookingId) {
        return this.updateBookingStatus(bookingId, 'cancelled');
    }

    completeBooking(bookingId) {
        return this.updateBookingStatus(bookingId, 'completed');
    }

    getCarBookings(carId) {
        return this.bookings
            .filter(booking => booking.carId === carId)
            .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    }

    isCarAvailable(carId, startDate, endDate, excludeBookingId = null) {
        const bookings = this.getCarBookings(carId);
        const targetStart = new Date(startDate);
        const targetEnd = new Date(endDate);

        return !bookings.some(booking => {
            if (excludeBookingId && booking.id === excludeBookingId) return false;

            const bookingStart = new Date(booking.startDate);
            const bookingEnd = new Date(booking.endDate);

            return (
                (targetStart >= bookingStart && targetStart <= bookingEnd) ||
                (targetEnd >= bookingStart && targetEnd <= bookingEnd) ||
                (targetStart <= bookingStart && targetEnd >= bookingEnd)
            );
        });
    }
}