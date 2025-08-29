export class Car {
    constructor(id, brand, model, year, pricePerDay, fuelType, seats, transmission, imageUrl, isAvailable = true) {
        this.id = id;
        this.brand = brand;
        this.model = model;
        this.year = year;
        this.pricePerDay = pricePerDay;
        this.fuelType = fuelType;
        this.seats = seats;
        this.transmission = transmission;
        this.imageUrl = imageUrl;
        this.isAvailable = isAvailable;
    }

    get fullName() {
        return `${this.brand} ${this.model} (${this.year})`;
    }
}