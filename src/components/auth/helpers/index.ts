export const formatDuration = (days: number | null | undefined): string => {
  if (days == null || days === 0) return '--';
  return `${days} dias`;
};

export const formatCurrency = (value: number | null | undefined): string => {
  if (value == null || value === 0) return '--';
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
};

export const formatDate = (dateStr: string | null | undefined): string => {
  if (!dateStr) return '--';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '--';
  }
};