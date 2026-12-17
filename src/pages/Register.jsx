import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../services/api';
import './Login.css';

function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);

    const fullName = formData.get('fullName').trim();
    const email = formData.get('email').trim().toLowerCase();
    const password = formData.get('password');

    try {
      const response = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, password }),
      });

      const { user, token } = response.data;

      sessionStorage.setItem('advance-token', token);
      sessionStorage.setItem('advance-current-user', user.email);
      sessionStorage.setItem('advance-user', JSON.stringify(user));

      navigate('/home');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="login">
      <section className="login__container">
        <div className="login__brand">
          <h1 className="login__name">ADVANCE</h1>
          <p className="login__subtitle">RENT A CAR</p>
        </div>

        <form className="login__form" onSubmit={handleSubmit}>
          <h2 className="login__title">Crear cuenta</h2>

          <label className="login__label" htmlFor="fullName">
            Nombre completo
          </label>
          <input
            className="login__input"
            id="fullName"
            type="text"
            name="fullName"
            placeholder="Ingresa tu nombre completo"
            autoComplete="name"
            minLength={3}
            maxLength={100}
            required
          />

          <label className="login__label" htmlFor="email">
            Correo electrónico
          </label>
          <input
            className="login__input"
            id="email"
            type="email"
            name="email"
            placeholder="Ingresa tu correo"
            autoComplete="email"
            required
          />

          <label className="login__label" htmlFor="password">
            Contraseña
          </label>
          <input
            className="login__input"
            id="password"
            type="password"
            name="password"
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
          />

          {error && (
            <p role="alert" className="login__error">
              {error}
            </p>
          )}

          <button
            className="login__button"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>

          <p className="login__footer">
            ¿Ya tienes una cuenta? <Link to="/">Inicia sesión</Link>
          </p>
        </form>
      </section>
    </main>
  );
}

export default Register;
