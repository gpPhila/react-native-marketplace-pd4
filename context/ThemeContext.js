import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);

const lightColors = {
    background: '#EAF6FA',
    card: '#FFFFFF',
    text: '#183642',
    secondaryText: '#526D78',
    primary: '#397F9B',
    border: '#C8DDE5',
};

const darkColors = {
    background: '#17232D',
    card: '#243541',
    text: '#F0F5F7',
    secondaryText: '#B0C1CA',
    primary: '#75B9D2',
    border: '#405563',
};

export function ThemeProvider({ children }) {
    const [isDark, setIsDark] = useState(false);

    const toggleTheme = () => {
        setIsDark(previous => !previous);
    };

    const colors = isDark ? darkColors : lightColors;

    return (
        <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error('useTheme must be used inside ThemeProvider');
    }

    return context;
}