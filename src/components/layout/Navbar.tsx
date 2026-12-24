'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Navbar.module.css';
import { ProFinanceLogo } from '../ui/ProFinanceLogo';
import { useScroll } from '@/hooks/useScroll';
import { cn } from '@/lib/utils';

const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/banca-personas', label: 'Banca Personas' },
    { href: '/#features', label: 'Características' },
];

export const Navbar: React.FC = () => {
    const scrolled = useScroll();
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const toggle = useRef<HTMLButtonElement>(null);
    const close = () => setOpen(false);

    // Menú del teléfono: se cierra con Escape o al tocar fuera (.backdrop)
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            setOpen(false);
            toggle.current?.focus();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    return (
        <nav className={cn(styles.navbar, scrolled && styles.scrolled)}>
            {open && <div className={styles.backdrop} onClick={close} />}
            <div className={styles.container}>
                <Link href="/" className={styles.logo}>
                    <ProFinanceLogo size={30} />
                    <span className={styles.logoText}>
                        Pro<span className={styles.logoHighlight}>Finance</span>
                    </span>
                </Link>

                <button
                    ref={toggle}
                    type="button"
                    className={styles.menuButton}
                    aria-expanded={open}
                    aria-controls="menu"
                    aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
                    onClick={() => setOpen(!open)}
                >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} />
                    </svg>
                </button>

                {/* Pill-shaped centered nav with all options (en el teléfono, menú desplegable) */}
                <div id="menu" className={cn(styles.pillNav, open && styles.pillNavOpen)}>
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            onClick={close}
                            className={cn(
                                styles.pillLink,
                                pathname === link.href && styles.pillLinkActive
                            )}
                        >
                            {link.label}
                        </Link>
                    ))}

                    <div className={styles.pillDivider}></div>

                    <Link
                        href="/login"
                        onClick={close}
                        className={cn(
                            styles.pillLink,
                            pathname === '/login' && styles.pillLinkActive
                        )}
                    >
                        Ingresar
                    </Link>
                    <Link
                        href="/registro"
                        onClick={close}
                        className={cn(styles.pillLink, styles.pillLinkCta)}
                    >
                        Súmate como Cliente
                    </Link>
                </div>
            </div>
        </nav>
    );
};
