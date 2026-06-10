import type { Role } from "../enum/roles";

export type Availability = {
  id: string;
  weekDay: string;
  startTime: string;
  endTime: string;
};

export type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
};

export type Technical = ManagedUser & {
  availabilities: Availability[];
};

export type ListResponse<T> = {
  status: "success";
  data: T[];
  count: number;
};

export type ItemResponse<T> = {
  status: "success";
  data: T;
};

export type Service = {
  id: string;
  title: string;
  price: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TechnicalPayload = {
  name: string;
  email: string;
  password?: string;
  availabilities: Array<{
    weekDay: string;
    startTime: string;
    endTime: string;
  }>;
};

export type CustomerPayload = {
  name: string;
  email: string;
  password?: string;
};

export type ServicePayload = {
  title: string;
  price: number;
};

export type CalledStatus = "OPEN" | "IN_SERVICE" | "CLOSED";

export type Called = {
  id: string;
  title: string;
  description: string;
  serviceCategory: string;
  status: CalledStatus;
  basePrice: string | null;
  createdAt: string;
  updatedAt: string;
  service: Pick<Service, "id" | "title" | "price"> | null;
  technical: {
    id: string;
    name: string;
    email: string;
  } | null;
  user: {
    id: string;
    name: string;
    email: string;
  };
  additionalServices: Array<{
    id: string;
    title: string;
    description: string | null;
    price: string;
    createdAt: string;
  }>;
};

export type CalledPayload = {
  title: string;
  description: string;
  serviceId: string;
};
