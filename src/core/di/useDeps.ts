import { useContext } from 'react';
import { DependenciesContext } from './DependenciesContext';

export function useDeps() {
  const deps = useContext(DependenciesContext);
  if (!deps) throw new Error('useDeps must be used inside <DependenciesProvider>');
  return deps;
}
