export interface PredictionRequest {
  latitud: number;
  longitud: number;
  profundidad_km: number;
}

export interface PredictionData {
  magnitud_estimada: number;
  nivel_riesgo: 'Bajo' | 'Medio' | 'Alto';
  parametros_usados: {
    latitud: number;
    longitud: number;
    profundidad_km: number;
  };
}

export interface PredictionResponse {
  success: boolean;
  data: PredictionData;
  mensaje: string;
}

export interface HistoryEntry {
  _id: string;
  latitud: number;
  longitud: number;
  profundidad_km: number;
  magnitud_estimada: number;
  nivel_riesgo: string;
  fecha_consulta: string;
}

export interface HistoryResponse {
  success: boolean;
  count: number;
  data: HistoryEntry[];
}

export type RiskLevel = 'Bajo' | 'Medio' | 'Alto';
