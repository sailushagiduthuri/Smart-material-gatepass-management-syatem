export interface InwardRequest {
  id?: number;
  vendor_id: number;
  vendor_name?: string;
  created_by?: number;
  created_by_name?: string;
  reference_gatepass_number?: string;
  finished_item_details?: string;
  material_name: string;
  material_code?: string;
  quantity: number;
  unit?: string;
  vehicle_number: string;
  return_date?: string;
  attachment_path?: string;
  status?: string;
  approval_stage?: string;
  remarks?: string;
  created_at?: string;
  updated_at?: string;
  gatepass?: any;
}
