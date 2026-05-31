import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Alert, ActivityIndicator, Image
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import api from '../../services/api';
import { COLORS, SERVER_URL } from '../../constants/config';

export default function ProfileScreen() {
  const { user, logout, updateUser } = useAuth();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [localAvatar, setLocalAvatar] = useState(null);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    bio: user?.bio || '',
    company: user?.company || '',
    companyWebsite: user?.companyWebsite || '',
    industry: user?.industry || '',
  });

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handlePickAvatar = () => {
    Alert.alert(
      'Update Profile Photo',
      'Choose how to add your photo',
      [
        {
          text: 'Take Photo',
          onPress: () => openCamera(),
        },
        {
          text: 'Choose from Gallery',
          onPress: () => openGallery(),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      return Alert.alert('Permission Required', 'Camera access is needed to take a photo. Please enable it in your device settings.');
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets?.[0]) {
      uploadAvatar(result.assets[0]);
    }
  };

  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      return Alert.alert('Permission Required', 'Gallery access is needed to pick a photo. Please enable it in your device settings.');
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets?.[0]) {
      uploadAvatar(result.assets[0]);
    }
  };

  const uploadAvatar = async (asset) => {
    setUploadingAvatar(true);
    setLocalAvatar(asset.uri); // show immediately for instant feedback
    try {
      const formData = new FormData();
      formData.append('avatar', {
        uri: asset.uri,
        type: asset.mimeType || 'image/jpeg',
        name: asset.fileName || 'avatar.jpg',
      });
      const res = await api.put('/auth/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser(res.data);
      Alert.alert('Success', 'Profile photo updated!');
    } catch (err) {
      // Keep local preview even if upload fails — will retry on next save
      Alert.alert('Upload Failed', 'Could not upload photo. Your preview is saved locally.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(form);
      updateUser(res.data);
      setEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout }
    ]);
  };

  const roleColor = user?.role === 'admin' ? COLORS.danger : user?.role === 'jobposter' ? COLORS.secondary : COLORS.primary;
  const roleLabel = user?.role === 'admin' ? '🛡️ Admin' : user?.role === 'jobposter' ? '🏢 Employer' : '👤 Job Seeker';

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={[roleColor, COLORS.primaryDark]} style={styles.header}>
        <View style={styles.avatarContainer}>
          {(localAvatar || user?.avatar) ? (
            <Image
              source={{ uri: localAvatar || (user.avatar?.startsWith('http') ? user.avatar : `${SERVER_URL}${user.avatar}`) }}
              style={[styles.avatar, styles.avatarImage]}
            />
          ) : (
            <View style={[styles.avatar, { backgroundColor: roleColor }]}>
              <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase()}</Text>
            </View>
          )}
          <TouchableOpacity style={styles.avatarEdit} onPress={handlePickAvatar} disabled={uploadingAvatar}>
            {uploadingAvatar
              ? <ActivityIndicator size="small" color="#fff" />
              : <Ionicons name="camera" size={16} color="#fff" />
            }
          </TouchableOpacity>
        </View>
        <Text style={styles.userName}>{user?.name}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
        <View style={[styles.roleBadge, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <Text style={styles.roleText}>{roleLabel}</Text>
        </View>
      </LinearGradient>

      <View style={styles.body}>
        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard icon="document-text" label="CVs" value={user?.cvCount || 0} color={COLORS.primary} />
          <StatCard icon="send" label="Applied" value={user?.applicationsCount || 0} color={COLORS.secondary} />
          {user?.role === 'jobposter' && <StatCard icon="briefcase" label="Jobs" value={user?.jobsPosted || 0} color={COLORS.success} />}
        </View>

        {/* Edit Toggle */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          <TouchableOpacity
            style={[styles.editBtn, editing && styles.editBtnActive]}
            onPress={() => editing ? handleSave() : setEditing(true)}
            disabled={saving}
          >
            {saving ? <ActivityIndicator size="small" color="#fff" /> : (
              <>
                <Ionicons name={editing ? 'checkmark' : 'create-outline'} size={16} color="#fff" />
                <Text style={styles.editBtnText}>{editing ? 'Save' : 'Edit'}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Form Fields */}
        <View style={styles.formCard}>
          <ProfileField icon="person-outline" label="Full Name" value={form.name} onChangeText={v => update('name', v)} editing={editing} />
          <ProfileField icon="call-outline" label="Phone" value={form.phone} onChangeText={v => update('phone', v)} editing={editing} keyboardType="phone-pad" />
          <ProfileField icon="location-outline" label="Location" value={form.location} onChangeText={v => update('location', v)} editing={editing} />
          <ProfileField icon="document-text-outline" label="Bio" value={form.bio} onChangeText={v => update('bio', v)} editing={editing} multiline />
          {user?.role === 'jobposter' && (
            <>
              <ProfileField icon="business-outline" label="Company" value={form.company} onChangeText={v => update('company', v)} editing={editing} />
              <ProfileField icon="globe-outline" label="Website" value={form.companyWebsite} onChangeText={v => update('companyWebsite', v)} editing={editing} />
              <ProfileField icon="layers-outline" label="Industry" value={form.industry} onChangeText={v => update('industry', v)} editing={editing} />
            </>
          )}
        </View>

        {editing && (
          <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditing(false)}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        )}

        {/* Premium Banner */}
        {user?.role !== 'admin' && (
          <TouchableOpacity style={styles.premiumBanner} onPress={() => router.push('/subscription')}>
            <LinearGradient colors={['#1E3A5F', COLORS.primary]} style={styles.premiumGradient}>
              <Ionicons name="diamond" size={28} color="#FFD700" />
              <View style={styles.premiumInfo}>
                <Text style={styles.premiumTitle}>Upgrade to Premium</Text>
                <Text style={styles.premiumSub}>Unlock AI tools, unlimited CVs & more</Text>
              </View>
              <View style={styles.premiumArrow}>
                <Ionicons name="arrow-forward" size={18} color="#fff" />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Menu Items */}
        <View style={styles.menuCard}>
          {[
            { icon: 'lock-closed-outline', label: 'Change Password', route: '/change-password', color: COLORS.text },
            { icon: 'shield-checkmark-outline', label: 'Privacy & Security', route: '/privacy', color: COLORS.text },
            { icon: 'help-circle-outline', label: 'Help & Support', route: '/help', color: COLORS.text },
            { icon: 'information-circle-outline', label: 'About Smart CV', route: '/about', color: COLORS.text },

            { icon: 'log-out-outline', label: 'Logout', onPress: handleLogout, color: COLORS.danger },
          ].map((item, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.menuItem, i < 4 && styles.menuItemBorder]}
              onPress={item.onPress || (() => router.push(item.route))}
            >
              <Ionicons name={item.icon} size={22} color={item.color} />
              <Text style={[styles.menuLabel, { color: item.color }]}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.version}>Smart CV v1.0.0</Text>
      </View>
    </ScrollView>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <View style={[styles.statCard, { borderColor: color + '30' }]}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ProfileField({ icon, label, value, onChangeText, editing, multiline, keyboardType }) {
  return (
    <View style={styles.fieldRow}>
      <Ionicons name={icon} size={18} color={COLORS.gray} style={styles.fieldIcon} />
      <View style={styles.fieldContent}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {editing ? (
          <TextInput
            style={[styles.fieldInput, multiline && styles.fieldInputMulti]}
            value={value}
            onChangeText={onChangeText}
            multiline={multiline}
            keyboardType={keyboardType}
            placeholderTextColor={COLORS.textLight}
          />
        ) : (
          <Text style={styles.fieldValue}>{value || 'Not set'}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 55, paddingBottom: 30, alignItems: 'center', gap: 8 },
  avatarContainer: { position: 'relative' },
  avatar: {
    width: 90, height: 90, borderRadius: 45,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)',
  },
  avatarText: { color: '#fff', fontSize: 36, fontWeight: '800' },
  avatarImage: { backgroundColor: 'transparent' },
  avatarEdit: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: COLORS.primary, borderRadius: 12, padding: 6,
    borderWidth: 2, borderColor: '#fff',
  },
  userName: { color: '#fff', fontSize: 22, fontWeight: '800' },
  userEmail: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  roleBadge: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6 },
  roleText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  body: { padding: 20, gap: 16, paddingBottom: 40 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 14,
    alignItems: 'center', gap: 4, borderWidth: 1,
  },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12, color: COLORS.gray },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8,
  },
  editBtnActive: { backgroundColor: COLORS.success },
  editBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  formCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  fieldRow: { flexDirection: 'row', alignItems: 'flex-start', padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  fieldIcon: { marginTop: 2, marginRight: 12 },
  fieldContent: { flex: 1 },
  fieldLabel: { fontSize: 12, color: COLORS.gray, marginBottom: 2 },
  fieldValue: { fontSize: 15, color: COLORS.text },
  fieldInput: {
    fontSize: 15, color: COLORS.text, borderBottomWidth: 1,
    borderBottomColor: COLORS.primary, paddingVertical: 2,
  },
  fieldInputMulti: { minHeight: 60 },
  cancelBtn: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 12,
    paddingVertical: 12, alignItems: 'center',
  },
  cancelBtnText: { color: COLORS.gray, fontWeight: '600', fontSize: 15 },
  menuCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  version: { textAlign: 'center', color: COLORS.textLight, fontSize: 12 },
  premiumBanner: { borderRadius: 16, overflow: 'hidden' },
  premiumGradient: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  premiumInfo: { flex: 1 },
  premiumTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  premiumSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },
  premiumArrow: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
});
