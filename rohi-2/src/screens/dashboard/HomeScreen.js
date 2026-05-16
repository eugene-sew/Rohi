import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Platform, StatusBar, Alert, Image, ScrollView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

export default function HomeScreen({ navigation, route }) {
  const { user, logout } = useAuth();
  const userName = user ? `${user.first_name}` : 'Leader';

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', onPress: logout, style: 'destructive' },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome, {userName}</Text>
            <Text style={styles.subGreeting}>Leader Mode • FCC Footscray</Text>
          </View>
          <TouchableOpacity style={styles.profileBtn}>
            <MaterialCommunityIcons name="account-circle" size={50} color="#1abc9c" />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Ministry Tools</Text>
        <View style={styles.grid}>
          <MenuCard 
            icon="view-dashboard" 
            title="My Groups" 
            color="#1abc9c" 
            onPress={() => navigation.navigate('GroupDashboard', { user: route.params?.user })} 
          />
          {/* Routes to the global MemberDirectory */}
          <MenuCard 
            icon="book-open-variant" 
            title="Directory" 
            color="#1abc9c" 
            onPress={() => navigation.navigate('MemberDirectory')} 
          />
          <MenuCard 
            icon="map-marker-radius" 
            title="Member Map" 
            color="#1abc9c" 
            onPress={() => navigation.navigate('MemberMap')} 
          />
          {/* FIXED: Now passes the user parameter forward! */}
          <MenuCard 
            icon="history" 
            title="Service History" 
            color="#1abc9c" 
            onPress={() => navigation.navigate('ServiceHistory', { user: route.params?.user })} 
          />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <MaterialCommunityIcons name="logout" size={24} color="#ff4d6d" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const MenuCard = ({ icon, title, color, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress}>
    <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
      <MaterialCommunityIcons name={icon} size={36} color={color} />
    </View>
    <Text style={styles.cardTitle}>{title}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 25, marginTop: 10 },
  greeting: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
  subGreeting: { fontSize: 16, color: '#1abc9c', marginTop: 5, fontWeight: '600' },
  headerAvatar: { width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderColor: '#1abc9c' },
  sectionTitle: { color: '#888', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginLeft: 25, marginTop: 10, marginBottom: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 15, justifyContent: 'space-between' },
  card: { width: '47%', backgroundColor: '#1A1A1A', padding: 20, borderRadius: 20, marginBottom: 15, alignItems: 'center', height: 160, justifyContent: 'center' },
  iconContainer: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  cardTitle: { color: '#FFF', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 30, padding: 15, marginHorizontal: 25, borderRadius: 15, backgroundColor: 'rgba(255, 77, 109, 0.1)', borderWidth: 1, borderColor: 'rgba(255, 77, 109, 0.3)' },
  logoutText: { color: '#ff4d6d', fontSize: 16, fontWeight: 'bold', marginLeft: 10 }
});