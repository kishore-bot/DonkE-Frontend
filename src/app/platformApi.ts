import { request } from '../shared/http';

export const notice = () => request<{ message: string }>('/notice');
