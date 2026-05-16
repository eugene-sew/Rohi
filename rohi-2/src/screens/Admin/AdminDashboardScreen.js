import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Platform, StatusBar, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboardScreen({ navigation }) {
  const { user, logout } = useAuth();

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
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Admin Console</Text>
            <Text style={styles.headerSub}>{user?.first_name} • Church Management</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <MaterialCommunityIcons name="logout" size={22} color="#ff4d6d" />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>System Management</Text>
        
        <View style={styles.grid}>
          <AdminMenuCard 
            icon="account-multiple" 
            title="Manage Members" 
            color="#e67e22" 
            onPress={() => navigation.navigate('ManageMembers')} 
          />
          <AdminMenuCard 
            icon="folder-network" 
            title="Manage Groups" 
            color="#e67e22" 
            onPress={() => navigation.navigate('ManageGroups')} 
          />
          <AdminMenuCard 
            icon="shield-account" 
            title="Manage Leaders" 
            color="#e67e22" 
            onPress={() => navigation.navigate('ManageLeaders')}
          />
          <AdminMenuCard
  icon="church" 
  title="Service Report" 
  color="#e67e22" 
  onPress={() => navigation.navigate('AdminServiceReport')} 
/>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const AdminMenuCard = ({ icon, title, color, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress}>
    <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
      <MaterialCommunityIcons name={icon} size={36} color={color} />
    </View>
    <Text style={styles.cardTitle}>{title}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 25, marginTop: 10 },
  logoutBtn: { padding: 8, borderRadius: 20, backgroundColor: 'rgba(255, 77, 109, 0.1)' },
  headerTextContainer: { flex: 1, marginLeft: 15 },
  headerTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  headerSub: { color: '#e67e22', fontSize: 14, fontWeight: '600' },
  sectionTitle: { color: '#888', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginLeft: 25, marginTop: 20, marginBottom: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 15, justifyContent: 'flex-start' },
  card: { width: '47%', backgroundColor: '#1A1A1A', padding: 20, borderRadius: 25, marginBottom: 15, alignItems: 'center', height: 160, justifyContent: 'center', marginHorizontal: '1.5%' },
  iconContainer: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  cardTitle: { color: '#FFF', fontSize: 14, fontWeight: 'bold', textAlign: 'center' },
});