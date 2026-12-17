import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Header from '../components/Header';
import ContractReadOnly from '../components/contract/ContractReadOnly';
import ContractEdit from '../components/contract/ContractEdit';
import { getMyContracts } from '../services/contractApi';
import './Archives.css';

const MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function getContractDate(contract) {
  const date = new Date(contract.createdAt);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value) {
  if (!value) return 'Fecha no disponible';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Fecha no disponible';

  return date.toLocaleDateString('es-EC', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

// Convierte los datos de MongoDB al formato que utilizan los componentes.
function mapContract(contract) {
  const customer = contract.customerSnapshot || {};
  const vehicle = contract.vehicleSnapshot || {};

  return {
    id: contract._id,
    createdBy: contract.createdBy,
    createdAt: contract.createdAt,

    'customer-name': customer.fullName || '',
    'customer-id': customer.nationalId || '',
    'customer-address': customer.address || '',
    'customer-email': customer.email || '',
    'customer-phone': customer.phone || '',
    'work-reference': customer.workReference || '',
    'work-reference-phone': customer.workReferencePhone || '',
    'personal-reference': customer.personalReference || '',
    'personal-reference-phone': customer.personalReferencePhone || '',

    'vehicle-brand': vehicle.brand || '',
    'vehicle-model': vehicle.model || '',
    'vehicle-year': vehicle.year ?? '',
    'vehicle-color': vehicle.color || '',
    'vehicle-plate': vehicle.plate || '',
    'vehicle-chassis': vehicle.chassis || '',
    'vehicle-engine': vehicle.engine || '',

    'departure-date': contract.departureDate
      ? String(contract.departureDate).slice(0, 10)
      : '',
    'departure-time': contract.departureTime || '',
    'arrival-date': contract.arrivalDate
      ? String(contract.arrivalDate).slice(0, 10)
      : '',
    'arrival-time': contract.arrivalTime || '',
    'departure-kms': contract.departureKms ?? '',
    'arrival-kms': contract.arrivalKms ?? '',

    'vehicle-observations': contract.vehicleObservations || '',
    'kilometers-traveled': contract.kilometersTraveled ?? '',
    'delivered-by': contract.deliveredBy || '',

    destination: contract.destination || '',
    selectedLocation: contract.selectedLocation || null,
    locationDescription: contract.locationDescription || '',
    travelRecommendation: contract.travelRecommendation || '',

    equipment: contract.equipment || [],
    fuelLevel: contract.fuelLevel ?? 0,
    damageMarkers: contract.damageMarkers || [],
  };
}

function getSearchableText(contract) {
  const date = getContractDate(contract);

  const dateText = date
    ? [
      date.toLocaleDateString('es-EC'),
      date.getFullYear(),
      MONTHS[date.getMonth()],
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
    ].join(' ')
    : '';

  return normalizeText([
    contract['customer-name'],
    contract['customer-id'],
    contract['vehicle-plate'],
    contract['vehicle-brand'],
    contract['vehicle-model'],
    contract['vehicle-year'],
    contract['departure-date'],
    contract['arrival-date'],
    contract.destination,
    contract.selectedLocation?.name,
    dateText,
  ].join(' '));
}

function Archives() {
  const currentUser = sessionStorage.getItem('advance-current-user');

  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [openedContractId, setOpenedContractId] = useState(null);
  const [editingContractId, setEditingContractId] = useState(null);

  useEffect(() => {
    if (!currentUser) return undefined;

    let cancelled = false;

    async function loadContracts() {
      try {
        setLoading(true);
        setError('');

        const response = await getMyContracts();
        const savedContracts = response.data?.contracts || [];

        if (!Array.isArray(savedContracts)) {
          throw new Error('La respuesta del servidor no tiene un formato válido.');
        }

        const normalizedContracts = savedContracts
          .map(mapContract)
          .sort((a, b) => (
            new Date(b.createdAt).getTime()
            - new Date(a.createdAt).getTime()
          ));

        if (!cancelled) {
          setContracts(normalizedContracts);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message || 'No se pudieron cargar los contratos.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadContracts();

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  const availableYears = new Set();

  contracts.forEach((contract) => {
    const date = getContractDate(contract);

    if (date) availableYears.add(date.getFullYear());
  });

  const years = [...availableYears].sort((a, b) => b - a);

  const availableMonths = new Set();

  if (selectedYear !== null) {
    contracts.forEach((contract) => {
      const date = getContractDate(contract);

      if (date && date.getFullYear() === selectedYear) {
        availableMonths.add(date.getMonth());
      }
    });
  }

  const months = [...availableMonths].sort((a, b) => b - a);

  let visibleContracts = contracts;

  if (searchTerm.trim()) {
    const query = normalizeText(searchTerm);

    visibleContracts = visibleContracts.filter((contract) => (
      getSearchableText(contract).includes(query)
    ));
  } else {
    if (selectedYear !== null) {
      visibleContracts = visibleContracts.filter((contract) => {
        const date = getContractDate(contract);

        return date && date.getFullYear() === selectedYear;
      });
    }

    if (selectedMonth !== null) {
      visibleContracts = visibleContracts.filter((contract) => {
        const date = getContractDate(contract);

        return date
          && date.getMonth() === selectedMonth
          && date.getFullYear() === selectedYear;
      });
    }
  }

  const isSearching = searchTerm.trim().length > 0;

  const handleContractSaved = (updatedContract) => {
    if (updatedContract) {
      const normalizedContract = mapContract(updatedContract);

      setContracts((previousContracts) => (
        previousContracts.map((contract) => (
          contract.id === normalizedContract.id
            ? normalizedContract
            : contract
        ))
      ));
    }

    setEditingContractId(null);
  };

  const goToYears = () => {
    setSelectedYear(null);
    setSelectedMonth(null);
    setOpenedContractId(null);
    setEditingContractId(null);
  };

  const goToMonths = () => {
    setSelectedMonth(null);
    setOpenedContractId(null);
    setEditingContractId(null);
  };

  const openYear = (year) => {
    setSelectedYear(year);
    setSelectedMonth(null);
    setSearchTerm('');
    setOpenedContractId(null);
    setEditingContractId(null);
  };

  const openMonth = (month) => {
    setSelectedMonth(month);
    setSearchTerm('');
    setOpenedContractId(null);
    setEditingContractId(null);
  };

  return (
    <div className="archives">
      <Header />

      <main className="archives__content">
        <div className="archives__heading">
          <div>
            <h1>Archivos</h1>
            <p>Consulta los contratos que has realizado.</p>
          </div>
        </div>

        <div className="archives__search">
          <span className="archives__search-icon" aria-hidden="true">
            ⌕
          </span>

          <input
            type="search"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setOpenedContractId(null);
              setEditingContractId(null);
            }}
            placeholder="Buscar por fecha, cliente o vehículo..."
            aria-label="Buscar contratos por fecha, cliente o vehículo"
          />

          {searchTerm && (
            <button
              type="button"
              className="archives__clear"
              onClick={() => setSearchTerm('')}
              aria-label="Limpiar búsqueda"
            >
              ×
            </button>
          )}
        </div>

        {loading ? (
          <EmptyState message="Cargando tus contratos..." />
        ) : error ? (
          <EmptyState message={error} />
        ) : (
          <>
            {!isSearching && (
              <nav className="archives__breadcrumbs" aria-label="Ubicación actual">
                <button type="button" onClick={goToYears}>
                  Archivos
                </button>

                {selectedYear !== null && (
                  <>
                    <span>/</span>
                    <button
                      type="button"
                      onClick={goToMonths}
                      disabled={selectedMonth === null}
                    >
                      {selectedYear}
                    </button>
                  </>
                )}

                {selectedMonth !== null && (
                  <>
                    <span>/</span>
                    <span>{MONTHS[selectedMonth]}</span>
                  </>
                )}
              </nav>
            )}

            {isSearching ? (
              <section className="archives__section">
                <h2>Resultados de búsqueda</h2>
                <p className="archives__result-count">
                  {visibleContracts.length}
                  {' '}
                  {visibleContracts.length === 1
                    ? 'contrato encontrado'
                    : 'contratos encontrados'}
                </p>

                <ContractList
                  contracts={visibleContracts}
                  openedContractId={openedContractId}
                  setOpenedContractId={setOpenedContractId}
                  editingContractId={editingContractId}
                  setEditingContractId={setEditingContractId}
                  onContractSaved={handleContractSaved}
                />
              </section>
            ) : selectedMonth !== null ? (
              <section className="archives__section">
                <h2>Contratos de {MONTHS[selectedMonth]}</h2>

                <ContractList
                  contracts={visibleContracts}
                  openedContractId={openedContractId}
                  setOpenedContractId={setOpenedContractId}
                  editingContractId={editingContractId}
                  setEditingContractId={setEditingContractId}
                  onContractSaved={handleContractSaved}
                />
              </section>
            ) : selectedYear !== null ? (
              <section className="archives__section">
                <h2>Meses de {selectedYear}</h2>

                {months.length > 0 ? (
                  <div className="archives__folders">
                    {months.map((month) => (
                      <button
                        type="button"
                        className="archives__folder"
                        key={month}
                        onClick={() => openMonth(month)}
                      >
                        <span className="archives__folder-icon" aria-hidden="true">
                          📁
                        </span>
                        <span>{MONTHS[month]}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <EmptyState message="No hay contratos registrados en este año." />
                )}
              </section>
            ) : (
              <section className="archives__section">
                <h2>Carpetas</h2>

                {years.length > 0 ? (
                  <div className="archives__folders">
                    {years.map((year) => (
                      <button
                        type="button"
                        className="archives__folder"
                        key={year}
                        onClick={() => openYear(year)}
                      >
                        <span className="archives__folder-icon" aria-hidden="true">
                          📁
                        </span>
                        <span>{year}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <EmptyState message="Todavía no tienes contratos guardados." />
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function ContractList({
  contracts,
  openedContractId,
  setOpenedContractId,
  editingContractId,
  setEditingContractId,
  onContractSaved,
}) {
  if (contracts.length === 0) {
    return <EmptyState message="No se encontraron contratos." />;
  }

  return (
    <div className="archives__contract-list">
      {contracts.map((contract) => {
        const isOpen = openedContractId === contract.id;
        const isEditing = editingContractId === contract.id;

        return (
          <article className="archives__contract" key={contract.id}>
            <button
              type="button"
              className="archives__contract-button"
              onClick={() => {
                setOpenedContractId(isOpen ? null : contract.id);
                setEditingContractId(null);
              }}
              aria-expanded={isOpen}
            >
              <span className="archives__document-icon" aria-hidden="true">
                📄
              </span>

              <span className="archives__contract-main">
                <strong>
                  {contract['customer-name'] || 'Cliente sin nombre'}
                </strong>
                <span>
                  {contract['vehicle-plate'] || 'Sin placa'}
                  {' · '}
                  {contract['vehicle-brand'] || ''}
                  {' '}
                  {contract['vehicle-model'] || ''}
                </span>
              </span>

              <span className="archives__contract-date">
                {formatDate(contract.createdAt)}
              </span>

              <span className="archives__contract-arrow" aria-hidden="true">
                {isOpen ? '−' : '+'}
              </span>
            </button>

            {isOpen && (
              <div className="archives__contract-details">
                {isEditing ? (
                  <ContractEdit
                    key={contract.id}
                    contract={contract}
                    onSaved={onContractSaved}
                    onCancel={() => setEditingContractId(null)}
                  />
                ) : (
                  <>
                    <ContractReadOnly contract={contract} />

                    <div className="archives__edit-actions">
                      <button
                        type="button"
                        className="contract-save__button"
                        onClick={() => setEditingContractId(contract.id)}
                      >
                        MODIFICAR CONTRATO
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="archives__empty">
      <span aria-hidden="true">📂</span>
      <p>{message}</p>
    </div>
  );
}

export default Archives;
