import { useEffect, useRef, useState } from 'react';

import { searchLocation } from '../../services/weatherApi';
import { updateContract } from '../../services/contractApi';

import CustomerData from './CustomerData';
import VehicleData from './VehicleData';
import DateAndMileage from './DateAndMileage';
import DestinationSection from './DestinationSection';
import TravelRecommendation from './TravelRecommendation';
import EquipmentSection from './EquipmentSection';
import DamagePanel from './DamagePanel';
import ObservationsPanel from './ObservationsPanel';
import ContractSave from './ContractSave';

import '../../pages/NewContract.css';

export default function ContractEdit({ contract, onSaved, onCancel }) {
  const formRef = useRef(null);
  const initialDestination = useRef(contract?.destination || '');

  const [destination, setDestination] = useState(
    contract?.destination || '',
  );

  const [selectedLocation, setSelectedLocation] = useState(
    contract?.selectedLocation || null,
  );

  const [locations, setLocations] = useState([]);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState('');

  const [isSaving, setIsSaving] = useState(false);

  const [saveFeedback, setSaveFeedback] = useState({
    type: '',
    message: '',
  });

  // Buscar sugerencias cuando se modifica el destino.
  useEffect(() => {
    if (destination === initialDestination.current) {
      return undefined;
    }

    const query = destination.trim();

    if (query.length < 2) {
      return undefined;
    }

    let cancelled = false;

    const timeout = setTimeout(async () => {
      try {
        setLocationLoading(true);
        setLocationError('');

        const results = await searchLocation(query);

        if (!cancelled) {
          setLocations(results);
        }
      } catch (error) {
        if (!cancelled) {
          setLocations([]);
          setLocationError(error.message);
        }
      } finally {
        if (!cancelled) {
          setLocationLoading(false);
        }
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [destination]);

  const handleDestinationChange = (event) => {
    setDestination(event.target.value);
    setSelectedLocation(null);
    setLocations([]);
    setLocationError('');
    setLocationLoading(false);
  };

  const handleLocationSelect = (location) => {
    setDestination(location.name);
    setSelectedLocation(location);
    setLocations([]);
    setLocationError('');
  };

  const getValue = (fieldId) => {
    const field = formRef.current?.querySelector(`#${fieldId}`);

    return field?.value ?? '';
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!selectedLocation) {
      setSaveFeedback({
        type: 'error',
        message: 'Selecciona una ubicación válida para el destino.',
      });
      return;
    }

    const nationalId = getValue('customer-id').trim();
    const plate = getValue('vehicle-plate').trim();

    const departureDate = getValue('departure-date');
    const departureTime = getValue('departure-time');

    const arrivalDate = getValue('arrival-date');
    const arrivalTime = getValue('arrival-time');

    const departureKms = getValue('departure-kms');
    const arrivalKms = getValue('arrival-kms');
    const kilometersTraveled = getValue('kilometers-traveled');

    if (Boolean(arrivalDate) !== Boolean(arrivalTime)) {
      setSaveFeedback({
        type: 'error',
        message: 'Completa la fecha y hora de llegada juntas.',
      });
      return;
    }

    if (arrivalDate && arrivalTime) {
      const departure = `${departureDate}T${departureTime}`;
      const arrival = `${arrivalDate}T${arrivalTime}`;

      if (arrival < departure) {
        setSaveFeedback({
          type: 'error',
          message: 'La llegada no puede ser anterior a la salida.',
        });
        return;
      }
    }

    if (
      departureKms !== ''
      && arrivalKms !== ''
      && Number(arrivalKms) < Number(departureKms)
    ) {
      setSaveFeedback({
        type: 'error',
        message: 'El kilometraje de llegada no puede ser inferior al de salida.',
      });
      return;
    }

    const locationDescription = [
      selectedLocation.name,
      selectedLocation.admin1,
      selectedLocation.country,
    ].filter(Boolean).join(', ');

    const contractData = {
      // Datos del cliente.
      nationalId,
      fullName: getValue('customer-name').trim(),
      address: getValue('customer-address').trim(),
      email: getValue('customer-email').trim(),
      phone: getValue('customer-phone').trim(),
      workReference: getValue('work-reference').trim(),
      workReferencePhone: getValue('work-reference-phone').trim(),
      personalReference: getValue('personal-reference').trim(),
      personalReferencePhone: getValue('personal-reference-phone').trim(),

      // Datos del vehículo.
      plate,
      brand: getValue('vehicle-brand').trim(),
      model: getValue('vehicle-model').trim(),
      year: Number(getValue('vehicle-year')),
      color: getValue('vehicle-color').trim(),
      chassis: getValue('vehicle-chassis').trim(),
      engine: getValue('vehicle-engine').trim(),

      // Fechas y horas.
      departureDate,
      departureTime,
      arrivalDate: arrivalDate || null,
      arrivalTime: arrivalTime || '',

      // Kilometrajes.
      departureKms: departureKms === '' ? null : Number(departureKms),
      arrivalKms: arrivalKms === '' ? null : Number(arrivalKms),
      kilometersTraveled: kilometersTraveled === ''
        ? null
        : Number(kilometersTraveled),

      // Datos que se conservan sin permitir su edición.
      equipment: contract.equipment || [],
      fuelLevel: contract.fuelLevel ?? 0,
      damageMarkers: contract.damageMarkers || [],

      // Observaciones.
      vehicleObservations: getValue('vehicle-observations').trim(),
      deliveredBy: getValue('delivered-by').trim(),

      // Destino.
      destination,
      selectedLocation,
      locationDescription,

      // Recomendación original del clima.
      travelRecommendation: contract.travelRecommendation || '',
    };

    try {
      setIsSaving(true);
      setSaveFeedback({ type: '', message: '' });

      const response = await updateContract(contract.id, contractData);

      setSaveFeedback({
        type: 'success',
        message: 'Contrato actualizado correctamente.',
      });

      if (onSaved) {
        await onSaved(response.data?.contract);
      }
    } catch (error) {
      setSaveFeedback({
        type: 'error',
        message: error.message || 'No se pudo actualizar el contrato.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!contract) {
    return null;
  }

  const locationDescription = selectedLocation
    ? [
      selectedLocation.name,
      selectedLocation.admin1,
      selectedLocation.country,
    ].filter(Boolean).join(', ')
    : contract.locationDescription || 'Sin ubicación seleccionada';

  return (
    <main className="new-contract">
      <header className="contract-header">
        <div className="contract-header__brand">
          <span className="contract-header__name">ADVANCE</span>
          <span className="contract-header__subtitle">RENT A CAR</span>
        </div>

        <div className="contract-header__info">
          <h1>MODIFICAR CONTRATO</h1>
          <p>Edición de un contrato existente</p>
        </div>
      </header>

      <form
        ref={formRef}
        className="contract-form"
        onSubmit={handleSave}
      >
        <div className="contract-top-section">
          <div className="contract-left-column">
            <CustomerData
              values={contract}
              editableValues
            />

            <VehicleData
              values={contract}
              editableValues
            />
          </div>

          <div className="contract-right-column">
            <DateAndMileage
              values={contract}
              editableValues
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
              readOnly
              savedRecommendation={contract.travelRecommendation || ''}
            />
          </div>
        </div>

        <EquipmentSection
          readOnly
          fuelLevel={contract.fuelLevel ?? 0}
          equipment={contract.equipment || []}
        />

        <section className="vehicle-condition">
          <DamagePanel
            readOnly
            damageMarkers={contract.damageMarkers || []}
          />

          <ObservationsPanel
            values={contract}
            editableValues
          />
        </section>

        <div className="contract-save">
          <button
            type="button"
            className="contract-save__button"
            onClick={onCancel}
            disabled={isSaving}
          >
            CANCELAR
          </button>

          <ContractSave
            saveFeedback={saveFeedback}
            isSaving={isSaving}
            buttonLabel="GUARDAR MODIFICACIONES"
            savingLabel="GUARDANDO CAMBIOS..."
          />
        </div>
      </form>
    </main>
  );
}
