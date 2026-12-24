'use client';

import { useEffect, useState } from 'react';
import styles from './TradingWidget.module.css';

const config = {
  colorTheme: 'dark',
  dateRange: '12M',
  showChart: true,
  width: '100%',
  height: 600,
  largeChartUrl: '',
  isTransparent: true,
  showSymbolLogo: true,
  showFloatingTooltip: false,
  tabs: [
    {
      title: 'Índices Globales',
      symbols: [
        { s: 'FOREXCOM:SPXUSD', d: 'S&P 500' },
        { s: 'FOREXCOM:NSXUSD', d: 'US 100' },
        { s: 'FOREXCOM:DJI', d: 'Dow 30' },
      ],
      originalTitle: 'Índices',
    },
    {
      title: 'Mercado Chileno',
      symbols: [
        { s: 'FX_IDC:USDCLP', d: 'Dólar Observado (USD/CLP)' },
        { s: 'BVC:COPEC', d: 'Empresas Copec' },
        { s: 'BVC:CHILE', d: 'Banco de Chile' },
        { s: 'BVC:SQM_B', d: 'SQM' },
        { s: 'BVC:FALABELLA', d: 'Falabella' },
        { s: 'BVC:BSANTANDER', d: 'Banco Santander' },
      ],
      originalTitle: 'Mercado Local',
    },
    {
      title: 'Materias Primas',
      symbols: [
        { s: 'CME_MINI:ES1!', d: 'S&P 500' },
        { s: 'CME:6E1!', d: 'Euro' },
        { s: 'COMEX:GC1!', d: 'Oro' },
        { s: 'NYMEX:CL1!', d: 'Petróleo Crudo' },
        { s: 'NYMEX:NG1!', d: 'Gas Natural' },
        { s: 'CBOT:ZC1!', d: 'Maíz' },
      ],
      originalTitle: 'Materias Primas',
    },
  ],
};

// Recuadro directo y no el script de TradingView: un script de otro sitio podría leer
// las cookies de sesión que comparten los subdominios de mobilpymes.store.
const SRC = `https://www.tradingview-widget.com/embed-widget/market-overview/?locale=es#${encodeURIComponent(JSON.stringify(config))}`;

export function TradingWidget() {
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [version, setVersion] = useState(0);

  // Con el refresco activo, una clave nueva vuelve a cargar el recuadro cada 30 s
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => setVersion((v) => v + 1), 30000);
    return () => clearInterval(id);
  }, [autoRefresh]);

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>

      {/* Contenedor del IFrame de Mercado con Scroll Personalizado */}
      <div
        className={styles.scrollContainer}
        style={{ width: '100%', flexGrow: 1, opacity: 0.9, mixBlendMode: 'lighten' }}
      >
        <iframe
          key={version}
          src={SRC}
          title="Resumen de mercados de TradingView"
          style={{ display: 'block', width: '100%', height: config.height, border: 0 }}
        />
      </div>

      {/* Nuevo Footer con el Toggle Estilo iOS */}
      <div className={styles.widgetFooter}>
        <label htmlFor="autoRefreshToggle" className={styles.toggleLabel}>
          Refresco automático (30s)
        </label>
        <label className={styles.toggleSwitch}>
          <input
            id="autoRefreshToggle"
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
          />
          <span className={styles.slider}></span>
        </label>
      </div>

    </div>
  );
}
