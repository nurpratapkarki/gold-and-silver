import React, { useState, useEffect } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Image
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useAuth } from '@/components/AuthContext';
import { apiSend, apiGet } from '@/constants/api';

const { height } = Dimensions.get('window');

export default function ChangePasswordScreen() {
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const { accessToken } = useAuth();
  const [site, setSite] = useState<any | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setSite(await apiGet('/site-info'));
      } catch { }
    })();
  }, []);

  const validatePasswords = () => {
    if (!oldPass.trim()) {
      Alert.alert('Missing Information', 'Please enter your current password');
      return false;
    }

    if (!newPass.trim()) {
      Alert.alert('Missing Information', 'Please enter a new password');
      return false;
    }

    if (newPass.length < 6) {
      Alert.alert('Weak Password', 'New password must be at least 6 characters long');
      return false;
    }

    if (newPass !== confirm) {
      Alert.alert('Password Mismatch', 'New passwords do not match');
      return false;
    }

    if (oldPass === newPass) {
      Alert.alert('Same Password', 'New password must be different from current password');
      return false;
    }

    return true;
  };

  const handleChangePassword = async () => {
    if (!validatePasswords()) return;

    setLoading(true);

    try {
      await apiSend('PATCH', '/auth/change-password', {
        old_password: oldPass,
        new_password: newPass,
        confirm_password: confirm
      }, accessToken || undefined);

      Alert.alert(
        'Password Changed',
        'Your password has been successfully updated.',
        [
          {
            text: 'OK',
            onPress: () => {
              // Clear form
              setOldPass('');
              setNewPass('');
              setConfirm('');
            }
          }
        ]
      );
    } catch (error: any) {
      console.warn('Change password error:', error);

      // Handle specific error messages from API
      let errorMessage = 'Failed to change password. Please try again.';

      if (error?.message) {
        if (error.message.includes('current password')) {
          errorMessage = 'Current password is incorrect.';
        } else if (error.message.includes('weak') || error.message.includes('strength')) {
          errorMessage = 'New password does not meet security requirements.';
        } else {
          errorMessage = error.message;
        }
      }

      Alert.alert('Password Change Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <LinearGradient colors={[Colors.light.background, '#FFF3D6']} style={styles.gradient}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.content}>
            {/* Header Section */}
            <View style={styles.header}>
              {site?.logo && (
                <Image
                  source={{ uri: site.logo }}
                  style={styles.logo}
                  resizeMode="contain"
                />
              )}
              <Text style={styles.brand}>{site?.name || 'Aurum & Argent'}</Text>
              {!!site?.tagline && <Text style={styles.subtitle}>{site.tagline}</Text>}
              <Text style={styles.title}>Change password</Text>
              <Text style={styles.subtitle}>
                Create a new password for your account
              </Text>
            </View>

            {/* Form Section */}
            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <TextInput
                  placeholder="Current password"
                  placeholderTextColor="#888"
                  style={[styles.input, styles.passwordInput]}
                  value={oldPass}
                  onChangeText={setOldPass}
                  secureTextEntry={!showOldPass}
                  autoComplete="password"
                  textContentType="password"
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowOldPass(!showOldPass)}
                >
                  <Ionicons
                    name={showOldPass ? 'eye-off' : 'eye'}
                    size={20}
                    color="#888"
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.inputContainer}>
                <TextInput
                  placeholder="New password"
                  placeholderTextColor="#888"
                  style={[styles.input, styles.passwordInput]}
                  value={newPass}
                  onChangeText={setNewPass}
                  secureTextEntry={!showNewPass}
                  autoComplete="password"
                  textContentType="newPassword"
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowNewPass(!showNewPass)}
                >
                  <Ionicons
                    name={showNewPass ? 'eye-off' : 'eye'}
                    size={20}
                    color="#888"
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.inputContainer}>
                <TextInput
                  placeholder="Confirm new password"
                  placeholderTextColor="#888"
                  style={[styles.input, styles.passwordInput]}
                  value={confirm}
                  onChangeText={setConfirm}
                  secureTextEntry={!showConfirm}
                  autoComplete="password"
                  textContentType="newPassword"
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirm(!showConfirm)}
                >
                  <Ionicons
                    name={showConfirm ? 'eye-off' : 'eye'}
                    size={20}
                    color="#888"
                  />
                </TouchableOpacity>
              </View>

              {/* Password Requirements */}
              <View style={styles.requirementsContainer}>
                <Text style={styles.requirementsTitle}>Password requirements:</Text>
                <View style={styles.requirement}>
                  <Ionicons
                    name={newPass.length >= 6 ? 'checkmark-circle' : 'ellipse-outline'}
                    size={16}
                    color={newPass.length >= 6 ? '#4CAF50' : '#999'}
                  />
                  <Text style={[styles.requirementText, newPass.length >= 6 && styles.requirementMet]}>
                    At least 6 characters
                  </Text>
                </View>
                <View style={styles.requirement}>
                  <Ionicons
                    name={newPass && confirm && newPass === confirm ? 'checkmark-circle' : 'ellipse-outline'}
                    size={16}
                    color={newPass && confirm && newPass === confirm ? '#4CAF50' : '#999'}
                  />
                  <Text style={[styles.requirementText, newPass && confirm && newPass === confirm && styles.requirementMet]}>
                    Passwords match
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.primary, loading && styles.primaryDisabled]}
                onPress={handleChangePassword}
                disabled={loading}
              >
                <Text style={styles.primaryText}>
                  {loading ? 'Updating...' : 'Update Password'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Footer Section */}
            <View style={styles.footer}>
              <Link href="/(tabs)/profile" asChild>
                <TouchableOpacity style={styles.backButton}>
                  <Ionicons name="chevron-back" size={20} color={Colors.light.accentNavy} />
                  <Text style={styles.link}>Back to Profile</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    minHeight: height,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 80 : 60,
    paddingBottom: 20,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  brand: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.light.primaryGold,
    textAlign: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  form: {
    flex: 1,
    justifyContent: 'center',
    maxWidth: 400,
    alignSelf: 'center',
    width: '100%',
  },
  inputContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE2CC',
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#222',
    fontSize: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    top: 17,
    zIndex: 1,
  },
  requirementsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  requirement: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  requirementText: {
    fontSize: 13,
    color: '#999',
    marginLeft: 8,
  },
  requirementMet: {
    color: '#4CAF50',
  },
  primary: {
    backgroundColor: Colors.light.primaryGold,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryDisabled: {
    opacity: 0.7,
  },
  primaryText: {
    textAlign: 'center',
    fontWeight: '900',
    color: '#1B365D',
    fontSize: 16,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  link: {
    color: Colors.light.accentNavy,
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 4,
  },
});