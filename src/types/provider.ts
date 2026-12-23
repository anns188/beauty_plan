export interface ProviderAvailability {
  providerId: string;
  service: string;
  date: string;
  durationMinutes: number;
  availableSlots: string[];
}

export interface ApiService {
  name: string;
  price: number;
  currency: string;
  durationMinutes: number;
}

export interface ApiProvider {
  id: string;
  name: string;
  services: ApiService[];
  availableTimeSlots: {
    dayOfWeek: string;
    startTime: string;
  }[];
}

export interface Provider {
  id: string;
  providerId: string;
  name: string;
  service: string;
  serviceName: string;
  duration: number;
  price: number;
  availableSlots: string[];
}
