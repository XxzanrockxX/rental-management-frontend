import { useState } from 'react';
import Header from '../components/Header';
import { createVehicle } from '../services/vehicleApi';
import './Vehicles.css';

const MAX_VEHICLE_YEAR = new Date().getFullYear() + 1;

function normalizePlate(value) {
  return String(value ?? '')
    .toUpperCase()
    .replace(/[\s-]/g, '');
}

function normalizeChassis(value) {
  return String(value ?? '').trim().toUpperCase();
}

function Vehicles() {
  const [feedback, setFeedback] = useState({
    type: '',
    message: '',
  });

  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const vehicle = {
      brand: String(formData.get('vehicle-brand') ?? '').trim(),
      model: String(formData.get('vehicle-model') ?? '').trim(),
      year: Number(formData.get('vehicle-year')),
      color: String(formData.get('vehicle-color') ?? '').trim(),
      plate: normalizePlate(formData.get('vehicle-plate')),
      chassis: normalizeChassis(formData.get('vehicle-chassis')),
      engine: String(formData.get('vehicle-engine') ?? '')
        .trim()
        .toUpperCase(),
      isActive: true,
    };

    const emptyField = Object.entries(vehicle).some(
      ([key, value]) => (
        key !== 'isActive'
        && (value === '' || value === null || value === undefined)
      )
    );

    if (emptyField) {
      setFeedback({
        type: 'error',
        message: 'Todos los campos son obligatorios.',
      });
      return;
    }

    if (
      !Number.isInteger(vehicle.year)
      || vehicle.year < 1900
      || vehicle.year > MAX_VEHICLE_YEAR
    ) {
      setFeedback({
        type: 'error',
        message: `El año debe ser un número entero entre 1900 y ${MAX_VEHICLE_YEAR}.`,
      });
      return;
    }

    const platePattern = /^[A-Z]{3}\d{3,4}$/;

    if (!platePattern.test(vehicle.plate)) {
      setFeedback({
        type: 'error',
        message: 'La placa no tiene un formato válido. Ejemplo: ABC-1234.',
      });
      return;
    }

    vehicle.plate = `${vehicle.plate.slice(0, 3)}-${vehicle.plate.slice(3)}`;

    setIsSaving(true);
    setFeedback({
      type: '',
      message: '',
    });

    try {
      const response = await createVehicle(vehicle);

      form.reset();

      setFeedback({
        type: 'success',
        message: response.message || 'Vehículo registrado correctamente.',
      });
    } catch (error) {
      const message = error.message || '';

      if (
        message.toLowerCase().includes('already registered')
        || message.toLowerCase().includes('duplicate')
      ) {
        setFeedback({
          type: 'error',
          message: 'Ya existe un vehículo registrado con esa placa.',
        });
      } else {
        setFeedback({
          type: 'error',
          message: `No se pudo registrar el vehículo: ${message}`,
        });
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="vehicles-page">
      <Header />

      <main className="vehicles-page__content">
        <div className="vehicles-page__heading">
          <h1>Registro de vehículos</h1>
          <p>Ingresa los datos del vehículo que llega a la rentadora.</p>
        </div>

        <form className="vehicles-form" onSubmit={handleSubmit}>
          <section className="vehicles-form__section">
            <h2>DATOS DEL VEHÍCULO</h2>

            <div className="vehicles-form__grid">
              <div className="vehicles-form__field">
                <label htmlFor="vehicle-brand">Marca</label>
                <input
                  id="vehicle-brand"
                  name="vehicle-brand"
                  type="text"
                  placeholder="Ingrese marca del vehículo"
                  required
                />
              </div>

              <div className="vehicles-form__field">
                <label htmlFor="vehicle-model">Modelo</label>
                <input
                  id="vehicle-model"
                  name="vehicle-model"
                  type="text"
                  placeholder="Ingrese modelo del vehículo"
                  required
                />
              </div>

              <div className="vehicles-form__field">
                <label htmlFor="vehicle-year">Año</label>
                <input
                  id="vehicle-year"
                  name="vehicle-year"
                  type="number"
                  min="1900"
                  max={MAX_VEHICLE_YEAR}
                  step="1"
                  placeholder="Ej. 2024"
                  required
                />
              </div>

              <div className="vehicles-form__field">
                <label htmlFor="vehicle-color">Color</label>
                <input
                  id="vehicle-color"
                  name="vehicle-color"
                  type="text"
                  placeholder="Ingrese color del vehículo"
                  required
                />
              </div>

              <div className="vehicles-form__field">
                <label htmlFor="vehicle-plate">Placas</label>
                <input
                  id="vehicle-plate"
                  name="vehicle-plate"
                  type="text"
                  placeholder="Ej. ABC-1234"
                  maxLength="9"
                  required
                />
              </div>

              <div className="vehicles-form__field">
                <label htmlFor="vehicle-chassis">Chasis</label>
                <input
                  id="vehicle-chassis"
                  name="vehicle-chassis"
                  type="text"
                  placeholder="Ingrese número de chasis"
                  required
                />
              </div>

              <div className="vehicles-form__field">
                <label htmlFor="vehicle-engine">Motor</label>
                <input
                  id="vehicle-engine"
                  name="vehicle-engine"
                  type="text"
                  placeholder="Ingrese número de motor"
                  required
                />
              </div>
            </div>
          </section>

          {feedback.message && (
            <p
              className={`vehicles-form__feedback vehicles-form__feedback--${feedback.type}`}
              role="status"
            >
              {feedback.message}
            </p>
          )}

          <div className="vehicles-form__actions">
            <button type="submit" disabled={isSaving}>
              {isSaving ? 'Registrando...' : 'Registrar vehículo'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default Vehicles;
