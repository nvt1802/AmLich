import React from 'react';
import { ImageBackground, ImageSourcePropType, StyleSheet } from 'react-native';
import { ThemeMode } from '../../constants/theme';
import { useAppTheme } from '../../store/useSettingsStore';

const BACKGROUND_IMAGES: Record<ThemeMode, ImageSourcePropType> = {
  light: require('../../../assets/backgrounds/bg-light.png'),
  tet: require('../../../assets/backgrounds/bg-tet.png'),
  dark: require('../../../assets/backgrounds/bg-dark.png'),
};

interface ThemedBackgroundProps {
  children: React.ReactNode;
}

export const ThemedBackground: React.FC<ThemedBackgroundProps> = ({
  children,
}) => {
  const theme = useAppTheme();
  const source = BACKGROUND_IMAGES[theme.mode] ?? BACKGROUND_IMAGES.light;

  return (
    <ImageBackground
      source={source}
      resizeMode="cover"
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      {children}
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
