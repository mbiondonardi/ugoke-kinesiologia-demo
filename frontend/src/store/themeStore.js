import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Detecta si el sistema del usuario está en modo oscuro
 */
const getSystemTheme = () => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
};

/**
 * Store para manejar el tema (modo claro/oscuro)
 */
export const useThemeStore = create(
  persist(
    (set, get) => ({
      isDarkMode: false,
      isSystemTheme: true, // Por defecto, usar el tema del sistema
      
      toggleTheme: () => set((state) => {
        const newMode = !state.isDarkMode;
        
        // Aplicar o remover la clase dark-mode del body
        if (newMode) {
          document.body.classList.add('dark-mode');
          // También poner atributo data-theme para compatibilidad con estilos que lo usan
          document.documentElement.setAttribute('data-theme', 'dark');
        } else {
          document.body.classList.remove('dark-mode');
          document.documentElement.removeAttribute('data-theme');
        }
        
        return { isDarkMode: newMode, isSystemTheme: false };
      }),
      
      setDarkMode: (isDark) => set(() => {
        // Aplicar o remover la clase dark-mode del body
        if (isDark) {
          document.body.classList.add('dark-mode');
          document.documentElement.setAttribute('data-theme', 'dark');
        } else {
          document.body.classList.remove('dark-mode');
          document.documentElement.removeAttribute('data-theme');
        }
        
        return { isDarkMode: isDark, isSystemTheme: false };
      }),

      // Nueva función para inicializar con el tema del sistema
      initializeTheme: () => {
        const state = get();
        // Si no hay preferencia guardada o si está usando el tema del sistema
        if (state.isSystemTheme) {
          const systemPrefersDark = getSystemTheme();
          state.setDarkMode(systemPrefersDark);
          set({ isSystemTheme: true });
        }
      },
    }),
    {
      name: 'theme-storage', // nombre en localStorage
      onRehydrateStorage: () => (state) => {
        // Al cargar desde localStorage, verificar si debe usar el tema del sistema
        if (state) {
          if (state.isSystemTheme) {
            // Si está configurado para usar el tema del sistema, detectarlo
            const systemPrefersDark = getSystemTheme();
            if (systemPrefersDark) {
              document.body.classList.add('dark-mode');
              document.documentElement.setAttribute('data-theme', 'dark');
            } else {
              document.body.classList.remove('dark-mode');
              document.documentElement.removeAttribute('data-theme');
            }
            state.isDarkMode = systemPrefersDark;
          } else {
            // Si tiene preferencia manual, aplicarla
            if (state.isDarkMode) {
              document.body.classList.add('dark-mode');
              document.documentElement.setAttribute('data-theme', 'dark');
            } else {
              document.body.classList.remove('dark-mode');
              document.documentElement.removeAttribute('data-theme');
            }
          }
        } else {
          // Primera vez, usar el tema del sistema
          const systemPrefersDark = getSystemTheme();
          if (systemPrefersDark) {
            document.body.classList.add('dark-mode');
            document.documentElement.setAttribute('data-theme', 'dark');
          }
        }
      },
    }
  )
);

// Escuchar cambios en las preferencias del sistema
if (typeof window !== 'undefined' && window.matchMedia) {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', (e) => {
    const state = useThemeStore.getState();
    // Solo actualizar si está usando el tema del sistema
    if (state.isSystemTheme) {
      state.setDarkMode(e.matches);
      useThemeStore.setState({ isSystemTheme: true });
    }
  });
}