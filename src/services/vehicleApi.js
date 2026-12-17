import { apiRequest } from './api';

export async function createVehicle(vehicleData) {
  return apiRequest('/vehicles', {
    method: 'POST',
    body: JSON.stringify(vehicleData),
  });
}

export async function getAllVehicles() {
  return apiRequest('/vehicles');
}

export async function getVehicleByPlate(plate) {
  return apiRequest(`/vehicles/${encodeURIComponent(plate.toUpperCase())}`);
}
