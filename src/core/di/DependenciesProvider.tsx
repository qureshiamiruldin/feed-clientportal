import { useState, type ReactNode } from 'react';
import { createContainer, type Dependencies } from './container';
import { DependenciesContext } from './DependenciesContext';

/** Builds the container once. Tests pass `value` with fake repositories. */
export function DependenciesProvider({ value, children }: { value?: Dependencies; children: ReactNode }) {
  const [deps] = useState(() => value ?? createContainer());
  return <DependenciesContext.Provider value={deps}>{children}</DependenciesContext.Provider>;
}
