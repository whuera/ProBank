import type { Metadata } from 'next';
import { FraudDemo } from './FraudDemo';

export const metadata: Metadata = {
  title: 'Detección de fraude en tiempo real | ProFinance',
  description: 'Prueba cómo ProFinance evalúa el riesgo de una transferencia antes de mover el dinero.',
};

export default function DemoPage() {
  return <FraudDemo />;
}
