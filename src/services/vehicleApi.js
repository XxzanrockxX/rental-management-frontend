import { apiRequest } from './api';

export async function getVehicleByPlate(plate) {
  return apiRequest(`/vehicles/${encodeURIComponent(plate.toUpperCase())}`);
}
