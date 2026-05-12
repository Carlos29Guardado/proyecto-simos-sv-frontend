import { useState, type FormEvent } from "react";
import type { PredictionRequest, PredictionData } from "@/types";
import { predictSismo } from "@/services/api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, Activity, MapPin } from "lucide-react";

interface FormErrors {
  latitud?: string;
  longitud?: string;
  profundidad_km?: string;
}

interface SismoFormProps {
  onResult: (data: PredictionData) => void;
  externalCoords?: { latitud: number; longitud: number } | null;
  coordsKey?: number;
}

export default function SismoForm({
  onResult,
  externalCoords,
}: SismoFormProps) {
  const [form, setForm] = useState<PredictionRequest>(() => ({
    latitud: externalCoords?.latitud ?? 13.6989,
    longitud: externalCoords?.longitud ?? -89.1914,
    profundidad_km: 35,
  }));
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  function validate(values: PredictionRequest): FormErrors {
    const e: FormErrors = {};
    if (values.latitud < 13.1 || values.latitud > 14.5)
      e.latitud = "Latitud debe estar entre 13.1 y 14.5 (El Salvador)";
    if (values.longitud < -90.1 || values.longitud > -87.3)
      e.longitud = "Longitud debe estar entre -90.1 y -87.3 (El Salvador)";
    if (values.profundidad_km <= 0 || values.profundidad_km > 300)
      e.profundidad_km = "Profundidad debe estar entre 1 y 300 km";
    return e;
  }

  function handleChange(field: keyof PredictionRequest, value: string) {
    const num = parseFloat(value);
    setForm((prev) => ({ ...prev, [field]: isNaN(num) ? 0 : num }));
    setApiError(null);
  }

  async function handleSubmit(ev: FormEvent) {
    ev.preventDefault();
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    setApiError(null);
    try {
      const response = await predictSismo(form);
      onResult(response.data);
    } catch (err: unknown) {
      console.log({ err });

      const message =
        err instanceof Error
          ? err.message
          : "Error de conexion con el servidor";
      setApiError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="size-5 text-primary" />
          Consultar Riesgo Sismico
        </CardTitle>
        <CardDescription className="flex items-center gap-1.5">
          <MapPin className="size-3.5" />
          Ingresa coordenadas o haz clic en el mapa para seleccionarlas.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="latitud">Latitud</Label>
            <Input
              id="latitud"
              type="number"
              step="0.0001"
              value={form.latitud}
              onChange={(e) => handleChange("latitud", e.target.value)}
              placeholder="13.1 - 14.5"
            />
            {errors.latitud && (
              <p className="text-sm text-destructive">{errors.latitud}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="longitud">Longitud</Label>
            <Input
              id="longitud"
              type="number"
              step="0.0001"
              value={form.longitud}
              onChange={(e) => handleChange("longitud", e.target.value)}
              placeholder="-90.1 a -87.3"
            />
            {errors.longitud && (
              <p className="text-sm text-destructive">{errors.longitud}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="profundidad">Profundidad (km)</Label>
            <Input
              id="profundidad"
              type="number"
              step="0.1"
              value={form.profundidad_km}
              onChange={(e) => handleChange("profundidad_km", e.target.value)}
              placeholder="1 - 300"
            />
            {errors.profundidad_km && (
              <p className="text-sm text-destructive">
                {errors.profundidad_km}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Calculando...
              </>
            ) : (
              "Calcular Riesgo Sismico"
            )}
          </Button>

          {apiError && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive text-center">
              {apiError}
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
