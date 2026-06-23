export interface Vendor {
  id?: number;
  code: string;
  name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  gst_number?: string;
  status?: 'pending' | 'approved' | 'rejected' | 'inactive';
  created_at?: string;
  updated_at?: string;
}
