
"use client"

import { createContext, useContext, useState, ReactNode } from 'react'
import fr from '@/locales/fr.json';

type Language = "fr";

const translations = { fr };

type TranslateFunction = (key: string, options?: { [key: string]: string | number }) => string;

type LanguageProviderProps = {
  children: ReactNode
}

type LanguageProviderState = {
  language: Language
  t: TranslateFunction
}

const initialState: LanguageProviderState = {
  language: 'fr',
  t: () => '',
}

const LanguageProviderContext = createContext<LanguageProviderState>(initialState)

export function LanguageProvider({
  children,
  ...props
}: LanguageProviderProps) {
  
  const t: TranslateFunction = (key, options) => {
    let translation = key.split('.').reduce((obj, k) => obj && obj[k], fr as any);

    if (typeof translation !== 'string') {
      return key; // Return key if translation not found
    }

    if (options) {
      translation = translation.replace(/\{\{(\w+)\}\}/g, (_, k) => {
        return options[k] !== undefined ? String(options[k]) : `{{${k}}}`;
      });
    }

    return translation;
  };

  const value = {
    language: 'fr' as Language,
    t
  }

  return (
    <LanguageProviderContext.Provider {...props} value={value}>
      {children}
    </LanguageProviderContext.Provider>
  )
}

export const useLanguage = () => {
  const context = useContext(LanguageProviderContext)

  if (context === undefined)
    throw new Error('useLanguage must be used within a LanguageProvider')

  return context
}
