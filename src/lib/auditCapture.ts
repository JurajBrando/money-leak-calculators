import { createContext } from 'react';

export const AuditCapture = createContext<((text: string) => void) | null>(null);
