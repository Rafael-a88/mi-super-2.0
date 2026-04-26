import { StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function FavoritosScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">❤️ Favoritos</ThemedText>
      <ThemedText style={styles.sub}>
        Aquí aparecerán tus productos guardados.
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  sub: { marginTop: 12, opacity: 0.6, textAlign: 'center' },
});
