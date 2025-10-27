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
import { Link, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { apiSend, apiGet } from '@/constants/api';

const { height } = Dimensions.get('window');

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [site, setSite] = useState<any | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setSite(await apiGet('/site-info'));
      } catch { }
    })();
  }, []);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleResetPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Missing Email', 'Please enter your email address');
      return;
    }

    if (!validateEmail(email.trim())) {
      Alert.alert('Invalid Email', 'Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      await apiSend('POST', '/auth/forgot', {
        email: email.trim()
      });

      // Navigate to verify code screen
      router.replace({
        pathname: '/auth/VerifycodeScreen',
        params: { email: email.trim() }
      });
    } catch (error: any) {
      console.warn('Forgot password error:', error);

      let errorMessage = 'Failed to send reset code. Please try again.';
      if (error?.message) {
        errorMessage = error.message;
      }

      Alert.alert('Request Failed', errorMessage);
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
              <Text style={styles.title}>Reset password</Text>
              <Text style={styles.subtitle}>
                Enter your email address and we'll send you a 6 digit code to reset your password.
              </Text>
            </View>

            {/* Form Section */}
            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <TextInput
                  placeholder="Email address"
                  placeholderTextColor="#888"
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  textContentType="emailAddress"
                />
              </View>

              <TouchableOpacity
                style={[styles.primary, loading && styles.primaryDisabled]}
                onPress={handleResetPassword}
                disabled={loading}
              >
                <Text style={styles.primaryText}>
                  {loading ? 'Sending...' : 'Send reset link'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Footer Section */}
            <View style={styles.footer}>
              <Link href="/auth/login" asChild>
                <TouchableOpacity style={styles.backButton}>
                  <Ionicons name="chevron-back" size={20} color={Colors.light.accentNavy} />
                  <Text style={styles.link}>Back to login</Text>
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
    paddingBottom: 40,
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
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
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
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE2CC',
    paddingHorizontal: 16,
    paddingVertical: 16,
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