import { useState } from 'react';
import {
  ScrollView, StyleSheet, TextInput,
  TouchableOpacity, ActivityIndicator
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PriceComparison } from '@/components/price-comparison';
import { useProductSearch } from '@/hooks/useProductSearch';

export default function HomeScreen() {
  const [query, setQuery] = useState('');
  const { result, searched, loading, handleSearch } = useProductSearch();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="title" style={styles.title}>
        🛒 Comparador de Precios
      </ThemedText>
      <ThemedText style={styles.subtitle}>
        Compara precios entre tus supermercados favoritos
      </ThemedText>

      <ThemedView style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Buscar producto... (ej: leche)"
          placeholderTextColor="#999"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => handleSearch(query)}
          returnKeyType="search"
        />
        <TouchableOpacity
          style={styles.button}
          onPress={() => handleSearch(query)}>
          <ThemedText style={styles.buttonText}>Buscar</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      {loading ? (
        <ActivityIndicator size="large" color="#0a7ea4" style={{ marginTop: 30 }} />
      ) : result ? (
        <PriceComparison producto={searched} precios={result} />
      ) : searched ? (
        <ThemedText style={styles.noResult}>
          No encontramos &ldquo;{searched}&rdquo; 😕
        </ThemedText>
      ) : (
        <ThemedText style={styles.hint}>
          💡 Busca cualquier producto añadido a la base de datos
        </ThemedText>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  title: { textAlign: 'center', marginBottom: 4 },
  subtitle: { textAlign: 'center', opacity: 0.6, marginBottom: 8 },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: 'transparent',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 10,
    fontSize: 16,
    color: '#000',
  },
  button: {
    backgroundColor: '#0a7ea4',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  buttonText: { color: 'white', fontWeight: 'bold' },
  noResult: { textAlign: 'center', marginTop: 20, opacity: 0.6 },
  hint: { textAlign: 'center', marginTop: 12, opacity: 0.5 },
});
