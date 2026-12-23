'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ProFinanceLogo } from '@/components/ui/ProFinanceLogo';
import { HIGH_RISK_THRESHOLD, riskScore } from '@/lib/risk';
import styles from './demo.module.css';

// Cliente y movimientos ficticios. El monto esperado sí lo calcula el modelo publicado (/api/predict).
const BALANCE = 5000;
const MOVEMENTS = [
  { to: 'Luz Paredes', detail: 'Arriendo compartido', hour: 15, amount: 140 },
  { to: 'Mercado Central', detail: 'Compras', hour: 18, amount: 62 },
  { to: 'Luz Paredes', detail: 'Cuentas del hogar', hour: 11, amount: 95 },
  { to: 'Clínica Dental Sur', detail: 'Control', hour: 10, amount: 180 },
];

const SCENARIOS = {
  usual: { label: 'Transferencia habitual', icon: 'fa-user-check', to: 'Luz Paredes', time: '15:20', amount: 120 },
  odd: { label: 'Transferencia sospechosa', icon: 'fa-user-secret', to: 'Cuenta 7741-09', time: '03:12', amount: 2400 },
};
type Scenario = keyof typeof SCENARIOS;

type Phase = 'idle' | 'loading' | 'error' | 'approved' | 'code' | 'confirmed' | 'blocked';

const average = MOVEMENTS.reduce((sum, m) => sum + m.amount, 0) / MOVEMENTS.length;
const hours = MOVEMENTS.map((m) => m.hour);

const usd = (n: number) =>
  new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

async function predictAmount(time: string): Promise<number> {
  const today = new Date().toISOString().slice(0, 10);
  const res = await fetch('/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      transaction_type: 'Debit',
      channel: 'Online',
      location: 'Los Angeles',
      customer_occupation: 'Engineer',
      customer_age: 34,
      transaction_duration: 60,
      login_attempts: 1,
      account_balance: BALANCE,
      transaction_date: `${today}T${time}:00`,
    }),
    signal: AbortSignal.timeout(25_000),
  });
  const data = await res.json();
  if (!res.ok || typeof data.predicted_amount !== 'number') throw new Error('El modelo no respondió');
  return data.predicted_amount;
}

const oneColumn = () => matchMedia('(max-width: 760px)').matches;

/** Compara la transferencia con los movimientos de la cuenta. */
function signals(to: string, time: string, amount: number) {
  const hour = Number(time.slice(0, 2));
  const times = amount / average;
  return [
    {
      alert: times > 2,
      text: times > 2
        ? `Monto ${Math.round(times)} veces mayor que su promedio (${usd(average)})`
        : `Monto parecido a su promedio (${usd(average)})`,
    },
    MOVEMENTS.some((m) => m.to === to)
      ? { alert: false, text: 'Destinatario conocido' }
      : { alert: true, text: 'Destinatario nuevo, sin transferencias previas' },
    hour < Math.min(...hours) || hour > Math.max(...hours)
      ? { alert: true, text: `Horario inusual: ${time}` }
      : { alert: false, text: `Horario habitual: ${time}` },
  ];
}

