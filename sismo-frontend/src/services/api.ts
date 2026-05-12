import axios from "axios";
import type {
  PredictionRequest,
  PredictionResponse,
  HistoryResponse,
} from "../types";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1/sismos";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

export async function predictSismo(
  params: PredictionRequest,
): Promise<PredictionResponse> {
  const { data } = await api.post<PredictionResponse>("/predict", params);
  console.log({ data });

  return data;
}

export async function getHistory(): Promise<HistoryResponse> {
  const { data } = await api.get<HistoryResponse>("/history");
  return data;
}
