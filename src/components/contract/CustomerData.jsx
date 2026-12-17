export default function CustomerData({
  readOnly = false,
  values = {},
  editableValues = false,
  onNationalIdBlur,
  customerLoading = false,
  customerMessage = '',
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
    <section className="customer-data">
      <h2>DATOS PERSONALES</h2>

      <div className="customer-data__grid">
        <div className="customer-field customer-field--full">
          <label htmlFor="customer-name">Cliente</label>
          <input
            id="customer-name"
            type="text"
            placeholder="Ingrese nombres y apellidos"
            required={!readOnly}
            {...getInputProps('customer-name')}
          />
        </div>

        <div className="customer-field">
          <label htmlFor="customer-id">CI</label>
          <input
            id="customer-id"
            type="text"
            placeholder="Ingrese número de cédula"
            required={!readOnly}
            maxLength={10}
            onBlur={readOnly ? undefined : onNationalIdBlur}
            {...getInputProps('customer-id')}
          />

          {!readOnly && customerLoading && (
            <small>Buscando cliente...</small>
          )}

          {!readOnly && customerMessage && (
            <small role="status">
              {customerMessage}
            </small>
          )}
        </div>

        <div className="customer-field">
          <label htmlFor="customer-address">Dirección</label>
          <input
            id="customer-address"
            type="text"
            placeholder="Ingrese dirección del cliente"
            required={!readOnly}
            {...getInputProps('customer-address')}
          />
        </div>

        <div className="customer-field">
          <label htmlFor="customer-email">E-mail</label>
          <input
            id="customer-email"
            type="email"
            placeholder="Ingrese correo electrónico"
            required={!readOnly}
            {...getInputProps('customer-email')}
          />
        </div>

        <div className="customer-field">
          <label htmlFor="customer-phone">Teléfono</label>
          <input
            id="customer-phone"
            type="tel"
            placeholder="Ingrese número de teléfono"
            required={!readOnly}
            {...getInputProps('customer-phone')}
          />
        </div>

        <div className="customer-field">
          <label htmlFor="work-reference">Referencia laboral</label>
          <input
            id="work-reference"
            type="text"
            placeholder="Ingrese nombre de referencia laboral"
            required={!readOnly}
            {...getInputProps('work-reference')}
          />
        </div>

        <div className="customer-field">
          <label htmlFor="work-reference-phone">Teléfono</label>
          <input
            id="work-reference-phone"
            type="tel"
            placeholder="Ingrese teléfono de referencia"
            required={!readOnly}
            {...getInputProps('work-reference-phone')}
          />
        </div>

        <div className="customer-field">
          <label htmlFor="personal-reference">Referencia personal</label>
          <input
            id="personal-reference"
            type="text"
            placeholder="Ingrese nombre de referencia personal"
            required={!readOnly}
            {...getInputProps('personal-reference')}
          />
        </div>

        <div className="customer-field">
          <label htmlFor="personal-reference-phone">Teléfono</label>
          <input
            id="personal-reference-phone"
            type="tel"
            placeholder="Ingrese teléfono de referencia"
            required={!readOnly}
            {...getInputProps('personal-reference-phone')}
          />
        </div>
      </div>
    </section>
  );
}
