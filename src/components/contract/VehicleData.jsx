export default function VehicleData({
  readOnly = false,
  values = {},
  editableValues = false,
  onPlateBlur,
  vehicleLoading = false,
  vehicleMessage = '',
}) {
  const getInputProps = (field) => ({
    readOnly,
    defaultValue: editableValues
      ? values[field] ?? ''
      : undefined,
    value: readOnly
      ? values[field] ?? ''
      : undefined,
  });

  return (
    <section className="vehicle-data">
      <h2>DATOS DEL VEHÍCULO</h2>

      <div className="vehicle-data__grid">
        <div className="customer-field">
          <label htmlFor="vehicle-brand">Marca</label>
          <input
            id="vehicle-brand"
            type="text"
            placeholder="Ingrese marca del vehículo"
            required={!readOnly}
            {...getInputProps('vehicle-brand')}
          />
        </div>

        <div className="customer-field">
          <label htmlFor="vehicle-model">Modelo</label>
          <input
            id="vehicle-model"
            type="text"
            placeholder="Ingrese modelo del vehículo"
            required={!readOnly}
            {...getInputProps('vehicle-model')}
          />
        </div>

        <div className="customer-field">
          <label htmlFor="vehicle-year">Año</label>
          <input
            id="vehicle-year"
            type="number"
            placeholder="Ej. 2024"
            required={!readOnly}
            {...getInputProps('vehicle-year')}
          />
        </div>

        <div className="customer-field">
          <label htmlFor="vehicle-color">Color</label>
          <input
            id="vehicle-color"
            type="text"
            placeholder="Ingrese color del vehículo"
            required={!readOnly}
            {...getInputProps('vehicle-color')}
          />
        </div>

        <div className="customer-field">
          <label htmlFor="vehicle-plate">Placas</label>
          <input
            id="vehicle-plate"
            type="text"
            placeholder="Ingrese número de placa"
            required={!readOnly}
            maxLength={10}
            onBlur={readOnly ? undefined : onPlateBlur}
            {...getInputProps('vehicle-plate')}
          />

          {!readOnly && vehicleLoading && (
            <small>Buscando vehículo...</small>
          )}

          {!readOnly && vehicleMessage && (
            <small role="status">{vehicleMessage}</small>
          )}
        </div>

        <div className="customer-field">
          <label htmlFor="vehicle-chassis">Chasis</label>
          <input
            id="vehicle-chassis"
            type="text"
            placeholder="Ingrese número de chasis"
            required={!readOnly}
            {...getInputProps('vehicle-chassis')}
          />
        </div>

        <div className="customer-field">
          <label htmlFor="vehicle-engine">Motor</label>
          <input
            id="vehicle-engine"
            type="text"
            placeholder="Ingrese número de motor"
            required={!readOnly}
            {...getInputProps('vehicle-engine')}
          />
        </div>
      </div>
    </section>
  );
}
