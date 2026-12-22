export interface CreateAppointment {
  providerId: string;
  service: string;
  appointmentDate: string;
  startTime: string;
  customerName: string;
}

export interface ApiAppointment extends CreateAppointment {
  id: string;
  endTime: string;
  status: string;
}

export type ConfirmedAppointment = {
  date: string;
  time: string;
  appointmentId?: string;
};

export type AppointmentDraft = Pick<ConfirmedAppointment, "date" | "time"> & {
  mode: "book" | "existing";
  customerName: string;
  providerId: string;
};
