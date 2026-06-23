export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  full_name?: string;
  role: string;
  role_name?: string;
  role_id?: number;
  vendorId?: number;
  vendor_id?: number;
  vendor_name?: string;
  is_active?: number;
  status?: string;
  phone?: string;
  department?: string | null;
  two_factor_enabled?: number;
}

