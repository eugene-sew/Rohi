import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, Image, TouchableOpacity, StyleSheet, ScrollView,
  SafeAreaView, Platform, StatusBar, ActivityIndicator, Linking,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { attendanceAPI } from '../../services/api';
import ErrorState from '../../components/ErrorState';

export default function AttendanceReportScreen({ navigation, route }) {
  const { reportId, groupId, groupName, date, serviceType, isAdmin } = route.params ?? {};

  const [report, setReport] = useState(null);
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [reportRes, recordsRes] = await Promise.all([
        attendanceAPI.getReport(reportId),
        attendanceAPI.listRecords({ group: groupId, date, service_type: serviceType }),
      ]);
      setReport(reportRes.data);
      setRecords(recordsRes.data);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [reportId, groupId, date, serviceType]);

  useEffect(() => { load(); }, [load]);

  const meetingLabel = serviceType === 'Sunday' ? 'Sunday Attendance' : 'Group Meeting';

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} date={date} groupName={groupName} />
        <View style={styles.center}><ActivityIndicator size="large" color="#1abc9c" /></View>
      </SafeAreaView>
    );
  }

  if (error || !report) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} date={date} groupName={groupName} />
        <ErrorState error={error ?? new Error('Report not found')} onRetry={load} />
      </SafeAreaView>
    );
  }

  const absent = records.filter(r => !r.present);
  const present = records.filter(r => r.present);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Header
          navigation={navigation}
          date={report.date}
          groupName={report.group_name || groupName}
          rightAction={isAdmin && (
            <TouchableOpacity onPress={() => navigation.navigate('AdminEditAttendance', { reportId, date: report.date })}>
              <MaterialCommunityIcons name="pencil-outline" size={26} color="#e67e22" />
            </TouchableOpacity>
          )}
        />

        {report.meeting_photo ? (
          <Image source={{ uri: report.meeting_photo }} style={styles.heroImage} />
        ) : (
          <View style={[styles.heroImage, { justifyContent: 'center', alignItems: 'center' }]}>
            <MaterialCommunityIcons name="image-off" size={40} color="#888" />
            <Text style={{ color: '#888', marginTop: 10 }}>No photo available</Text>
          </View>
        )}

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={[styles.statNumber, { color: '#2ecc71' }]}>{report.present_count}</Text>
            <Text style={styles.statLabel}>Present</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statNumber, { color: '#e74c3c' }]}>{report.absent_count}</Text>
            <Text style={styles.statLabel}>Absent</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statNumber, { color: '#1abc9c' }]}>
              {Math.round(Number(report.attendance_percentage))}%
            </Text>
            <Text style={styles.statLabel}>Attendance</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{meetingLabel}</Text>
        </View>

        {absent.length > 0 && (
          <>
            <Text style={styles.listLabel}>Absent</Text>
            {absent.map(record => (
              <View key={record.id} style={styles.absentRow}>
                <TouchableOpacity
                  style={styles.memberInfo}
                  onPress={() => navigation.navigate('MemberDetail', { memberId: record.member })}
                >
                  <View style={styles.avatar}>
                    <MaterialCommunityIcons name="account" size={22} color="#555" />
                  </View>
                  <Text style={styles.memberName}>{record.member_name}</Text>
                </TouchableOpacity>
                {record.member_phone && (
                  <TouchableOpacity
                    style={styles.callBtn}
                    onPress={() => Linking.openURL(`tel:${record.member_phone}`)}
                  >
                    <MaterialCommunityIcons name="phone" size={20} color="#FFF" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </>
        )}

        {present.length > 0 && (
          <>
            <Text style={[styles.listLabel, { marginTop: 20 }]}>Present</Text>
            {present.map(record => (
              <TouchableOpacity
                key={record.id}
                style={styles.presentRow}
                onPress={() => navigation.navigate('MemberDetail', { memberId: record.member })}
              >
                <View style={styles.smallAvatar}>
                  <MaterialCommunityIcons name="account" size={16} color="#555" />
                </View>
                <Text style={styles.presentName}>{record.member_name}</Text>
                <MaterialCommunityIcons name="check-circle" size={20} color="#2ecc71" />
              </TouchableOpacity>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const Header = ({ navigation, date, groupName, rightAction }) => (
  <View style={styles.header}>
    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
      <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
    </TouchableOpacity>
    <View style={{ flex: 1 }}>
      <Text style={styles.screenTitle}>{date}</Text>
      {groupName && <Text style={styles.subTitle}>{groupName}</Text>}
    </View>
    {rightAction}
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, marginTop: 20 },
  backButton: { marginRight: 15 },
  screenTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
  subTitle: { color: '#1abc9c', fontSize: 14 },
  heroImage: { width: '100%', height: 200, borderRadius: 15, marginBottom: 15, backgroundColor: '#1A1A1A' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#1A1A1A', marginBottom: 20, padding: 15, borderRadius: 12 },
  statBox: { alignItems: 'center' },
  statNumber: { fontSize: 22, fontWeight: 'bold' },
  statLabel: { color: '#888', fontSize: 12, marginTop: 4, textTransform: 'uppercase' },
  sectionHeader: { marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#333', paddingBottom: 10 },
  sectionTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  listLabel: { color: '#888', fontSize: 13, fontWeight: 'bold', marginBottom: 10, textTransform: 'uppercase' },
  absentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1A1A1A', marginBottom: 10, padding: 12, borderRadius: 12, borderLeftWidth: 3, borderLeftColor: '#e74c3c' },
  memberInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#2A2A2A', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  memberName: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  callBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#3498db', justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
  presentRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', marginBottom: 8, padding: 10, borderRadius: 10, borderLeftWidth: 3, borderLeftColor: '#2ecc71' },
  smallAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#2A2A2A', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  presentName: { color: '#888', flex: 1 },
});
