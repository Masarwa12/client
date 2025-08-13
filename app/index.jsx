import { View, Button, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Main Menu</Text>
      <Button title="Drivers" onPress={() => router.push('./screens/DriversScreen')} />
      <Button title="Users" onPress={() => router.push('./screens/UsersScreen')} />
      <Button title="Vehicles" onPress={() => router.push('./screens/VehiclesScreen')} />
      <Button title="Stations" onPress={() => router.push('./screens/StationsScreen')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 15 },
  title: { fontSize: 24, marginBottom: 20 }
});
