import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'academia-sidebar-collapsed';
const MOBILE_QUERY = '(max-width: 767px)';

type SidebarContextValue = {
    collapsed: boolean;
    setCollapsed: (collapsed: boolean) => void;
    mobileOpen: boolean;
    setMobileOpen: (open: boolean) => void;
    isMobile: boolean;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

function readCollapsed(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    return window.localStorage.getItem(STORAGE_KEY) === '1';
}

function readIsMobile(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    return window.matchMedia(MOBILE_QUERY).matches;
}

export function SidebarProvider({ children }: { children: ReactNode }) {
    const [collapsed, setCollapsedState] = useState(readCollapsed);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(readIsMobile);

    useEffect(() => {
        const media = window.matchMedia(MOBILE_QUERY);

        const sync = () => {
            const mobile = media.matches;
            setIsMobile(mobile);

            if (!mobile) {
                setMobileOpen(false);
            }
        };

        sync();
        media.addEventListener('change', sync);

        return () => media.removeEventListener('change', sync);
    }, []);

    useEffect(() => {
        if (!mobileOpen) {
            return;
        }

        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previous;
        };
    }, [mobileOpen]);

    const setCollapsed = (next: boolean) => {
        setCollapsedState(next);
        window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    };

    return (
        <SidebarContext.Provider value={{ collapsed, setCollapsed, mobileOpen, setMobileOpen, isMobile }}>
            {children}
        </SidebarContext.Provider>
    );
}

export function useSidebar(): SidebarContextValue {
    const value = useContext(SidebarContext);

    if (!value) {
        throw new Error('useSidebar precisa estar dentro de SidebarProvider');
    }

    return value;
}
