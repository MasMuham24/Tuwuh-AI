export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface Plant {
  id: number;
  name: string;
  scientific_name: string;
  slug: string;
  description: string;
}

export interface Disease {
  id: number;
  plant_id: number | null;
  name: string;
  slug: string;
  description: string;
}

export interface DiagnosisImage {
  id: number;
  diagnosis_id: number;
  storage_provider: string;
  storage_key: string;
  image_url: string | null;
  original_filename: string;
  mime_type: string;
  file_size: number;
  width: number;
  height: number;
  created_at: string;
}

export type DiagnosisStatus = "pending" | "completed" | "failed";

export interface Diagnosis {
  id: number;
  user_id: number;
  plant_id: number | null;
  disease_id: number | null;
  plant_name: string;
  disease_name: string | null;
  confidence: string | number | null;
  status: DiagnosisStatus;
  symptoms: string[];
  causes: string[];
  recommendations: string[];
  ai_provider: string;
  ai_model: string;
  prompt_version: string;
  created_at: string;
  updated_at: string;
  images: DiagnosisImage[];
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
