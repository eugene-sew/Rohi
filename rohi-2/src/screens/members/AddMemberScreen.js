import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Platform, StatusBar, Image, Alert, FlatList } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import { colors } from '../../theme/colors';
import { otherMembersData } from '../../data/mockData'; 

export default function AddMemberScreen({ navigation, route }) {
  const groupType = route.params?.groupType || 'Bacenta';

  // --- STATE FOR SEARCH ---
  const [searchText, setSearchText] = useState('');

  // Filter available members based on search
  const availableMembers = otherMembersData.filter(item => 
    item.name.toLowerCase().includes(searchText.toLowerCase()) || 
    item.phone.includes(searchText)
  );

  const handleAddExisting = (member) => {
    Alert.alert(
      'Confirm Addition',
      `Add ${member.name} to your ${groupType}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Add', onPress: () => {
            Alert.alert(
              'Success', 
              `${member.name} has been added to your roster.`, 
              [{ text: 'OK', onPress: () => navigation.goBack() }]
            );
          } 
        }
      ]
    );
  };

  const handleContactAdmin = () => {
    Alert.alert(
      "Person not found?", 
      "To prevent duplicate records, only Church Admins can create completely new profiles. Please ask the visitor to fill out a Connect Card, or message the admin team."
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <View>
          <Text style={styles.screenTitle}>Add to Roster</Text>
          <Text style={styles.subTitle}>{groupType} • FCC Footscray</Text>
        </View>
      </View>

      <View style={styles.infoBanner}>
        <MaterialCommunityIcons name="information-outline" size={20} color={colors.primary} />
        <Text style={styles.infoText}>Search the central church database to add an existing member to your group.</Text>
      </View>

      <View style={{ flex: 1 }}>
        <View style={{ padding: 20, paddingBottom: 10 }}>
          <View style={styles.searchBar}>
            <MaterialCommunityIcons name="magnify" size={24} color={colors.textSecondary} />
            <TextInput 
              style={styles.searchInput} 
              placeholder="Search by name or number..." 
              placeholderTextColor="#666"
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>
        </View>

        <FlatList 
          data={availableMembers}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={{alignItems: 'center', marginTop: 40, paddingHorizontal: 40}}>
              <MaterialCommunityIcons name="account-search-outline" size={50} color={colors.textSecondary} />
              <Text style={{color: colors.textSecondary, textAlign: 'center', marginTop: 15, fontSize: 16}}>
                No members found matching "{searchText}".
              </Text>
              <TouchableOpacity style={styles.adminBtn} onPress={handleContactAdmin}>
                <Text style={styles.adminBtnText}>Person not in the database?</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Image source={{ uri: item.photo }} style={styles.avatar} />
              <View style={{flex: 1}}>
                <Text style={styles.memberName}>{item.name}</Text>
                <Text style={styles.memberRole}>{item.phone}</Text>
              </View>
              <TouchableOpacity style={styles.addBtn} onPress={() => handleAddExisting(item)}>
                <MaterialCommunityIcons name="plus" size={20} color="#FFF" />
                <Text style={{color: '#FFF', fontWeight: 'bold', marginLeft: 4}}>Add</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingBottom: 10, marginTop: 20 },
  backButton: { marginRight: 15 },
  screenTitle: { fontSize: 24, fontWeight: 'bold', color: colors.textPrimary },
  subTitle: { color: colors.primary, fontSize: 14, marginTop: 2 },
  
  infoBanner: { flexDirection: 'row', backgroundColor: '#1A2A3A', padding: 15, marginHorizontal: 20, borderRadius: 10, marginTop: 10, alignItems: 'center' },
  infoText: { color: colors.primary, fontSize: 12, marginLeft: 10, flex: 1, lineHeight: 18 },

  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: 12, borderRadius: 10 },
  searchInput: { flex: 1, marginLeft: 10, color: colors.textPrimary, fontSize: 16 },
  
  listContent: { padding: 20 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, backgroundColor: colors.surface, padding: 15, borderRadius: 12 },
  avatar: { width: 45, height: 45, borderRadius: 22.5, marginRight: 15, backgroundColor: '#444' },
  memberName: { color: colors.textPrimary, fontSize: 16, fontWeight: 'bold' },
  memberRole: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  
  addBtn: { flexDirection: 'row', backgroundColor: colors.primary, paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, alignItems: 'center' },
  
  adminBtn: { marginTop: 20, padding: 15, borderWidth: 1, borderColor: colors.primary, borderRadius: 10 },
  adminBtnText: { color: colors.primary, fontWeight: 'bold' }
});