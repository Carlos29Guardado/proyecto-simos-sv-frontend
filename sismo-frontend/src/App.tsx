import { useState, useEffect } from 'react';
import type { PredictionData, HistoryEntry } from '@/types';
import { getHistory } from '@/services/api';
import SismoForm from '@/components/SismoForm';
import ResultDashboard from '@/components/ResultDashboard';
import SismoMap from '@/components/SismoMap';
import HistoryTable from '@/components/HistoryTable';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Separator } from '@/components/ui/separator';
import { Activity, HelpCircle } from 'lucide-react';

export default function App() {
  const [result, setResult] = useState<PredictionData | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [latestPoint, setLatestPoint] = useState<{
    latitud: number;
    longitud: number;
    magnitud_estimada: number;
    nivel_riesgo: string;
  } | null>(null);
  const [selectedCoords, setSelectedCoords] = useState<{ latitud: number; longitud: number } | null>(null);
  const [coordsKey, setCoordsKey] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getHistory()
      .then((res) => {
        if (!cancelled) setHistory(res.data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  function handleResult(data: PredictionData) {
    setResult(data);
    setLatestPoint({
      latitud: data.parametros_usados.latitud,
      longitud: data.parametros_usados.longitud,
      magnitud_estimada: data.magnitud_estimada,
      nivel_riesgo: data.nivel_riesgo,
    });
    setRefreshKey((c) => c + 1);
  }

  function handleMapClick(lat: number, lng: number) {
    setSelectedCoords({ latitud: lat, longitud: lng });
    setCoordsKey((k) => k + 1);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Activity className="size-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">SismoRisk SV</h1>
              <p className="text-xs text-muted-foreground">
                Sistema Predictivo de Riesgo Sismico — El Salvador
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground sm:inline-block">
              Random Forest ML
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        <section className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          <SismoForm key={coordsKey} onResult={handleResult} externalCoords={selectedCoords} />
          {result ? (
            <ResultDashboard result={result} />
          ) : (
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border-2 border-dashed bg-card text-center">
              <HelpCircle className="mb-3 size-12 text-muted-foreground/40" />
              <h3 className="text-lg font-semibold text-muted-foreground">Sin resultados</h3>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                Ingresa coordenadas y calcula el riesgo sismico para ver los resultados aqui.
              </p>
            </div>
          )}
        </section>

        <Separator />

        <section>
          <SismoMap
            history={history}
            latestPoint={latestPoint}
            selectedCoords={selectedCoords}
            onMapClick={handleMapClick}
          />
        </section>

        <Separator />

        <section>
          <HistoryTable history={history} />
        </section>
      </main>

      <footer className="border-t bg-card">
        <div className="mx-auto max-w-7xl px-6 py-4 text-center">
          <p className="text-xs text-muted-foreground">
            Proyecto UNAB — Microservicios Docker + ML &copy; {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
