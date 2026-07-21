export type TRole = "admin" | "dokter";

export interface TEmployee {
  username: string;
  password: string;
  position: TRole;
}

export interface TPatient {
  id: string;
  name: string;
  diseases: string[];
}

export interface TSession {
  username: string | null;
  role: TRole | null;
}

export type Callback<T> = (err: string | null, data?: T) => void;
