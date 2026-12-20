import { createContext } from 'react';
import type { Dependencies } from './container';
export const DependenciesContext = createContext<Dependencies | null>(null);
