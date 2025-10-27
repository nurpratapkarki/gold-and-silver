import React, { useEffect, useState } from 'react';
import { 
  KeyboardAvoidingView, 
  Platform, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Image,
  ScrollView,
  Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useAuth } from '@/components/AuthContext';
import { apiGet } from '@/constants/api';

const { height } = Dimensions.get('window');

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [site, setSite] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const { login, user, ready } = useAuth();

  useEffect(() => {
    if (!ready) return;
    (async () => { 
      try { 
        setSite(await apiGet('/site-info')); 
        console.log('Site info:', site);
      } catch { } 
    })();
    if (user) router.replace('/(tabs)/home');
  }, [ready, user]);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace('/(tabs)/home');
    } catch (e) {
      console.warn(e);
      alert('Login failed. Please check your credentials.');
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
              {!!site?.tagline && <Text style={styles.sub}>{site.tagline}</Text>}
              <Text style={styles.title}>Welcome back</Text>
            </View>

            {/* Form Section */}
            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <TextInput 
                  placeholder="Email" 
                  placeholderTextColor="#888" 
                  style={styles.input} 
                  value={email} 
                  onChangeText={setEmail} 
                  autoCapitalize="none" 
                  keyboardType="email-address"
                  autoComplete="email"
                  textContentType="emailAddress"
                />
              </View>

              <View style={styles.inputContainer}>
                <TextInput 
                  placeholder="Password" 
                  placeholderTextColor="#888" 
                  style={[styles.input, styles.passwordInput]} 
                  value={password} 
                  onChangeText={setPassword} 
                  secureTextEntry={!showPassword}
                  autoComplete="password"
                  textContentType="password"
                />
                <TouchableOpacity 
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons 
                    name={showPassword ? 'eye-off' : 'eye'} 
                    size={20} 
                    color="#888" 
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity 
                style={[styles.primary, loading && styles.primaryDisabled]} 
                onPress={handleLogin}
                disabled={loading}
              >
                <Text style={styles.primaryText}>
                  {loading ? 'Signing in...' : 'Sign in'}
                </Text>
              </TouchableOpacity>

              <View style={styles.forgotContainer}>
                <Link href="/auth/forgot" asChild>
                  <TouchableOpacity>
                    <Text style={styles.linkRight}>Forgot password?</Text>
                  </TouchableOpacity>
                </Link>
              </View>
            </View>

            {/* Footer Section */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>New here? </Text>
              <Link href="/auth/register" asChild>
                <TouchableOpacity>
                  <Text style={styles.link}>Create an account</Text>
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
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  brand: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.light.primaryGold,
    textAlign: 'center',
  },
  sub: {
    marginTop: 4,
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
  },
  title: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    color: '#333',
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
  primary: {
    marginTop: 8,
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
  forgotContainer: {
    alignItems: 'flex-end',
    marginTop: 16,
  },
  linkRight: {
    color: Colors.light.accentNavy,
    fontWeight: '600',
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
  },
  footerText: {
    color: '#666',
    fontSize: 14,
  },
  link: {
    color: Colors.light.accentNavy,
    fontWeight: '700',
    fontSize: 14,
  },
});