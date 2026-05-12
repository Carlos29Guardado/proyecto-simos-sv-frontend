import type { HistoryEntry, RiskLevel } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { History } from 'lucide-react';

interface HistoryTableProps {
  history: HistoryEntry[];
}

function getBadgeVariant(risk: string): 'default' | 'secondary' | 'destructive' {
  if (risk === 'Alto') return 'destructive';
  if (risk === 'Medio') return 'secondary';
  return 'default';
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('es-SV', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export default function HistoryTable({ history }: HistoryTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="size-5 text-primary" />
          Historial de Consultas
        </CardTitle>
        <CardDescription>
          {history.length > 0
            ? `Ultimas ${Math.min(history.length, 10)} consultas registradas en la base de datos.`
            : 'No hay consultas registradas aun.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Realiza una prediccion para ver el historial aqui.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Latitud</TableHead>
                <TableHead>Longitud</TableHead>
                <TableHead>Prof. (km)</TableHead>
                <TableHead>Magnitud</TableHead>
                <TableHead>Nivel</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.slice(0, 10).map((entry) => (
                <TableRow key={entry._id}>
                  <TableCell>{formatDate(entry.fecha_consulta)}</TableCell>
                  <TableCell>{entry.latitud}</TableCell>
                  <TableCell>{entry.longitud}</TableCell>
                  <TableCell>{entry.profundidad_km}</TableCell>
                  <TableCell className="font-bold text-primary">{entry.magnitud_estimada} Mw</TableCell>
                  <TableCell>
                    <Badge variant={getBadgeVariant(entry.nivel_riesgo as RiskLevel)}>
                      {entry.nivel_riesgo}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
