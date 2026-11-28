import { request } from '../../shared/api/http';

export const notice = () => request<{ message: string }>('/notice');
