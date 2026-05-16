import React, { useState } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  Image, 
  StyleSheet, 
  SafeAreaView, 
  Platform, 
  StatusBar, 
  Alert 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { groupsData } from '../../data/mockData';

export default function AdminEditAttendanceScreen({ route, navigation }) {
  const { groupType, date, currentMissing = 0 } = route.params;
  const group = groupsData[groupType] || groupsData['Bacenta'];

  // 1. Initialize attendanceMap (status: 'physical', 'online', or null)
  // For the prototype, we assume members who weren't "missing" were 'physical'
  const [attendanceMap, setAttendanceMap] = useState(() => {
    const initialState = {};
    group.members.forEach((member, index) => {
      initialState[member.id] = index >= currentMissing ? 'physical' : null;
    });
    return initialState;
  });

  const updateAttendance = (id, status) => {
    setAttendanceMap(prev => ({
      ...prev,
      [id]: prev[id] === status ? null : status
    }));
  };

  const handleUpdate = () => {
    const physicalCount = Object.values(attendanceMap).filter(v => v === 'physical').length;
    const onlineCount = Object.values(attendanceMap).filter(v => v === 'online').length;

    Alert.alert(
      "Record Updated",
      `Correction saved for ${date}.\nPhysical: ${physicalCount} | Online: ${onlineCount}`,
      [{ text: "Done", onPress: () => navigation.goBack() }]
    );
  };

  // Summary Counts
  const physicalCount = Object.values(attendanceMap).filter(v => v === 'physical').length;
  const onlineCount = Object.values(attendanceMap).filter(v => v === 'online').length;
  const absentCount = group.members.length - (physicalCount + onlineCount);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.screenTitle}>Edit Attendance</Text>
          <Text style={styles.subTitle}>{date} • {group.groupName}</Text>
        </View>
      </View>

      {/* Summary Banner - Re-styled for 3 states */}
      <View style={styles.summaryBanner}>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryLabel}>Physical</Text>
          <Text style={[styles.summaryNumber, { color: colors.present || '#2ecc71' }]}>{physicalCount}</Text>
        </View>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryLabel}>Online</Text>
          <Text style={[styles.summaryNumber, { color: '#3498db' }]}>{onlineCount}</Text>
        </View>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryLabel}>Absent</Text>
          <Text style={[styles.summaryNumber, { color: colors.absent || '#e74c3c' }]}>{absentCount}</Text>
        </View>
      </View>

      <Text style={styles.instructionText}>Adjust member status for this service record.</Text>

      {/* Roster List */}
      <FlatList 
        data={group.members}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const status = attendanceMap[item.id];
          return (
            <View style={[styles.memberRow, status && styles.presentRow]}>
              <Image source={{ uri: item.photo }} style={[styles.avatar, !status && { opacity: 0.5 }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.memberName, !status && { color: colors.textSecondary || '#888' }]}>{item.name}</Text>
                <Text style={styles.memberRole}>{item.role}</Text>
              </View>

              {/* Physical/Online Toggles on Right */}
              <View style={styles.rightToggleContainer}>
                <TouchableOpacity 
                  onPress={() => updateAttendance(item.id, 'physical')}
                  style={[styles.miniBtn, status === 'physical' && { backgroundColor: colors.present || '#2ecc71', borderColor: colors.present || '#2ecc71' }]}
                >
                  <Text style={[styles.miniBtnText, status === 'physical' && { color: '#FFF' }]}>Physical</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  onPress={() => updateAttendance(item.id, 'online')}
                  style={[styles.miniBtn, status === 'online' && { backgroundColor: '#3498db', borderColor: '#3498db' }]}
                >
                  <Text style={[styles.miniBtnText, status === 'online' && { color: '#FFF' }]}>Online</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      {/* Footer Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate}>
          <MaterialCommunityIcons name="content-save-edit" size={22} color="#FFF" style={{ marginRight: 8 }} />
          <Text style={styles.saveBtnText}>Update Record</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderColor: '#1A1A1A' },
  backBtn: { marginRight: 15 },
  screenTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  subTitle: { color: '#e67e22', fontSize: 13, marginTop: 2 },
  
  summaryBanner: { flexDirection: 'row', backgroundColor: '#1A1A1A', margin: 20, borderRadius: 15, padding: 15, justifyContent: 'space-around', borderWidth: 1, borderColor: '#333' },
  summaryBox: { alignItems: 'center' },
  summaryLabel: { color: '#888', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 5 },
  summaryNumber: { fontSize: 24, fontWeight: 'bold' },
  
  instructionText: { color: '#666', fontSize: 12, fontStyle: 'italic', textAlign: 'center', marginBottom: 15 },
  
  listContent: { paddingHorizontal: 20, paddingBottom: 110 },
  memberRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 12, borderRadius: 15, marginBottom: 10, borderWidth: 1, borderColor: '#222' },
  presentRow: { backgroundColor: '#1A1A1A', borderColor: '#333' },
  avatar: { width: 45, height: 45, borderRadius: 22.5, marginRight: 12 },
  memberName: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  memberRole: { color: '#666', fontSize: 12, marginTop: 2 },

  rightToggleContainer: { flexDirection: 'row', gap: 6 },
  miniBtn: { width: 65, height: 44, borderRadius: 10, backgroundColor: '#222', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  miniBtnText: { color: '#666', fontSize: 9, fontWeight: 'bold', textTransform: 'uppercase' },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: '#121212', borderTopWidth: 1, borderColor: '#1A1A1A' },
  saveBtn: { flexDirection: 'row', backgroundColor: '#e67e22', padding: 16, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});