import { useState } from 'react';
import {
  ScrollView, StyleSheet, TextInput,
  TouchableOpacity, ActivityIndicator, View, Alert
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAdmin } from '@/hooks/useAdmin';

export default function SupermercadosScreen() {
  const { loading, mensaje, supermercados, agregarSupermercado, eliminarSupermercado } = useAdmin();
  const [nombre, setNombre] = useState('');

  const handleAgregar = async () => {
    await agregarSupermercado(nombre);
    setNombre('');
  };

  const handleEliminar = (id: string, nombre: string) => {
    Alert.alert(
      'Eliminar supermercado',
      `¿Seguro que quieres eliminar "${nombre}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => eliminarSupermercado(id) },
      ]
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="title" style={styles.title}>🏪 Supermercados</ThemedText>

      {/* Formulario añadir */}
      <ThemedView style={styles.card}>
        <ThemedText type="subtitle">Añadir supermercado</ThemedText>
        <View style={styles.row}>
          <TextInput
            style={styles.input}
            placeholder="Nombre (ej: mercadona)"
            placeholderTextColor="#999"
            value={nombre}
            onChangeText={setNombre}
            onSubmitEditing={handleAgregar}
            returnKeyType="done"
          />
          <TouchableOpacity
            style={[styles.button, !nombre.trim() && styles.buttonDisabled]}
            onPress={handleAgregar}
            disabled={!nombre.trim()}>
            <ThemedText style={styles.buttonText}>Añadir</ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>

      {/* Mensaje feedback */}
      {!!mensaje && <ThemedText style={styles.mensaje}>{mensaje}</ThemedText>}

      {/* Lista */}
      <ThemedView style={styles.card}>
        <ThemedText type="subtitle">Lista ({supermercados.length})</ThemedText>

        {loading ? (
          <ActivityIndicator color="#0a7ea4" />
        ) : supermercados.length === 0 ? (
          <ThemedText style={styles.empty}>No hay supermercados todavía.</ThemedText>
        ) : (
          supermercados.map(s => (
            <View key={s.id} style={styles.item}>
              <ThemedText style={styles.itemText}>🏪 {s.nombre}</ThemedText>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleEliminar(s.id, s.nombre)}>
                <ThemedText style={styles.deleteText}>✕</ThemedText>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  title: { textAlign: 'center', marginBottom: 4 },
  card: { borderRadius: 12, padding: 16, gap: 12, borderWidth: 1, borderColor: '#e0e0e0' },
  row: { flexDirection: 'row', gap: 8, backgroundColor: 'transparent' },
  input: {
    flex: 1, borderWidth: 1, borderColor: '#ccc',
    borderRadius: 10, padding: 10, fontSize: 15, color: '#000',
  },
  button: {
    backgroundColor: '#0a7ea4', borderRadius: 10,
    paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center',
  },
  buttonDisabled: { backgroundColor: '#aaa' },
  buttonText: { color: 'white', fontWeight: 'bold' },
  mensaje: { textAlign: 'center', fontSize: 15 },
  empty: { opacity: 0.5, textAlign: 'center', paddingVertical: 8 },
  item: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  itemText: { fontSize: 15, textTransform: 'capitalize' },
  deleteButton: {
    backgroundColor: '#fee2e2', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  deleteText: { color: '#dc2626', fontWeight: 'bold' },
});
