import { useState } from 'react';
import {
  ScrollView, StyleSheet, TextInput,
  TouchableOpacity, ActivityIndicator, View, Alert, Platform
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAdmin } from '@/hooks/useAdmin';

const ordenAlfabetico = (a: { nombre: string }, b: { nombre: string }) =>
  a.nombre.localeCompare(b.nombre, 'es');

export default function ProductosScreen() {
  const { loading, mensaje, productos, agregarProducto, eliminarProducto, editarProducto } = useAdmin();
  const [nombre, setNombre] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [editandoNombre, setEditandoNombre] = useState('');

  const handleAgregar = async () => {
    await agregarProducto(nombre);
    setNombre('');
  };

  const handleEliminar = (id: string, nombre: string) => {
    if (Platform.OS === 'web') {
      const confirmado = window.confirm(`¿Seguro que quieres eliminar "${nombre}"?`);
      if (confirmado) eliminarProducto(id);
    } else {
      Alert.alert(
        'Eliminar producto',
        `¿Seguro que quieres eliminar "${nombre}"?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Eliminar', style: 'destructive', onPress: () => eliminarProducto(id) },
        ]
      );
    }
  };

  const handleIniciarEdicion = (id: string, nombreActual: string) => {
    setEditandoId(id);
    setEditandoNombre(nombreActual);
  };

  const handleGuardarEdicion = async () => {
    if (!editandoId || !editandoNombre.trim()) return;
    await editarProducto(editandoId, editandoNombre.trim());
    setEditandoId(null);
    setEditandoNombre('');
  };

  const handleCancelarEdicion = () => {
    setEditandoId(null);
    setEditandoNombre('');
  };

  const productosFiltrados = [...productos]
    .filter(p => p.nombre.includes(busqueda.toLowerCase().trim()))
    .sort(ordenAlfabetico);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="title" style={styles.title}>🛍️ Productos</ThemedText>

      {/* Formulario añadir */}
      <ThemedView style={styles.card}>
        <ThemedText type="subtitle">Añadir producto</ThemedText>
        <View style={styles.row}>
          <TextInput
            style={styles.input}
            placeholder="Nombre (ej: leche)"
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
        <ThemedText type="subtitle">Lista ({productos.length})</ThemedText>

        {/* Buscador */}
        <View style={styles.buscadorRow}>
          <TextInput
            style={styles.buscador}
            placeholder="🔍 Buscar producto..."
            placeholderTextColor="#999"
            value={busqueda}
            onChangeText={setBusqueda}
            clearButtonMode="while-editing"
          />
          {busqueda.length > 0 && (
            <TouchableOpacity style={styles.btnLimpiar} onPress={() => setBusqueda('')}>
              <ThemedText style={styles.btnLimpiarText}>✕</ThemedText>
            </TouchableOpacity>
          )}
        </View>

        {loading ? (
          <ActivityIndicator color="#0a7ea4" />
        ) : productosFiltrados.length === 0 ? (
          <ThemedText style={styles.empty}>
            {busqueda ? `Sin resultados para "${busqueda}"` : 'No hay productos todavía.'}
          </ThemedText>
        ) : (
          productosFiltrados.map(p => (
            <View key={p.id} style={styles.item}>

              {editandoId === p.id ? (
                <>
                  <TextInput
                    style={styles.inputEdicion}
                    value={editandoNombre}
                    onChangeText={setEditandoNombre}
                    onSubmitEditing={handleGuardarEdicion}
                    returnKeyType="done"
                    autoFocus
                  />
                  <View style={styles.accionesEdicion}>
                    <TouchableOpacity
                      style={styles.btnGuardar}
                      onPress={handleGuardarEdicion}
                      disabled={!editandoNombre.trim()}>
                      <ThemedText style={styles.btnGuardarText}>✓</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.btnCancelar}
                      onPress={handleCancelarEdicion}>
                      <ThemedText style={styles.btnCancelarText}>✕</ThemedText>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <>
                  <ThemedText style={styles.itemText}>🛍️ {p.nombre}</ThemedText>
                  <View style={styles.acciones}>
                    <TouchableOpacity
                      style={styles.btnEditar}
                      onPress={() => handleIniciarEdicion(p.id, p.nombre)}>
                      <ThemedText style={styles.btnEditarText}>✏️</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.btnEliminar}
                      onPress={() => handleEliminar(p.id, p.nombre)}>
                      <ThemedText style={styles.btnEliminarText}>✕</ThemedText>
                    </TouchableOpacity>
                  </View>
                </>
              )}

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

  // Buscador
  buscadorRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#ccc',
    borderRadius: 10, paddingHorizontal: 10,
    backgroundColor: '#f9f9f9',
  },
  buscador: {
    flex: 1, paddingVertical: 10,
    fontSize: 15, color: '#000',
  },
  btnLimpiar: { paddingHorizontal: 6, paddingVertical: 4 },
  btnLimpiarText: { color: '#999', fontSize: 14 },

  // Filas
  item: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  itemText: { fontSize: 15, textTransform: 'capitalize', flex: 1 },

  acciones: { flexDirection: 'row', gap: 8 },
  btnEditar: {
    backgroundColor: '#eff6ff', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  btnEditarText: { fontSize: 15 },
  btnEliminar: {
    backgroundColor: '#fee2e2', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  btnEliminarText: { color: '#dc2626', fontWeight: 'bold' },

  inputEdicion: {
    flex: 1, borderWidth: 1, borderColor: '#0a7ea4',
    borderRadius: 10, padding: 8, fontSize: 15,
    color: '#000', marginRight: 8,
  },
  accionesEdicion: { flexDirection: 'row', gap: 8 },
  btnGuardar: {
    backgroundColor: '#dcfce7', borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 4,
    justifyContent: 'center',
  },
  btnGuardarText: { color: '#16a34a', fontWeight: 'bold', fontSize: 16 },
  btnCancelar: {
    backgroundColor: '#fee2e2', borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 4,
    justifyContent: 'center',
  },
  btnCancelarText: { color: '#dc2626', fontWeight: 'bold', fontSize: 16 },
});
