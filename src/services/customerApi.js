import { apiRequest } from './api';

export async function getCustomerByNationalId(nationalId) {
  return apiRequest(`/customers/${encodeURIComponent(nationalId)}`);
}

export async function createCustomer(customerData) {
  return apiRequest('/customers', {
    method: 'POST',
    body: JSON.stringify(customerData),
  });
}
