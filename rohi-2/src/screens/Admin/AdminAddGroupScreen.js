import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, 
  Platform, StatusBar, ScrollView, Image, KeyboardAvoidingView, Alert 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import * as ImagePicker from 'expo-image-picker';

export default function AdminAddGroupScreen({ route, navigation }) {
  // 1. Capture BOTH prefilledLeader and initialType from route params
  const { prefilledLeader, initialType } = route.params || {};

  const [groupName, setGroupName] = useState('');
  const [leaderName, setLeaderName] = useState('');
  const [groupType, setGroupType] = useState('Bacenta'); // Default
  const [bannerPhoto, setBannerPhoto] = useState(null);
  const [membersList, setMembersList] = useState([]);

  // 2. Handle automatic prefilling when the screen receives new params
  useEffect(() => {
    if (prefilledLeader) {
      setLeaderName(prefilledLeader);
    }
    if (initialType) {
      setGroupType(initialType);
    }
  }, [prefilledLeader, initialType]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 1,
    });
    if (!result.canceled) setBannerPhoto(result.assets[0].uri);
  };

  const handleRemoveMember = (memberId) => {
    setMembersList(prev => prev.filter(m => m.id !== memberId));
  };

  const handleSave = () => {
    if (!groupName.trim() || !leaderName.trim()) {
      Alert.alert("Missing Fields", "Please provide both a Group Name and a Leader.");
      return;
    }
    Alert.alert("Success", `${groupName} has been created with ${membersList.length} members!`);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="close" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Group</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          <Text style={styles.label}>Group Banner Photo</Text>
          <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
            {bannerPhoto ? (
              <Image source={{ uri: bannerPhoto }} style={styles.uploadedImage} />
            ) : (
              <View style={styles.uploadPlaceholder}>
                <MaterialCommunityIcons name="image-plus" size={40} color="#666" />
                <Text style={styles.uploadText}>Tap to upload banner (16:9)</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Group Type</Text>
            <View style={styles.toggleContainer}>
              <TouchableOpacity 
                style={[styles.toggleBtn, groupType === 'Bacenta' && styles.activeToggleBtn]} 
                onPress={() => setGroupType('Bacenta')}
              >
                <Text style={[styles.toggleText, groupType === 'Bacenta' && styles.activeToggleText]}>Bacenta</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.toggleBtn, groupType === 'Basonta' && styles.activeToggleBtn]} 
                onPress={() => setGroupType('Basonta')}
              >
                <Text style={[styles.toggleText, groupType === 'Basonta' && styles.activeToggleText]}>Basonta</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Group Name *</Text>
            <TextInput 
              style={styles.input} 
              value={groupName} 
              onChangeText={setGroupName} 
              placeholder="e.g. Morning Stars Bacenta" 
              placeholderTextColor="#666" 
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Assigned Leader *</Text>
            <TouchableOpacity 
              style={styles.leaderPicker}
              onPress={() => navigation.navigate('SelectMember', { actionType: 'promoteLeader' })}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialCommunityIcons name="shield-account" size={22} color={leaderName ? "#e67e22" : "#666"} style={{ marginRight: 10 }} />
                <Text style={[styles.leaderText, !leaderName && { color: '#666' }]}>
                  {leaderName || "Tap to select a leader..."}
                </Text>
              </View>
              <MaterialCommunityIcons name="magnify" size={22} color="#888" />
            </TouchableOpacity>
          </View>

          <View style={styles.rosterHeader}>
            <Text style={styles.label}>Group Roster ({membersList.length})</Text>
            <TouchableOpacity 
              style={styles.addMemberBtn}
              onPress={() => navigation.navigate('SelectMember', { 
                actionType: 'addToGroup', 
                groupName: groupName || "New Group",
                targetGroupType: groupType 
              })}
            >
              <MaterialCommunityIcons name="plus" size={16} color="#FFF" />
              <Text style={styles.addMemberText}>Add Members</Text>
            </TouchableOpacity>
          </View>

          {membersList.map(member => (
            <View key={member.id} style={styles.memberRow}>
              <Image source={{ uri: member.photo }} style={styles.avatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.memberName}>{member.name}</Text>
                <Text style={styles.memberRole}>{member.role}</Text>
              </View>
              <TouchableOpacity onPress={() => handleRemoveMember(member.id)}>
                <MaterialCommunityIcons name="trash-can-outline" size={22} color="#ff4d6d" />
              </TouchableOpacity>
            </View>
          ))}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#333' },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  saveBtnText: { color: '#e67e22', fontSize: 18, fontWeight: 'bold' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  uploadBtn: { width: '100%', height: 180, backgroundColor: '#1A1A1A', borderRadius: 15, marginBottom: 25, overflow: 'hidden', borderWidth: 1, borderColor: '#333' },
  uploadPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#444', borderRadius: 15 },
  uploadedImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  uploadText: { color: '#888', marginTop: 10, fontSize: 14, fontWeight: '500' },
  inputGroup: { marginBottom: 25 },
  label: { color: '#888', fontSize: 12, textTransform: 'uppercase', marginBottom: 10, fontWeight: 'bold', letterSpacing: 1 },
  input: { backgroundColor: '#1A1A1A', color: '#FFF', padding: 16, borderRadius: 12, fontSize: 16, borderWidth: 1, borderColor: '#333' },
  toggleContainer: { flexDirection: 'row', backgroundColor: '#1A1A1A', borderRadius: 12, padding: 4, borderWidth: 1, borderColor: '#333' },
  toggleBtn: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 8 },
  activeToggleBtn: { backgroundColor: '#e67e22' }, 
  toggleText: { color: '#888', fontWeight: '600', fontSize: 15 },
  activeToggleText: { color: '#FFF', fontWeight: 'bold' },
  leaderPicker: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#333' },
  leaderText: { color: '#FFF', fontSize: 16, fontWeight: '500' },
  
  // Roster Styles
  rosterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 15 },
  addMemberBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#e67e22', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  addMemberText: { color: '#FFF', fontWeight: 'bold', marginLeft: 5, fontSize: 12 },
  memberRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 12, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#333' },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 12, backgroundColor: '#333' },
  memberName: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  memberRole: { color: '#888', fontSize: 12 }
});