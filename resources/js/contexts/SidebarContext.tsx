import { createContext, useContext, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'academia-sidebar-collapsed';

type SidebarContextValue = {
    collapsed: boolean;
    setCollapsed: (collapsed: boolean) => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

function readCollapsed(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    return window.localStorage.getItem(STORAGE_KEY) === '1';
}

export function SidebarProvider({ children }: { children: ReactNode }) {
    const [collapsed, setCollapsedState] = useState(readCollapsed);

    const setCollapsed = (next: boolean) => {
        setCollapsedState(next);
        window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    };

    return <SidebarContext.Provider value={{ collapsed, setCollapsed }}>{children}</SidebarContext.Provider>;
}

export function useSidebar(): SidebarContextValue {
    const value = useContext(SidebarContext);

    if (!value) {
        throw new Error('useSidebar precisa estar dentro de SidebarProvider');
    }

    return value;
}
