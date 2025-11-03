export const getAppStyles = (editorTheme) => {
  const themes = {
    'vs': {
      bgPrimary: '#ffffff',
      bgSecondary: '#f8f9fa',
      bgTertiary: '#f1f3f4',
      textPrimary: '#202124',
      textSecondary: '#5f6368',
      borderColor: '#dadce0',
      primaryColor: '#1a73e8'
    },
    'vs-dark': {
      bgPrimary: '#1e1e1e',
      bgSecondary: '#252526',
      bgTertiary: '#2d2d30',
      textPrimary: '#cccccc',
      textSecondary: '#969696',
      borderColor: '#3e3e42',
      primaryColor: '#007acc'
    },
    'hc-light': {
      bgPrimary: '#ffffff',
      bgSecondary: '#f8f9fa',
      bgTertiary: '#f1f3f4',
      textPrimary: '#000000',
      textSecondary: '#5f6368',
      borderColor: '#000000',
      primaryColor: '#0f0f0f'
    },
    'hc-black': {
      bgPrimary: '#000000',
      bgSecondary: '#0c0c0c',
      bgTertiary: '#1a1a1a',
      textPrimary: '#ffffff',
      textSecondary: '#cccccc',
      borderColor: '#ffffff',
      primaryColor: '#ffffff'
    }
  };

  return themes[editorTheme] || themes['vs-dark'];
};