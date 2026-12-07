'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react';

export interface PageHeaderConfig {
  title: string;
  subtitle?: string;
  backHref?: string;
  actions?: React.ReactNode;
}

const DEFAULT_HEADER: PageHeaderConfig = {
  title: 'Control Room'
};

const HeaderStateContext = createContext<PageHeaderConfig>(DEFAULT_HEADER);
const HeaderDispatchContext = createContext<
  (config: PageHeaderConfig) => void
>(() => {});

export function HeaderProvider({
  children
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [header, setHeaderState] = useState<PageHeaderConfig>(DEFAULT_HEADER);

  const setHeader = useCallback((config: PageHeaderConfig): void => {
    setHeaderState(config);
  }, []);

  return (
    <HeaderDispatchContext.Provider value={setHeader}>
      <HeaderStateContext.Provider value={header}>
        {children}
      </HeaderStateContext.Provider>
    </HeaderDispatchContext.Provider>
  );
}

export function usePageHeaderState(): PageHeaderConfig {
  return useContext(HeaderStateContext);
}

export function PageHeader({
  title,
  subtitle,
  backHref,
  actions
}: PageHeaderConfig): null {
  const setHeader = useContext(HeaderDispatchContext);

  useEffect(() => {
    setHeader({ title, subtitle, backHref, actions });
  }, [setHeader, title, subtitle, backHref, actions]);

  useEffect(() => {
    return () => {
      setHeader(DEFAULT_HEADER);
    };
  }, [setHeader]);

  return null;
}
