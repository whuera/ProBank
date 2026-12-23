/** Desde este puntaje, la transferencia exige un código de seguridad. */
export const HIGH_RISK_THRESHOLD = 0.5;

/** Riesgo de 0 a 1: cuánto supera el monto enviado al que el modelo esperaba. */
export function riskScore(amount: number, predictedAmount: number): number {
  return Math.round(Math.max(0, 1 - Math.max(predictedAmount, 1) / amount) * 100) / 100;
}