export function FraudDemo() {
  const [scenario, setScenario] = useState<Scenario>('usual');
  const [amount, setAmount] = useState(SCENARIOS.usual.amount);
  const [phase, setPhase] = useState<Phase>('idle');
  const [predicted, setPredicted] = useState(0);
  const [code, setCode] = useState('');
  const [typed, setTyped] = useState('');
  const [auto, setAuto] = useState(true);
  const main = useRef<HTMLElement>(null);
  const analysis = useRef<HTMLElement>(null);
  const { to, time } = SCENARIOS[scenario];

  // El modelo se apaga cuando nadie lo usa: esta consulta lo despierta antes del primer intento.
  useEffect(() => {
    predictAmount('12:00').catch(() => {});
  }, []);

  const choose = (next: Scenario) => {
    setScenario(next);
    setAmount(SCENARIOS[next].amount);
    setPhase('idle');
  };

  const transfer = async () => {
    setPhase('loading');
    // En una columna, el resultado queda debajo de los movimientos: se lleva a la vista.
    if (oneColumn()) analysis.current?.scrollIntoView();
    try {
      const expected = await predictAmount(time);
      setPredicted(expected);
      setTyped('');
      setCode(String(Math.floor(100000 + Math.random() * 900000)));
      setPhase(riskScore(amount, expected) >= HIGH_RISK_THRESHOLD ? 'code' : 'approved');
    } catch {
      setPhase('error');
    }
  };

  // La demostración se maneja sola: este es el próximo clic. Se detiene cuando la persona toca algo.
  const showForm = (next: Scenario) => {
    choose(next);
    if (oneColumn()) main.current?.scrollIntoView();
  };
  const next =
    phase === 'idle' ? { target: 'send', wait: 2500 }
    : phase === 'approved' && scenario === 'usual' ? { target: 'odd', wait: 5000 }
    : phase === 'code' ? { target: 'block', wait: 6000 }
    : null;
  const target = auto ? next?.target : undefined;
  const wait = next?.wait ?? 0;
  const click = useEffectEvent(() => {
    if (target === 'send') transfer();
    else if (target === 'odd') showForm('odd');
    else setPhase('blocked');
  });
  useEffect(() => {
    if (!target) return;
    const timer = setTimeout(click, wait);
    return () => clearTimeout(timer);
  }, [target, wait]);
  const playing = auto && (phase === 'loading' || Boolean(target));

  const scored = !['idle', 'loading', 'error'].includes(phase);
  const score = scored ? riskScore(amount, predicted) : 0;
  const high = score >= HIGH_RISK_THRESHOLD;
  const widest = Math.max(amount, predicted);

  return (
    <main
      ref={main}
      className={styles.main}
      style={{ '--wait': `${wait}ms` } as React.CSSProperties}
      onClickCapture={() => setAuto(false)}
      onChangeCapture={() => setAuto(false)}
    >
      <header className={styles.header}>
        <ProFinanceLogo size={34} />
        <div>
          <h1>Detección de fraude en tiempo real</h1>
          <p>Elige una transferencia y mira cómo ProFinance decide antes de mover el dinero.</p>
        </div>
        <button
          type="button"
          className={styles.play}
          onClick={() => {
            if (playing) return; // onClickCapture ya la detuvo
            showForm('usual');
            setAuto(true);
          }}
        >
          <i className={`fas ${playing ? 'fa-pause' : 'fa-play'}`} aria-hidden="true" />
          {playing ? 'Detener' : 'Ver demostración'}
        </button>
      </header>

      <div className={styles.grid}>
        <section className={`card-acrylic ${styles.card}`} aria-labelledby="transfer">
          <h2 id="transfer">Transferencia</h2>
          <div className={styles.scenarios} role="group" aria-label="Ejemplos">
            {(Object.keys(SCENARIOS) as Scenario[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={scenario === key}
                data-next={target === key}
                disabled={phase === 'loading'}
                className={styles.scenario}
                onClick={() => choose(key)}
              >
                <i className={`fas ${SCENARIOS[key].icon}`} aria-hidden="true" />
                {SCENARIOS[key].label}
              </button>
            ))}
          </div>

          <dl className={styles.facts}>
            <div><dt>Para</dt><dd>{to}</dd></div>
            <div><dt>Hora</dt><dd>{time}</dd></div>
            <div><dt>Saldo</dt><dd>{usd(BALANCE)}</dd></div>
          </dl>

          <label className={styles.amount} htmlFor="amount">
            <span>Monto</span>
            <output htmlFor="amount">{usd(amount)}</output>
          </label>
          <input
            id="amount"
            type="range"
            min={20}
            max={3000}
            step={20}
            value={amount}
            aria-valuetext={usd(amount)}
            disabled={phase === 'loading'}
            onChange={(e) => {
              setAmount(Number(e.target.value));
              setPhase('idle');
            }}
          />

          <Button type="button" className={styles.send} data-next={target === 'send'} disabled={phase === 'loading'} onClick={transfer}>
            {phase === 'loading' ? 'Analizando…' : 'Transferir'}
          </Button>

          <h3>Últimos movimientos de la cuenta</h3>
          <ul className={styles.movements}>
            {MOVEMENTS.map((m) => (
              <li key={m.detail}>
                <span>{m.to}<small>{m.detail} · {m.hour}:00</small></span>
                <b>−{usd(m.amount)}</b>
              </li>
            ))}
          </ul>
        </section>

        <section ref={analysis} className={`card-acrylic ${styles.card}`} aria-labelledby="analysis">
          <h2 id="analysis">Análisis de riesgo</h2>
          <div aria-live="polite" className={styles.analysis}>
            {phase === 'idle' && (
              <p className={styles.empty}>
                <i className="fas fa-shield-alt" aria-hidden="true" />
                Pulsa «Transferir» para analizar la operación.
              </p>
            )}
            {phase === 'loading' && (
              <p className={styles.empty}>
                <span className="spinner" aria-hidden="true" />
                Consultando el modelo. La primera vez puede tardar unos segundos.
              </p>
            )}
            {phase === 'error' && (
              <p className={styles.empty}>
                <i className="fas fa-plug" aria-hidden="true" />
                El modelo no respondió, así que la transferencia no se hizo. Inténtalo de nuevo.
              </p>
            )}

            {scored && (
              <>
                <div className={styles.score} data-high={high}>
                  <strong>{Math.round(score * 100)}<small>/100</small></strong>
                  <div>
                    <span>{high ? 'Riesgo alto' : 'Riesgo bajo'}</span>
                    <div className={styles.meter}>
                      <i style={{ width: `${Math.max(score * 100, 2)}%` }} />
                    </div>
                    <small>Desde {HIGH_RISK_THRESHOLD * 100} se pide un código</small>
                  </div>
                </div>

                <dl className={styles.bars}>
                  {[
                    ['Monto que espera el modelo', predicted],
                    ['Monto de esta transferencia', amount],
                  ].map(([label, value], i) => (
                    <div key={label} data-sent={i === 1} data-high={high}>
                      <dt>{label}</dt>
                      <dd>{usd(Number(value))}</dd>
                      <i style={{ width: `${(Number(value) / widest) * 100}%` }} />
                    </div>
                  ))}
                </dl>

                <ul className={styles.signals}>
                  {signals(to, time, amount).map((s) => (
                    <li key={s.text} data-alert={s.alert}>
                      <i className={`fas ${s.alert ? 'fa-exclamation-triangle' : 'fa-check'}`} aria-hidden="true" />
                      {s.text}
                    </li>
                  ))}
                </ul>

                {phase === 'approved' && (
                  <p className={styles.result} data-tone="ok">
                    <b>Transferencia aprobada.</b> El monto está dentro de lo esperado para esta cuenta.
                  </p>
                )}
                {phase === 'code' && (
                  <form
                    className={styles.result}
                    data-tone="wait"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (typed === code) setPhase('confirmed');
                    }}
                  >
                    <b>Transferencia en pausa.</b> Enviamos un código al teléfono del cliente. En esta demostración es{' '}
                    <b className={styles.code}>{code}</b>
                    <div className={styles.actions}>
                      <input
                        aria-label="Código de 6 dígitos"
                        placeholder="Código"
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={6}
                        value={typed}
                        onChange={(e) => setTyped(e.target.value.replace(/\D/g, ''))}
                      />
                      <Button type="submit" size="sm" disabled={typed !== code}>Confirmar</Button>
                      <Button type="button" size="sm" variant="outline" data-next={target === 'block'} onClick={() => setPhase('blocked')}>No fui yo</Button>
                    </div>
                  </form>
                )}
                {phase === 'confirmed' && (
                  <p className={styles.result} data-tone="ok">
                    <b>Transferencia confirmada.</b> El cliente demostró que era él y el dinero salió de la cuenta.
                  </p>
                )}
                {phase === 'blocked' && (
                  <p className={styles.result} data-tone="stop">
                    <b>Transferencia bloqueada.</b> Los {usd(amount)} siguen en la cuenta del cliente.
                  </p>
                )}
              </>
            )}
          </div>
        </section>
      </div>

      <p className={styles.note}>
        Cuenta y movimientos ficticios. El monto esperado lo calcula en vivo un modelo entrenado con transacciones
        simuladas; el puntaje mide cuánto lo supera la transferencia. Las señales comparan con los movimientos de la cuenta.
      </p>
    </main>
  );
}
