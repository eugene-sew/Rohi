import React from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, 
  TouchableOpacity, Platform, StatusBar, Alert 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function AdminServiceDetailScreen({ route, navigation }) {
  // Receive the service data from the previous screen
  const { service } = route.params;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="close" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Service Summary</Text>
        <TouchableOpacity onPress={() => Alert.alert("Export", "Report exported as PDF")}>
          <MaterialCommunityIcons name="share-variant" size={24} color="#e67e22" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Main Hero Card */}
        <View style={styles.mainCard}>
          <View style={[styles.typeBadge, { backgroundColor: '#e67e22' }]}>
            <Text style={styles.typeText}>{service.type} Service</Text>
          </View>
          <Text style={styles.serviceDate}>{service.date}</Text>
          <Text style={styles.sermonTitle}>"{service.title}"</Text>
          
          <View style={styles.totalBadge}>
            <Text style={styles.totalValue}>{service.total}</Text>
            <Text style={styles.totalLabel}>Total Attendance</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>Attendance Breakdown</Text>
        <View style={styles.statsGrid}>
          <DetailStatCard label="Physical" value={service.physical || 0} icon="account-group" color="#FFF" />
          <DetailStatCard label="Online" value={service.online || 0} icon="monitor-share" color="#FFF" />
          <DetailStatCard label="Children" value={service.children || 0} icon="baby-face-outline" color="#FFF" />
        </View>

        <Text style={styles.sectionLabel}>Growth & Souls</Text>
        <View style={styles.statsGrid}>
          {/* First Timers - Half Width */}
          <View style={styles.halfCard}>
            <MaterialCommunityIcons name="account-star" size={22} color="#e67e22" style={{ marginBottom: 8 }} />
            <Text style={[styles.detailValue, { color: '#e67e22' }]}>{service.firstTimers || 0}</Text>
            <Text style={styles.detailLabel}>First Timers</Text>
          </View>

          {/* New Converts - Half Width */}
          <View style={styles.halfCard}>
            <MaterialCommunityIcons name="heart-flash" size={22} color="#e74c3c" style={{ marginBottom: 8 }} />
            <Text style={[styles.detailValue, { color: '#e74c3c' }]}>{service.newConverts || 0}</Text>
            <Text style={styles.detailLabel}>New Converts</Text>
          </View>
        </View>

        {/* Edit Button */}
        <TouchableOpacity 
          style={styles.editBtn}
          onPress={() => navigation.navigate('AdminAddServiceReport', { existingReport: service })}
        >
          <MaterialCommunityIcons name="pencil" size={20} color="#FFF" style={{marginRight: 10}} />
          <Text style={styles.editBtnText}>Edit This Report</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const DetailStatCard = ({ label, value, icon, color }) => (
  <View style={styles.detailCard}>
    <MaterialCommunityIcons name={icon} size={22} color={color} style={{ marginBottom: 8 }} />
    <Text style={[styles.detailValue, { color }]}>{value}</Text>
    <Text style={styles.detailLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#1A1A1A' },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  scrollContent: { padding: 20 },
  mainCard: { backgroundColor: '#1A1A1A', borderRadius: 25, padding: 25, alignItems: 'center', marginBottom: 25, borderWidth: 1, borderColor: '#333' },
  typeBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginBottom: 15 },
  typeText: { color: '#FFF', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  serviceDate: { color: '#888', fontSize: 14, fontWeight: '600', marginBottom: 5 },
  sermonTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  totalBadge: { alignItems: 'center', borderTopWidth: 1, borderTopColor: '#333', width: '100%', paddingTop: 20 },
  totalValue: { color: '#e67e22', fontSize: 42, fontWeight: 'bold' },
  totalLabel: { color: '#888', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },
  sectionLabel: { color: '#FFF', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 15, marginTop: 10 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 20 },
  
  // Standard 3-column cards (Attendance section)
  detailCard: { width: '31%', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 18, alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: '#333' },
  
  // FIXED: 2-column cards (Growth section)
  halfCard: { width: '48%', backgroundColor: '#1A1A1A', padding: 20, borderRadius: 18, alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: '#333' },
  
  detailValue: { fontSize: 22, fontWeight: 'bold' },
  detailLabel: { color: '#888', fontSize: 11, marginTop: 4, textAlign: 'center' },
  editBtn: { flexDirection: 'row', marginTop: 30, backgroundColor: '#333', padding: 18, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginBottom: 40 },
  editBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});