import { Image, Text, StyleSheet } from 'react-native';

// Mapa nombre (en minúsculas) → imagen local
const LOGOS: Record<string, ReturnType<typeof require>> = {
  alcampo:   require('@/assets/images/supermercados/alcampo.png'),
  carrefour: require('@/assets/images/supermercados/carrefour.png'),
  mercadona: require('@/assets/images/supermercados/mercadona.png'),
  aldi:      require('@/assets/images/supermercados/aldi.png'),
  lidl:      require('@/assets/images/supermercados/lidl.png'),
};

export function LogoSupermercado({ nombre, size = 36 }: { nombre: string; size?: number }) {
  const clave = nombre.toLowerCase().trim();
  const logo = LOGOS[clave];

  if (logo) {
    return (
      <Image
        source={logo}
        style={{ width: size * 2.5, height: size, maxWidth: '100%' }}
        resizeMode="contain"
      />
    );
  }

  // Sin logo → muestra el nombre tal cual
  return (
    <Text style={[styles.texto, { fontSize: size * 0.35 }]} numberOfLines={2} adjustsFontSizeToFit>
      {nombre.charAt(0).toUpperCase() + nombre.slice(1)}
    </Text>
  );
}

const styles = StyleSheet.create({
  texto: { color: 'white', fontWeight: 'bold', textAlign: 'center' },
});
