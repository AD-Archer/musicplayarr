import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { initDatabase } from '../services/database';

interface DatabaseContextType {
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const setupDatabase = async () => {
      try {
        setIsLoading(true);
        setError(null);
        await initDatabase();
        setIsInitialized(true);
        console.log('Database context: Database initialized successfully');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown database error';
        setError(errorMessage);
        console.error('Database context: Failed to initialize database:', errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    setupDatabase();
  }, []);

  return (
    <DatabaseContext.Provider value={{
      isInitialized,
      isLoading,
      error,
    }}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  const context = useContext(DatabaseContext);
  if (context === undefined) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
}
