export interface OutwardRequest {
  id?: number;
  vendor_id: number;
  vendor_name?: string;
  created_by?: number;
  created_by_name?: string;
  material_name: string;
  material_code: string;
  quantity: number;
  unit?: string;
  purpose: string;
  vehicle_number: string;
  expected_return_date?: string;
  attachment_path?: string;
  status?: string;
  approval_stage?: string;
  remarks?: string;
  created_at?: string;
  updated_at?: string;
  gatepass?: any;
}
