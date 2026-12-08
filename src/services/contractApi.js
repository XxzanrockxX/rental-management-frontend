import { apiRequest } from './api';

export async function createContract(contractData) {
  return apiRequest('/contracts', {
    method: 'POST',
    body: JSON.stringify(contractData),
  });
}
