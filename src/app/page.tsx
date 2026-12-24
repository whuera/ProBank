import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import button from '@/components/ui/Button.module.css';
import { TradingWidget } from '@/components/ui/TradingWidget';
import styles from './page.module.css';

export default function Home() {
  return (
    <main className={styles.main}>
      <Navbar />

      <section className={styles.hero}>
        <div className={`${styles.heroGlassPanel} animate-fade-in`}>
          <div className={styles.heroContent}>
            <h1 className={styles.title}>
              El Futuro de la <span className={styles.gradientText}>Banca</span> ya está aquí
            </h1>
            <p className={styles.description}>
              Experimenta una forma fluida, segura y elegante de gestionar tus finanzas.
              Conoce cómo se vería tu banco digital, con detección de fraude en tiempo real.
            </p>
            <div className={styles.cta}>
              <Link href="/registro" className={`${button.button} ${button.primary} ${button.lg}`}>Abrir Cuenta</Link>
              <Link href="/#features" className={`${button.button} ${button.secondary} ${button.lg}`}>Saber Más</Link>
            </div>
          </div>
        </div>
        <div className={`${styles.heroWidgetPanel} animate-fade-in`}>
          {/* Widget dinámico de Mercados (TradingView) con estética Premium */}
          <TradingWidget />
        </div>
      </section>

      <section id="features" className={styles.features}>
        <h2 className={styles.sectionTitle}>¿Por qué elegir ProFinance?</h2>
        <div className={styles.grid}>
          <div className={`${styles.featureCard} glass`}>
            <div className={styles.icon}>🔒</div>
            <h3>Seguro por Diseño</h3>
            <p>Tus datos y transacciones, protegidos en cada paso.</p>
          </div>
          <div className={`${styles.featureCard} glass`}>
            <div className={styles.icon}>⚡</div>
            <h3>Transferencias Instantáneas</h3>
            <p>Envía y recibe dinero globalmente en segundos sin comisiones ocultas.</p>
          </div>
          <div className={`${styles.featureCard} glass`}>
            <div className={styles.icon}>
              {/* Dibujo y no emoji: 📊 tiene fondo y el degradado lo volvía un cuadrado liso */}
              <svg width="1em" height="1em" viewBox="0 0 24 24" fill="url(#grafico)" style={{ verticalAlign: '-0.15em' }} aria-hidden="true">
                <linearGradient id="grafico" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#3b82f6" />
                  <stop offset="1" stopColor="#8b5cf6" />
                </linearGradient>
                <path d="M3 12h4.5v9H3zM9.75 3h4.5v18h-4.5zM16.5 8H21v13h-4.5z" />
              </svg>
            </div>
            <h3>Analítica Inteligente</h3>
            <p>Obtén información profunda sobre tus hábitos de gasto con informes impulsados por IA.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
