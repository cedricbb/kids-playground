import { Tabs } from 'expo-router';
import CustomTabBar from '../../components/navigation/CustomTabBar';

export default function AppLayout() {
  return (
    <Tabs tabBar={props => <CustomTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Explorer', headerShown: false }} />
      <Tabs.Screen name="directory" options={{ title: 'Liste', headerShown: false }} />
      <Tabs.Screen name="add-playground" options={{ title: 'Ajouter', headerShown: false }} />
      <Tabs.Screen name="favorites" options={{ title: 'Favoris', headerShown: false }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', headerShown: false }} />
      <Tabs.Screen name="playground/[id]" options={{ href: null, headerShown: false }} />
    </Tabs>
  );
}
