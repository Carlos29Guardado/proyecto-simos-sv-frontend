import type { PredictionData, RiskLevel } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Gauge, AlertTriangle, CheckCircle2, Info, MapPin, ArrowDown } from 'lucide-react';

interface ResultDashboardProps {
  result: PredictionData;
}

const RISK_CONFIG: Record<RiskLevel, { color: string; icon: React.ReactNode; label: string }> = {
  Bajo: {
    color: 'text-green-600 dark:text-green-400',
    icon: <CheckCircle2 className="size-8 text-green-600 dark:text-green-400" />,
    label: 'Riesgo Bajo',
  },
  Medio: {
    color: 'text-yellow-600 dark:text-yellow-400',
    icon: <AlertTriangle className="size-8 text-yellow-600 dark:text-yellow-400" />,
    label: 'Riesgo Medio',
  },
  Alto: {
    color: 'text-red-600 dark:text-red-400',
    icon: <AlertTriangle className="size-8 text-red-600 dark:text-red-400" />,
    label: 'Riesgo Alto',
  },
};

function getInterpretation(magnitud: number): string {
  if (magnitud < 3.0) return 'Microsismo: generalmente no sentido por personas.';
  if (magnitud < 4.0) return 'Sismo menor: sentido por pocas personas en reposo.';
  if (magnitud < 4.5) return 'Sismo ligero: perceptible en interiores, objetos pueden vibrar.';
  if (magnitud < 5.5) return 'Magnitud moderada: puede sentirse en estructuras altas, objetos se mueven.';
  if (magnitud < 6.5) return 'Sismo fuerte: danos leves en estructuras, muebles se desplazan.';
  if (magnitud < 7.5) return 'Sismo mayor: danos significativos en edificaciones debiles.';
  return 'Sismo devastador: destruccion generalizada en zonas cercanas al epicentro.';
}

function getBadgeVariant(risk: RiskLevel): 'default' | 'secondary' | 'destructive' {
  if (risk === 'Alto') return 'destructive';
  if (risk === 'Medio') return 'secondary';
  return 'default';
}

export default function ResultDashboard({ result }: ResultDashboardProps) {
  const risk = result.nivel_riesgo as RiskLevel;
  const config = RISK_CONFIG[risk];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gauge className="size-5 text-primary" />
          Resultado de la Prediccion
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-center text-white">
            <p className="text-xs font-medium uppercase tracking-wider opacity-90">Magnitud Estimada</p>
            <p className="mt-1 text-5xl font-extrabold leading-none">{result.magnitud_estimada}</p>
            <p className="mt-1 text-sm opacity-80">Mw</p>
          </div>
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border p-6">
            {config.icon}
            <span className={`text-xl font-bold ${config.color}`}>{config.label}</span>
            <Badge variant={getBadgeVariant(risk)}>{risk}</Badge>
          </div>
        </div>

        <Separator />

        <div className="rounded-lg border-l-4 border-primary bg-muted/50 p-4">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-medium">Interpretacion</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{getInterpretation(result.magnitud_estimada)}</p>
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <p className="mb-2 text-sm font-medium text-muted-foreground">Parametros Utilizados</p>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg bg-muted p-3 text-center">
              <MapPin className="mx-auto mb-1 size-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Latitud</p>
              <p className="text-sm font-bold">{result.parametros_usados.latitud}</p>
            </div>
            <div className="rounded-lg bg-muted p-3 text-center">
              <MapPin className="mx-auto mb-1 size-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Longitud</p>
              <p className="text-sm font-bold">{result.parametros_usados.longitud}</p>
            </div>
            <div className="rounded-lg bg-muted p-3 text-center">
              <ArrowDown className="mx-auto mb-1 size-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Profundidad</p>
              <p className="text-sm font-bold">{result.parametros_usados.profundidad_km} km</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
