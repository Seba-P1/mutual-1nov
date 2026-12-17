import { Card, type CardProps } from '@/components/ui/Card';

export type GlassCardProps = CardProps & { glow?: boolean };

/**
 * Alias de compatibilidad hacia `Card` sólido (sin backdrop-filter ni animaciones de resorte).
 */
export function GlassCard(props: GlassCardProps) {
  const { glow, ...cardProps } = props;
  void glow;
  return <Card {...cardProps} />;
}
