import { apiRequest } from './api';

export async function createContract(contractData) {
  return apiRequest('/contracts', {
    method: 'POST',
    body: JSON.stringify(contractData),
  });
}

export async function getMyContracts() {
  return apiRequest('/contracts');
}

export async function updateContract(contractId, contractData) {
  return apiRequest(`/contracts/${contractId}`, {
    method: 'PUT',
    body: JSON.stringify(contractData),
  });
}
