import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, SafeAreaView, StatusBar } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { currentUser } from '../../data/mockData';

export default function UserChoiceScreen({ navigation }) {
  
  const ADUT_PHOTO = 'https://instagram.fmel15-1.fna.fbcdn.net/v/t51.82787-15/539821700_18369289426148026_5640112019297539268_n.jpg?efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLmRqYW5nby4xMDAzLmMyIn0&_nc_ht=instagram.fmel15-1.fna.fbcdn.net&_nc_cat=110&_nc_oc=Q6cZ2QF94_4wW5ZNK7Si2SDwoJ-WKD7R-r28jftIdR47gcwqrRS3xVVkqTDIP9RwBCSTirs&_nc_ohc=FxHezGV6TMwQ7kNvwH3bfAR&_nc_gid=8eD_4vzRB5tfWk-AadoSzg&edm=ALGbJPMBAAAA&ccb=7-5&oh=00_Afu2PA_hCiuDNxIXBMYxXh5ynOQbX0dTdm_dn0-D82EFzg&oe=69A8EB4E&_nc_sid=7d3ac5';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Select Profile</Text>
        <Text style={styles.subtitle}>FCC Footscray • Session Access</Text>
      </View>

      <View style={styles.profileList}>
        {/* Lynda Admin */}
        <ProfileButton 
          name="Lynda Nyamira" 
          role="Administrator" 
          image={currentUser.photo} 
          icon="shield-check"
          iconColor="#e67e22"
          onPress={() => navigation.navigate('AdminDashboard')}
        />

        {/* Lynda Leader */}
        <ProfileButton 
          name="Lynda Nyamira" 
          role="Leader" 
          image={currentUser.photo} 
          icon="account-star"
          iconColor="#2ecc71"
          onPress={() => navigation.navigate('Home', { user: 'Lynda' })}
        />

        {/* Adut Leader */}
        <ProfileButton 
          name="Adut Aweir" 
          role="Leader" 
          image={ADUT_PHOTO} 
          icon="account-star"
          iconColor="#2ecc71"
          onPress={() => navigation.navigate('Home', { user: 'Adut' })}
        />
      </View>

      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backBtnText}>Back to Login</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const ProfileButton = ({ name, role, image, icon, iconColor, onPress }) => (
  <TouchableOpacity style={styles.profileCard} onPress={onPress}>
    <Image source={{ uri: image }} style={styles.avatar} />
    <View style={styles.textContainer}>
      <Text style={styles.nameText}>{name}</Text>
      <Text style={styles.roleText}>{role}</Text>
    </View>
    <MaterialCommunityIcons name={icon} size={28} color={iconColor} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 25 },
  header: { marginTop: 40, marginBottom: 40, alignItems: 'center' },
  title: { color: '#FFF', fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: '#1abc9c', fontSize: 14, marginTop: 8, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  profileList: { flex: 1 },
  profileCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 18, borderRadius: 20, marginBottom: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
  avatar: { width: 55, height: 55, borderRadius: 27.5, marginRight: 15, borderWidth: 1, borderColor: '#EEE' },
  textContainer: { flex: 1 },
  nameText: { color: '#121212', fontSize: 18, fontWeight: 'bold' },
  roleText: { color: '#666', fontSize: 14, marginTop: 2 },
  backBtn: { alignItems: 'center', padding: 20 },
  backBtnText: { color: '#444', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }
});