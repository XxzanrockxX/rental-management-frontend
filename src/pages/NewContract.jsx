import { useEffect, useState } from 'react';

import { getWeatherForecast, searchLocation } from '../services/weatherApi';

import {
  getCustomerByNationalId,
  createCustomer,
  updateCustomer,
} from '../services/customerApi';

import { getVehicleByPlate } from '../services/vehicleApi';

import { createContract } from '../services/contractApi';

import { createTravelRecommendation } from '../utils/contractWeather';

import CustomerData from '../components/contract/CustomerData';
import VehicleData from '../components/contract/VehicleData';
import DateAndMileage from '../components/contract/DateAndMileage';
import DestinationSection from '../components/contract/DestinationSection';
import TravelRecommendation from '../components/contract/TravelRecommendation';
import EquipmentSection from '../components/contract/EquipmentSection';
import DamagePanel from '../components/contract/DamagePanel';
import ObservationsPanel from '../components/contract/ObservationsPanel';
import ContractSave from '../components/contract/ContractSave';

import './NewContract.css';

function getEcuadorDateTime() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Guayaquil',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}`,
  };
}

function NewContract() {
  const [fuelLevel, setFuelLevel] = useState(0);
  const [markingMode, setMarkingMode] = useState(false);
  const [damageMarkers, setDamageMarkers] = useState([]);

  const [destination, setDestination] = useState('');
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState('');

  const [departureDate, setDepartureDate] = useState(
    () => getEcuadorDateTime().date
  );

  const [departureTime, setDepartureTime] = useState(
    () => getEcuadorDateTime().time
  );

  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState('');

  const [isSaving, setIsSaving] = useState(false);

  const [saveFeedback, setSaveFeedback] = useState({
    type: '',
    message: '',
  });

  const [customerLoading, setCustomerLoading] = useState(false);
  const [customerMessage, setCustomerMessage] = useState('');

  const [vehicleLoading, setVehicleLoading] = useState(false);
  const [vehicleMessage, setVehicleMessage] = useState('');

  useEffect(() => {
    if (
      destination.trim().length < 2
      || selectedLocation?.name === destination.trim()
    ) {
      return undefined;
    }

    let active = true;

    const timeoutId = setTimeout(async () => {
      try {
        const results = await searchLocation(destination);

        if (active) {
          setLocations(results);
        }
      } catch (error) {
        if (active) {
          setLocations([]);
          setLocationError(error.message);
        }
      } finally {
        if (active) {
          setLocationLoading(false);
        }
      }
    }, 400);

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [destination, selectedLocation]);

  useEffect(() => {
    if (!selectedLocation || !departureDate) {
      return undefined;
    }

    let active = true;

    async function fetchWeather() {
      try {
        const forecast = await getWeatherForecast(
          selectedLocation.latitude,
          selectedLocation.longitude,
          departureDate
        );

        if (active) {
          setWeather(forecast);
        }
      } catch (error) {
        if (active) {
          setWeatherError(error.message);
        }
      } finally {
        if (active) {
          setWeatherLoading(false);
        }
      }
    }

    fetchWeather();

    return () => {
      active = false;
    };
  }, [selectedLocation, departureDate]);

  function handleDestinationChange(event) {
    const value = event.target.value;

    setDestination(value);
    setSelectedLocation(null);
    setLocations([]);
    setLocationLoading(value.trim().length >= 2);
    setLocationError('');
    setWeather(null);
    setWeatherLoading(false);
    setWeatherError('');
  }

  function handleLocationSelect(location) {
    setSelectedLocation(location);
    setDestination(location.name);
    setLocations([]);
    setLocationLoading(false);
    setLocationError('');
    setWeather(null);
    setWeatherLoading(Boolean(departureDate));
    setWeatherError('');
  }

  function handleDepartureDateChange(event) {
    const date = event.target.value;

    setDepartureDate(date);
    setWeather(null);
    setWeatherError('');
    setWeatherLoading(Boolean(selectedLocation && date));
  }

  function handleDepartureTimeChange(event) {
    setDepartureTime(event.target.value);
  }

  function handleDamageImageClick(event) {
    if (!markingMode) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    setDamageMarkers((previousMarkers) => [
      ...previousMarkers,
      { x, y },
    ]);
  }

  async function handleNationalIdBlur(event) {
    const nationalId = event.target.value.trim();
    const form = event.target.form;

    setCustomerMessage('');

    if (!/^\d{10}$/.test(nationalId)) {
      return;
    }

    setCustomerLoading(true);

    try {
      const response = await getCustomerByNationalId(nationalId);
      const customer = response.data.customer;

      const customerFields = {
        'customer-name': customer.fullName,
        'customer-id': customer.nationalId,
        'customer-address': customer.address,
        'customer-email': customer.email,
        'customer-phone': customer.phone,
        'work-reference': customer.workReference,
        'work-reference-phone': customer.workReferencePhone,
        'personal-reference': customer.personalReference,
        'personal-reference-phone': customer.personalReferencePhone,
      };

      Object.entries(customerFields).forEach(([id, value]) => {
        const field = form.querySelector(`#${id}`);

        if (field) {
          field.value = value ?? '';
        }
      });

      setCustomerMessage(
        'Cliente encontrado. Datos completados automáticamente.'
      );
    } catch (error) {
      if (error.message === 'Customer not found.') {
        setCustomerMessage(
          'Cliente no registrado. Complete sus datos para registrarlo.'
        );
      } else {
        setCustomerMessage(
          `Error al buscar cliente: ${error.message}`
        );
      }
    } finally {
      setCustomerLoading(false);
    }
  }

  async function handlePlateBlur(event) {
    const plate = event.target.value.trim().toUpperCase();
    const form = event.target.form;

    setVehicleMessage('');

    if (!plate) {
      return;
    }

    setVehicleLoading(true);

    try {
      const response = await getVehicleByPlate(plate);
      const vehicle = response.data.vehicle;

      if (!vehicle.isActive) {
        setVehicleMessage(
          'Este vehículo está inactivo y no puede alquilarse.'
        );
        return;
      }

      const vehicleFields = {
        'vehicle-brand': vehicle.brand,
        'vehicle-model': vehicle.model,
        'vehicle-year': vehicle.year,
        'vehicle-color': vehicle.color,
        'vehicle-plate': vehicle.plate,
        'vehicle-chassis': vehicle.chassis,
        'vehicle-engine': vehicle.engine,
      };

      Object.entries(vehicleFields).forEach(([id, value]) => {
        const field = form.querySelector(`#${id}`);

        if (field) {
          field.value = value ?? '';
        }
      });

      setVehicleMessage(
        'Vehículo encontrado. Datos completados automáticamente.'
      );
    } catch (error) {
      if (error.message === 'Vehicle not found.') {
        setVehicleMessage(
          'Vehículo no registrado. Debe registrarlo antes de crear el contrato.'
        );
      } else {
        setVehicleMessage(
          `Error al buscar vehículo: ${error.message}`
        );
      }
    } finally {
      setVehicleLoading(false);
    }
  }

  function getCustomerFormData(form) {
    return {
      nationalId: form.querySelector('#customer-id').value.trim(),
      fullName: form.querySelector('#customer-name').value.trim(),
      address: form.querySelector('#customer-address').value.trim(),
      email: form.querySelector('#customer-email').value.trim(),
      phone: form.querySelector('#customer-phone').value.trim(),
      workReference: form.querySelector('#work-reference').value.trim(),
      workReferencePhone: form.querySelector('#work-reference-phone').value.trim(),
      personalReference: form.querySelector('#personal-reference').value.trim(),
      personalReferencePhone: form.querySelector('#personal-reference-phone').value.trim(),
    };
  }

  async function handleSaveContract(event) {
    event.preventDefault();

    if (isSaving) return;

    const form = event.currentTarget;

    setSaveFeedback({ type: '', message: '' });

    if (!form.reportValidity()) return;

    const formValues = {};
    const fields = form.querySelectorAll('input, textarea, select');

    fields.forEach((field) => {
      if (!field.id || field.type === 'button' || field.type === 'submit') {
        return;
      }

      if (field.type === 'checkbox') return;

      formValues[field.id] = field.value.trim();
    });

    const departureDateTime = `${formValues['departure-date']}T${formValues['departure-time']}`;

    // Fecha y hora de llegada opcionales.
    const hasArrivalDate = Boolean(formValues['arrival-date']);
    const hasArrivalTime = Boolean(formValues['arrival-time']);

    // Si se ingresa uno, también debe ingresarse el otro.
    if (hasArrivalDate !== hasArrivalTime) {
      setSaveFeedback({
        type: 'error',
        message: 'Ingrese tanto la fecha como la hora de llegada, o deje ambas vacías.',
      });

      form.querySelector(
        hasArrivalDate ? '#arrival-time' : '#arrival-date'
      ).focus();

      return;
    }

    // Comprobar fechas solamente cuando ambas están completas.
    if (hasArrivalDate && hasArrivalTime) {
      const arrivalDateTime = `${formValues['arrival-date']}T${formValues['arrival-time']}`;

      if (arrivalDateTime < departureDateTime) {
        setSaveFeedback({
          type: 'error',
          message: 'La fecha y hora de llegada no pueden ser anteriores a la salida.',
        });

        form.querySelector('#arrival-date').focus();
        return;
      }
    }

    // Kilometrajes opcionales.
    const departureKms = formValues['departure-kms'] === ''
      ? null
      : Number(formValues['departure-kms']);

    const arrivalKms = formValues['arrival-kms'] === ''
      ? null
      : Number(formValues['arrival-kms']);

    const enteredKilometers = formValues['kilometers-traveled'];

    const kilometersTraveled = enteredKilometers === ''
      ? (
        departureKms !== null && arrivalKms !== null
          ? arrivalKms - departureKms
          : null
      )
      : Number(enteredKilometers);

    // Validar los kilometrajes que hayan sido ingresados.
    if (
      (departureKms !== null && departureKms < 0)
      || (arrivalKms !== null && arrivalKms < 0)
      || (kilometersTraveled !== null && kilometersTraveled < 0)
      || (
        departureKms !== null
        && arrivalKms !== null
        && arrivalKms < departureKms
      )
    ) {
      setSaveFeedback({
        type: 'error',
        message: 'Revise los kilometrajes ingresados. No pueden ser negativos ni los KMS de llegada menores que los de salida.',
      });

      form.querySelector('#departure-kms').focus();
      return;
    }

    if (!selectedLocation) {
      setSaveFeedback({
        type: 'error',
        message: 'Seleccione un destino de la lista de ubicaciones sugeridas.',
      });

      form.querySelector('#trip-destination').focus();
      return;
    }

    const customerData = getCustomerFormData(form);
    const plate = formValues['vehicle-plate'].toUpperCase();

    const equipment = Array.from(
      form.querySelectorAll('.equipment-item input[type="checkbox"]:checked')
    )
      .map((checkbox) => (
        checkbox.closest('label')?.querySelector('span')?.textContent?.trim()
      ))
      .filter(Boolean);

    const contractData = {
      nationalId: customerData.nationalId,
      plate,
      departureDate: formValues['departure-date'],
      departureTime: formValues['departure-time'],
      arrivalDate: formValues['arrival-date'] || null,
      arrivalTime: formValues['arrival-time'] || '',
      departureKms,
      arrivalKms,
      kilometersTraveled,
      equipment,
      fuelLevel,
      damageMarkers,
      vehicleObservations: formValues['vehicle-observations'] || '',
      deliveredBy: formValues['delivered-by'] || '',
      destination,
      selectedLocation: {
        name: selectedLocation.name,
        latitude: Number(selectedLocation.latitude),
        longitude: Number(selectedLocation.longitude),
        admin1: selectedLocation.admin1 || '',
        country: selectedLocation.country || '',
      },
      locationDescription: [
        selectedLocation.name,
        selectedLocation.admin1,
        selectedLocation.country,
      ].filter(Boolean).join(', '),
      travelRecommendation: weather
        ? createTravelRecommendation(weather)
        : '',
    };

    setIsSaving(true);

    try {
      // Verificar primero que el vehículo exista y esté activo.
      const vehicleResponse = await getVehicleByPlate(plate);
      const vehicle = vehicleResponse.data.vehicle;

      if (!vehicle.isActive) {
        throw new Error(
          'Este vehículo está inactivo y no puede alquilarse.'
        );
      }

      // Buscar al cliente por cédula y actualizarlo o registrarlo.
      let customerExists = false;

      try {
        await getCustomerByNationalId(customerData.nationalId);
        customerExists = true;
      } catch (error) {
        if (error.message !== 'Customer not found.') {
          throw error;
        }
      }

      if (customerExists) {
        // El cliente existe: actualizar sus datos.
        await updateCustomer(customerData.nationalId, customerData);
      } else {
        // El cliente no existe: registrarlo.
        try {
          await createCustomer(customerData);
        } catch (createError) {
          // Si otra operación registró la misma cédula,
          // actualizar ese registro en lugar de duplicarlo.
          if (createError.message.includes('already registered')) {
            await updateCustomer(customerData.nationalId, customerData);
          } else {
            throw createError;
          }
        }
      }

      // Crear el contrato en MongoDB mediante el backend.
      const response = await createContract(contractData);

      setSaveFeedback({
        type: 'success',
        message: response.message || 'Contrato guardado correctamente.',
      });

    } catch (error) {
      setSaveFeedback({
        type: 'error',
        message: `No se pudo guardar el contrato: ${error.message}`,
      });
    } finally {
      setIsSaving(false);
    }
  }

  const locationDescription = selectedLocation
    ? [
      selectedLocation.name,
      selectedLocation.admin1,
      selectedLocation.country,
    ].filter(Boolean).join(', ')
    : 'La ubicación encontrada aparecerá aquí.';

  return (
    <main className="new-contract">
      <header className="contract-header">
        <div className="contract-header__brand">
          <span className="contract-header__name">ADVANCE</span>
          <span className="contract-header__subtitle">RENT A CAR</span>
        </div>

        <div className="contract-header__info">
          <h1>CONTRATO DE ALQUILER</h1>
          <p>Formulario de recepción y entrega del vehículo</p>
        </div>
      </header>

      <form className="contract-form" onSubmit={handleSaveContract}>
        <ContractSave saveFeedback={saveFeedback} isSaving={isSaving} />

        <div className="contract-top-section">
          <div className="contract-left-column">
            <CustomerData
              onNationalIdBlur={handleNationalIdBlur}
              customerLoading={customerLoading}
              customerMessage={customerMessage}
            />

            <VehicleData
              onPlateBlur={handlePlateBlur}
              vehicleLoading={vehicleLoading}
              vehicleMessage={vehicleMessage}
            />
          </div>

          <div className="contract-right-column">
            <DateAndMileage
              departureDate={departureDate}
              onDepartureDateChange={handleDepartureDateChange}
              departureTime={departureTime}
              onDepartureTimeChange={handleDepartureTimeChange}
            />

            <DestinationSection
              destination={destination}
              onDestinationChange={handleDestinationChange}
              locationLoading={locationLoading}
              locations={locations}
              onLocationSelect={handleLocationSelect}
              locationError={locationError}
              locationDescription={locationDescription}
            />

            <TravelRecommendation
              weatherLoading={weatherLoading}
              weatherError={weatherError}
              selectedLocation={selectedLocation}
              departureDate={departureDate}
              weather={weather}
              createTravelRecommendation={createTravelRecommendation}
            />
          </div>
        </div>

        <EquipmentSection
          fuelLevel={fuelLevel}
          setFuelLevel={setFuelLevel}
        />

        <section className="vehicle-condition">
          <DamagePanel
            markingMode={markingMode}
            setMarkingMode={setMarkingMode}
            damageMarkers={damageMarkers}
            setDamageMarkers={setDamageMarkers}
            onDamageImageClick={handleDamageImageClick}
          />

          <ObservationsPanel />
        </section>
      </form>
    </main>
  );
}

export default NewContract;
