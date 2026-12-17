export default function DateAndMileage({
  readOnly = false,
  values = {},
  editableValues = false,
  departureDate,
  onDepartureDateChange,
  departureTime,
  onDepartureTimeChange,
}) {
  const getInputProps = (field) => {
    if (readOnly) {
      return {
        readOnly: true,
        value: values[field] ?? '',
      };
    }

    if (editableValues) {
      return {
        defaultValue: values[field] ?? '',
      };
    }

    return {};
  };

  return (
    <section className="contract-dates">
      <div className="contract-date-group">
        <div className="contract-field">
          <div className="contract-field__content">
            <label htmlFor="departure-date">Fecha de salida</label>
            <input
              id="departure-date"
              type="date"
              required={!readOnly}
              {...(
                editableValues
                  ? getInputProps('departure-date')
                  : {
                    readOnly,
                    value: readOnly
                      ? values['departure-date'] ?? ''
                      : departureDate,
                    onChange: readOnly
                      ? undefined
                      : onDepartureDateChange,
                  }
              )}
            />
          </div>
        </div>

        <div className="contract-field">
          <div className="contract-field__content">
            <label htmlFor="departure-time">Hora</label>
            <input
              id="departure-time"
              type="time"
              required={!readOnly}
              {...(
                editableValues
                  ? getInputProps('departure-time')
                  : {
                    readOnly,
                    value: readOnly
                      ? values['departure-time'] ?? ''
                      : departureTime,
                    onChange: readOnly
                      ? undefined
                      : onDepartureTimeChange,
                  }
              )}
            />
          </div>
        </div>
      </div>

      <div className="contract-date-group">
        <div className="contract-field">
          <div className="contract-field__content">
            <label htmlFor="arrival-date">Fecha de llegada</label>
            <input
              id="arrival-date"
              type="date"
              required={!readOnly}
              {...getInputProps('arrival-date')}
            />
          </div>
        </div>

        <div className="contract-field">
          <div className="contract-field__content">
            <label htmlFor="arrival-time">Hora</label>
            <input
              id="arrival-time"
              type="time"
              required={!readOnly}
              {...getInputProps('arrival-time')}
            />
          </div>
        </div>
      </div>

      <div className="contract-field">
        <div className="contract-field__content">
          <label htmlFor="departure-kms">KMS salida</label>
          <input
            id="departure-kms"
            type="number"
            min="0"
            required={!readOnly}
            placeholder="Kilometraje"
            {...getInputProps('departure-kms')}
          />
        </div>
      </div>

      <div className="contract-field">
        <div className="contract-field__content">
          <label htmlFor="arrival-kms">KMS llegada</label>
          <input
            id="arrival-kms"
            type="number"
            min="0"
            placeholder="Kilometraje"
            {...getInputProps('arrival-kms')}
          />
        </div>
      </div>
    </section>
  );
}
