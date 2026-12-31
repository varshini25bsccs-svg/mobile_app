export const API_BASE_URL = '';

export async function healthCheck() {
  return { status: 'ok', app: 'LabLink' };
}
