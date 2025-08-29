import { Car } from '../models/Car.js';

export class CarService {
    constructor() {
        this.cars = [
            new Car(1, 'Toyota', 'Camry', 2022, 50, 'Petrol', 5, 'Automatic', 'img/toyota-camry.jpg'),
            new Car(2, 'Honda', 'Civic', 2021, 45, 'Petrol', 5, 'Manual', 'img/honda-civic.jpg'),
            new Car(3, 'Ford', 'Focus', 2020, 40, 'Diesel', 5, 'Automatic', 'img/ford-focus.jpg'),
            new Car(4, 'BMW', 'X5', 2023, 90, 'Petrol', 5, 'Automatic', 'img/bmw-x5.jpg'),
            new Car(5, 'Audi', 'A4', 2021, 70, 'Petrol', 5, 'Automatic', 'img/audi-a4.jpg')
        ];
    }

    getAllCars() {
        return this.cars;
    }

    getAvailableCars() {
        return this.cars.filter(car => car.isAvailable);
    }

    getCarById(id) {
        return this.cars.find(car => car.id === id);
    }

    addCar(carData) {
        const id = this.cars.length + 1;
        const newCar = new Car(
            id,
            carData.brand,
            carData.model,
            carData.year,
            carData.pricePerDay,
            carData.fuelType,
            carData.seats,
            carData.transmission,
            carData.imageUrl
        );
        this.cars.push(newCar);
        return newCar;
    }

    updateCarAvailability(id, isAvailable) {
        const car = this.getCarById(id);
        if (car) {
            car.isAvailable = isAvailable;
            return true;
        }
        return false;
    }
}