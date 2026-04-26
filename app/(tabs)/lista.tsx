import { useState } from 'react';
import {
  ScrollView, StyleSheet, TextInput,
  TouchableOpacity, View, Alert, Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useListaCompra, ListaGuardada } from '@/hooks/useListaCompra';
import { usePreciosTabla } from '@/hooks/usePreciosTabla';

const ordenAlfabetico = (a: { nombre: string }, b: { nombre: string }) =>
  a.nombre.localeCompare(b.nombre, 'es');

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export default function ListaScreen() {
  const router = useRouter();
  const {
    lista, historial, compradosCount,
    agregarItem, quitarItem, limpiarLista,
    cambiarCantidad, toggleComprado, resetComprados,
    finalizarLista, cargarDesdeHistorial, eliminarDelHistorial,
  } = useListaCompra();
  const { productos } = usePreciosTabla();

  const [busqueda, setBusqueda] = useState('');
  const [catalogoAbierto, setCatalogoAbierto] = useState(false);
  const [historialAbierto, setHistorialAbierto] = useState(false);

  const productosFiltrados = productos
    .filter(p => p.nombre.includes(busqueda.toLowerCase().trim()))
    .sort(ordenAlfabetico);

  const disponibles = productosFiltrados.filter(p => !lista.find(i => i.id === p.id));
  const yaEnLista   = productosFiltrados.filter(p =>  lista.find(i => i.id === p.id));

  // Pendientes primero, comprados al final
  const listaOrdenada = [
    ...lista.filter(i => !i.comprado).sort(ordenAlfabetico),
    ...lista.filter(i =>  i.comprado).sort(ordenAlfabetico),
  ];

  const handleAgregar = (id: string, nombre: string) => agregarItem({ id, nombre });

  const handleQuitar = (id: string, nombre: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`¿Quitar ${cap(nombre)} de la lista?`)) quitarItem(id);
    } else {
      Alert.alert('Quitar producto', `¿Quitar ${cap(nombre)} de la lista?`, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Quitar', style: 'destructive', onPress: () => quitarItem(id) },
      ]);
    }
  };

  const handleLimpiar = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('¿Vaciar toda la lista?')) limpiarLista();
    } else {
      Alert.alert('Vaciar lista', '¿Seguro que quieres vaciar toda la lista?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Vaciar', style: 'destructive', onPress: limpiarLista },
      ]);
    }
  };

  const handleResetComprados = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('¿Desmarcar todos los productos comprados?')) resetComprados();
    } else {
      Alert.alert('Reiniciar comprados', '¿Desmarcar todos los productos comprados?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Desmarcar', onPress: resetComprados },
      ]);
    }
  };

  const handleFinalizar = () => {
    if (lista.length === 0) return;
    finalizarLista();
    router.push('/(tabs)/comparar');
  };

  const handleCargarHistorial = (listaGuardada: ListaGuardada) => {
    const accion = () => {
      cargarDesdeHistorial(listaGuardada);
      setCatalogoAbierto(false);
      setHistorialAbierto(false);
    };
    if (lista.length > 0) {
      if (Platform.OS === 'web') {
        if (window.confirm('Esto reemplazará tu lista actual. ¿Continuar?')) accion();
      } else {
        Alert.alert('Cargar lista', 'Esto reemplazará tu lista actual. ¿Continuar?', [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Cargar', onPress: accion },
        ]);
      }
    } else {
      accion();
    }
  };

  const handleEliminarHistorial = (id: string, fecha: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`¿Eliminar la lista del ${fecha}?`)) eliminarDelHistorial(id);
    } else {
      Alert.alert('Eliminar lista', `¿Eliminar la lista del ${fecha}?`, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => eliminarDelHistorial(id) },
      ]);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <ThemedText type="title" style={styles.title}>🛒 Lista de la compra</ThemedText>

      {/* ── Catálogo desplegable ── */}
      <ThemedView style={styles.card}>
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => setCatalogoAbierto(v => !v)}
          activeOpacity={0.7}>
          <View>
            <ThemedText type="subtitle">Catálogo de productos</ThemedText>
            <ThemedText style={styles.subtitulo}>
              {`${productos.length} productos disponibles`}
            </ThemedText>
          </View>
          <ThemedText style={styles.chevron}>{catalogoAbierto ? '▲' : '▼'}</ThemedText>
        </TouchableOpacity>

        {catalogoAbierto && (
          <>
            <View style={styles.buscadorRow}>
              <TextInput
                style={styles.buscador}
                placeholder="🔍 Filtrar productos..."
                placeholderTextColor="#999"
                value={busqueda}
                onChangeText={setBusqueda}
              />
              {busqueda.length > 0 && (
                <TouchableOpacity onPress={() => setBusqueda('')} style={styles.btnLimpiarBusqueda}>
                  <ThemedText style={styles.btnLimpiarText}>✕</ThemedText>
                </TouchableOpacity>
              )}
            </View>

            {busqueda.length > 0 && (
              <ThemedText style={styles.resultados}>
                {productosFiltrados.length === 0
                  ? `Sin resultados para ${busqueda}`
                  : `${productosFiltrados.length} resultado${productosFiltrados.length !== 1 ? 's' : ''}`}
              </ThemedText>
            )}

            {disponibles.length > 0 && (
              <>
                {busqueda.length === 0 && (
                  <ThemedText style={styles.seccionLabel}>Sin añadir</ThemedText>
                )}
                {disponibles.map(p => (
                  <TouchableOpacity
                    key={p.id}
                    style={styles.catalogoItem}
                    onPress={() => handleAgregar(p.id, p.nombre)}
                    activeOpacity={0.6}>
                    <ThemedText style={styles.catalogoItemText}>
                      {`🛍️ ${cap(p.nombre)}`}
                    </ThemedText>
                    <View style={styles.btnAdd}>
                      <ThemedText style={styles.btnAddText}>+ Añadir</ThemedText>
                    </View>
                  </TouchableOpacity>
                ))}
              </>
            )}

            {yaEnLista.length > 0 && (
              <>
                <ThemedText style={styles.seccionLabel}>Ya en tu lista</ThemedText>
                {yaEnLista.map(p => (
                  <View key={p.id} style={[styles.catalogoItem, styles.catalogoItemEnLista]}>
                    <ThemedText style={[styles.catalogoItemText, styles.catalogoItemTextEnLista]}>
                      {`✅ ${cap(p.nombre)}`}
                    </ThemedText>
                    <TouchableOpacity
                      style={styles.btnQuitarAzul}
                      onPress={() => handleQuitar(p.id, p.nombre)}>
                      <ThemedText style={styles.btnQuitarAzulText}>Quitar</ThemedText>
                    </TouchableOpacity>
                  </View>
                ))}
              </>
            )}

            {productosFiltrados.length === 0 && (
              <ThemedText style={styles.empty}>
                {`Sin resultados para ${busqueda}`}
              </ThemedText>
            )}
          </>
        )}
      </ThemedView>

      {/* ── Mi lista actual ── */}
      <ThemedView style={styles.card}>
        <View style={styles.listaHeader}>
          <View>
            <ThemedText type="subtitle">
              {`Mi lista (${lista.length} ${lista.length === 1 ? 'producto' : 'productos'})`}
            </ThemedText>
            {compradosCount > 0 && (
              <ThemedText style={styles.compradosHint}>
                {`✅ ${compradosCount} de ${lista.length} comprado${compradosCount !== 1 ? 's' : ''}`}
              </ThemedText>
            )}
          </View>
          <View style={styles.listaAcciones}>
            {compradosCount > 0 && (
              <TouchableOpacity style={styles.btnReset} onPress={handleResetComprados}>
                <ThemedText style={styles.btnResetText}>↺ Reiniciar</ThemedText>
              </TouchableOpacity>
            )}
            {lista.length > 0 && (
              <TouchableOpacity style={styles.btnVaciar} onPress={handleLimpiar}>
                <ThemedText style={styles.btnVaciarText}>Vaciar</ThemedText>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Barra de progreso */}
        {lista.length > 0 && (
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${(compradosCount / lista.length) * 100}%` as any },
              ]}
            />
          </View>
        )}

        {listaOrdenada.length === 0 ? (
          <ThemedText style={styles.empty}>
            Tu lista está vacía. Abre el catálogo de arriba para añadir productos.
          </ThemedText>
        ) : (
          listaOrdenada.map(item => (
            <View
              key={item.id}
              style={[styles.item, item.comprado && styles.itemComprado]}>

              {/* Checkbox */}
              <TouchableOpacity
                style={[styles.checkbox, item.comprado && styles.checkboxMarcado]}
                onPress={() => toggleComprado(item.id)}
                activeOpacity={0.7}>
                {item.comprado && (
                  <ThemedText style={styles.checkmark}>✓</ThemedText>
                )}
              </TouchableOpacity>

              {/* Nombre con tachado */}
              <ThemedText
                style={[styles.itemText, item.comprado && styles.itemTextTachado]}>
                {`🛍️ ${cap(item.nombre)}`}
              </ThemedText>

              {/* Control de cantidad */}
              <View style={[styles.cantidadControl, item.comprado && styles.cantidadDisabled]}>
                <TouchableOpacity
                  style={styles.btnCantidad}
                  onPress={() => cambiarCantidad(item.id, -1)}
                  disabled={item.comprado}>
                  <ThemedText style={styles.btnCantidadText}>−</ThemedText>
                </TouchableOpacity>
                <ThemedText style={styles.cantidadNum}>{item.cantidad}</ThemedText>
                <TouchableOpacity
                  style={styles.btnCantidad}
                  onPress={() => cambiarCantidad(item.id, +1)}
                  disabled={item.comprado}>
                  <ThemedText style={styles.btnCantidadText}>+</ThemedText>
                </TouchableOpacity>
              </View>

              {/* Quitar */}
              <TouchableOpacity
                style={styles.btnQuitarRojo}
                onPress={() => handleQuitar(item.id, item.nombre)}>
                <ThemedText style={styles.btnQuitarRojoText}>✕</ThemedText>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ThemedView>

      {/* ── Botón Finalizar Lista ── */}
      {lista.length > 0 && (
        <TouchableOpacity
          style={styles.btnFinalizar}
          onPress={handleFinalizar}
          activeOpacity={0.8}>
          <ThemedText style={styles.btnFinalizarText}>
            ✅ Finalizar lista y comparar precios
          </ThemedText>
          <ThemedText style={styles.btnFinalizarSub}>
            Se guardará con la fecha de hoy
          </ThemedText>
        </TouchableOpacity>
      )}

      {/* ── Historial de listas ── */}
      {historial.length > 0 && (
        <ThemedView style={styles.card}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => setHistorialAbierto(v => !v)}
            activeOpacity={0.7}>
            <View>
              <ThemedText type="subtitle">📋 Listas guardadas</ThemedText>
              <ThemedText style={styles.subtitulo}>
                {`${historial.length} lista${historial.length !== 1 ? 's' : ''} guardada${historial.length !== 1 ? 's' : ''}`}
              </ThemedText>
            </View>
            <ThemedText style={styles.chevron}>{historialAbierto ? '▲' : '▼'}</ThemedText>
          </TouchableOpacity>

          {historialAbierto && historial.map(lg => (
            <View key={lg.id} style={styles.historialItem}>
              <View style={styles.historialInfo}>
                <ThemedText style={styles.historialFecha}>
                  {`📅 ${lg.fecha} · ${lg.hora}`}
                </ThemedText>
                <ThemedText style={styles.historialCount}>
                  {`${lg.items.length} producto${lg.items.length !== 1 ? 's' : ''}: ${lg.items
                    .slice(0, 3)
                    .map(i => cap(i.nombre))
                    .join(', ')}${lg.items.length > 3 ? ` +${lg.items.length - 3} más` : ''}`}
                </ThemedText>
              </View>
              <View style={styles.historialAcciones}>
                <TouchableOpacity
                  style={styles.btnCargar}
                  onPress={() => handleCargarHistorial(lg)}>
                  <ThemedText style={styles.btnCargarText}>Cargar</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.btnEliminarHistorial}
                  onPress={() => handleEliminarHistorial(lg.id, lg.fecha)}>
                  <ThemedText style={styles.btnEliminarHistorialText}>✕</ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ThemedView>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  title: { textAlign: 'center', marginBottom: 4 },
  card: { borderRadius: 12, padding: 16, gap: 10, borderWidth: 1, borderColor: '#e0e0e0' },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  subtitulo: { fontSize: 12, opacity: 0.5, marginTop: 2 },
  chevron: { fontSize: 16, opacity: 0.5 },

  // Buscador
  buscadorRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#ccc',
    borderRadius: 10, paddingHorizontal: 10,
    backgroundColor: '#f9f9f9', marginTop: 4,
  },
  buscador: { flex: 1, paddingVertical: 10, fontSize: 15, color: '#000' },
  btnLimpiarBusqueda: { paddingHorizontal: 6, paddingVertical: 4 },
  btnLimpiarText: { color: '#999', fontSize: 14 },
  resultados: { fontSize: 12, opacity: 0.5, textAlign: 'center' },

  seccionLabel: {
    fontSize: 11, fontWeight: 'bold', opacity: 0.4,
    textTransform: 'uppercase', letterSpacing: 0.8,
    marginTop: 6, marginBottom: 2,
  },

  // Catálogo items
  catalogoItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 10, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  catalogoItemEnLista: { opacity: 0.6, backgroundColor: '#f9fafb' },
  catalogoItemText: { fontSize: 14, flex: 1 },
  catalogoItemTextEnLista: { color: '#16a34a' },
  btnAdd: {
    backgroundColor: '#dbeafe', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  btnAddText: { color: '#0a7ea4', fontSize: 13, fontWeight: 'bold' },
  btnQuitarAzul: {
    backgroundColor: '#fee2e2', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  btnQuitarAzulText: { color: '#dc2626', fontSize: 13, fontWeight: 'bold' },

  // Mi lista — cabecera
  listaHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
  },
  compradosHint: { fontSize: 12, color: '#16a34a', marginTop: 2 },
  listaAcciones: { flexDirection: 'row', gap: 8 },
  btnReset: {
    backgroundColor: '#f0fdf4', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: '#16a34a',
  },
  btnResetText: { color: '#16a34a', fontSize: 12, fontWeight: 'bold' },
  btnVaciar: {
    backgroundColor: '#fee2e2', borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 4,
  },
  btnVaciarText: { color: '#dc2626', fontSize: 13, fontWeight: 'bold' },

  // Barra de progreso
  progressBar: {
    height: 6, borderRadius: 3,
    backgroundColor: '#e0e0e0', overflow: 'hidden',
  },
  progressFill: {
    height: 6, borderRadius: 3,
    backgroundColor: '#16a34a',
  },

  // Items de la lista
  item: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 10, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
    gap: 8,
  },
  itemComprado: { backgroundColor: '#f9fafb' },

  // Checkbox
  checkbox: {
    width: 24, height: 24, borderRadius: 6,
    borderWidth: 2, borderColor: '#ccc',
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'white',
  },
  checkboxMarcado: {
    backgroundColor: '#16a34a', borderColor: '#16a34a',
  },
  checkmark: { color: 'white', fontSize: 14, fontWeight: 'bold' },

  // Texto con tachado
  itemText: { fontSize: 14, flex: 1 },
  itemTextTachado: {
    textDecorationLine: 'line-through',
    opacity: 0.4,
  },

  // Control de cantidad
  cantidadControl: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f0f0f0', borderRadius: 8,
    overflow: 'hidden',
  },
  cantidadDisabled: { opacity: 0.4 },
  btnCantidad: {
    paddingHorizontal: 10, paddingVertical: 6,
    backgroundColor: '#e0e0e0',
  },
  btnCantidadText: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  cantidadNum: {
    paddingHorizontal: 10, fontSize: 14,
    fontWeight: 'bold', minWidth: 28, textAlign: 'center',
  },

  // Quitar
  btnQuitarRojo: {
    backgroundColor: '#fee2e2', borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  btnQuitarRojoText: { color: '#dc2626', fontWeight: 'bold' },
  empty: { opacity: 0.5, textAlign: 'center', paddingVertical: 8 },

  // Botón Finalizar
  btnFinalizar: {
    backgroundColor: '#16a34a',
    borderRadius: 14, paddingVertical: 16, paddingHorizontal: 20,
    alignItems: 'center', gap: 4,
    shadowColor: '#16a34a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  btnFinalizarText: { color: 'white', fontSize: 17, fontWeight: 'bold' },
  btnFinalizarSub: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },

  // Historial
  historialItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 12, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0', gap: 8,
  },
  historialInfo: { flex: 1, gap: 3 },
  historialFecha: { fontSize: 14, fontWeight: '600' },
  historialCount: { fontSize: 12, opacity: 0.55, lineHeight: 17 },
  historialAcciones: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  btnCargar: {
    backgroundColor: '#dbeafe', borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 5,
  },
  btnCargarText: { color: '#0a7ea4', fontSize: 13, fontWeight: 'bold' },
  btnEliminarHistorial: {
    backgroundColor: '#fee2e2', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  btnEliminarHistorialText: { color: '#dc2626', fontWeight: 'bold' },
});
