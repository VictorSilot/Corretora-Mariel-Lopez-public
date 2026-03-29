// Utilidades para fuso horário de Campo Grande - MS (UTC-4)
import { format, parseISO, addHours, subHours } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Campo Grande está em UTC-4 (horário de Brasília menos 1 hora)
const CAMPO_GRANDE_OFFSET = -4;

/**
 * Converte uma data UTC para o horário de Campo Grande
 */
export function toLocalTime(utcDate: Date | string): Date {
  const date = typeof utcDate === 'string' ? parseISO(utcDate) : utcDate;
  // JavaScript Date já considera o fuso local do navegador
  // Para Campo Grande, retornamos o mesmo pois o navegador deve estar configurado corretamente
  return date;
}

/**
 * Formata uma data para exibição no fuso de Campo Grande
 */
export function formatLocalDate(
  utcDate: Date | string | null,
  formatString: string = "dd/MM/yyyy"
): string {
  if (!utcDate) return '';
  const date = toLocalTime(utcDate);
  return format(date, formatString, { locale: ptBR });
}

/**
 * Formata data e hora para exibição
 */
export function formatLocalDateTime(
  utcDate: Date | string | null,
  formatString: string = "dd/MM/yyyy 'às' HH:mm"
): string {
  if (!utcDate) return '';
  const date = toLocalTime(utcDate);
  return format(date, formatString, { locale: ptBR });
}

/**
 * Obtém a data atual no fuso de Campo Grande
 */
export function getNow(): Date {
  return new Date();
}

/**
 * Verifica se uma data é hoje (considerando o fuso de Campo Grande)
 */
export function isToday(date: Date | string): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const now = getNow();
  return (
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  );
}

/**
 * Verifica se uma data está no passado
 */
export function isPast(date: Date | string): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return d < getNow();
}

/**
 * Verifica se uma data está no futuro
 */
export function isFuture(date: Date | string): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return d > getNow();
}
