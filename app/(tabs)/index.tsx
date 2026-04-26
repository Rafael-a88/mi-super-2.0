import { StyleSheet, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

const IconInicio = require('@/assets/images/tabs/inicioicon.png');

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const bgColor = Colors[colorScheme ?? 'light'].background;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bgColor }]} edges={['top']}>
      <View style={styles.container}>

        <ThemedText type="title" style={styles.titulo}>
          Mi Super
        </ThemedText>

        <ThemedText style={[styles.subtitulo, { marginBottom: 16 }]}>
          Tu asistente de compras inteligente
        </ThemedText>

        <View style={styles.iconoContainer}>
          <Image
            source={IconInicio}
            style={styles.icono}
            resizeMode="contain"
          />
        </View>

        <ThemedText style={styles.descripcion}>
          Crea tu lista de la compra, compara precios entre supermercados y ahorra dinero cada semana.
        </ThemedText>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  titulo: {
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 16,
    opacity: 0.6,
    textAlign: 'center',
  },
  iconoContainer: {
    marginVertical: 24,
  },
  icono: {
    width: 120,
    height: 120,
  },
  bienvenida: {
    fontSize: 24,
    textAlign: 'center',
  },
  descripcion: {
    fontSize: 15,
    opacity: 0.7,
    textAlign: 'center',
    lineHeight: 22,
  },
});
