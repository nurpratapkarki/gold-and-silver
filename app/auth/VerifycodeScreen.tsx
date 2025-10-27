import React, { useState, useRef, useEffect } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { apiSend } from '@/constants/api';

const { height } = Dimensions.get('window');

export default function VerifyCodeScreen() {
    const { email } = useLocalSearchParams();
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [timer, setTimer] = useState(60);

    const inputRefs = useRef<(TextInput | null)[]>([]);

    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => {
                setTimer(timer - 1);
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [timer]);

    const handleCodeChange = (text: string, index: number) => {
        const newCode = [...code];
        newCode[index] = text;
        setCode(newCode);

        // Auto focus next input
        if (text && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (key: string, index: number) => {
        if (key === 'Backspace' && !code[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerifyCode = async () => {
        const fullCode = code.join('');

        if (fullCode.length !== 6) {
            Alert.alert('Invalid Code', 'Please enter the complete 6-digit code');
            return;
        }

        setLoading(true);
        try {
            const response = await apiSend('POST', '/auth/verify-reset-code', {
                email,
                code: fullCode
            });

            // Navigate to reset password screen with reset token
            router.push({
                pathname: '/auth/reset-password',
                params: {
                    email: email as string,
                    resetToken: response.reset_token
                }
            });
        } catch (error: any) {
            console.warn('Verify code error:', error);

            let errorMessage = 'Invalid or expired code. Please try again.';
            if (error?.message) {
                errorMessage = error.message;
            }

            Alert.alert('Verification Failed', errorMessage);

            // Clear the code inputs
            setCode(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
        } finally {
            setLoading(false);
        }
    };

    const handleResendCode = async () => {
        setResendLoading(true);
        try {
            await apiSend('POST', '/auth/forgot-password', {
                email
            });

            Alert.alert('Code Resent', 'A new verification code has been sent to your email');
            setTimer(60);
            setCode(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
        } catch (error: any) {
            console.warn('Resend code error:', error);
            Alert.alert('Resend Failed', 'Failed to resend code. Please try again.');
        } finally {
            setResendLoading(false);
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
                            <View style={styles.iconContainer}>
                                <Ionicons name="mail" size={48} color={Colors.light.primaryGold} />
                            </View>
                            <Text style={styles.brand}>Aurum & Argent</Text>
                            <Text style={styles.title}>Verify your email</Text>
                            <Text style={styles.subtitle}>
                                We've sent a 6-digit verification code to{'\n'}
                                <Text style={styles.email}>{email}</Text>
                            </Text>
                        </View>

                        {/* Code Input Section */}
                        <View style={styles.form}>
                            <View style={styles.codeContainer}>
                                {code.map((digit, index) => (
                                    <TextInput
                                        key={index}
                                        ref={ref => { inputRefs.current[index] = ref; }}
                                        style={[
                                            styles.codeInput,
                                            digit ? styles.codeInputFilled : null
                                        ]}
                                        value={digit}
                                        onChangeText={(text) => handleCodeChange(text.replace(/[^0-9]/g, ''), index)}
                                        onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                                        keyboardType="numeric"
                                        maxLength={1}
                                        textAlign="center"
                                        selectTextOnFocus
                                    />
                                ))}
                            </View>

                            <TouchableOpacity
                                style={[styles.primary, loading && styles.primaryDisabled]}
                                onPress={handleVerifyCode}
                                disabled={loading}
                            >
                                <Text style={styles.primaryText}>
                                    {loading ? 'Verifying...' : 'Verify Code'}
                                </Text>
                            </TouchableOpacity>

                            {/* Resend Section */}
                            <View style={styles.resendContainer}>
                                {timer > 0 ? (
                                    <Text style={styles.timerText}>
                                        Resend code in {timer}s
                                    </Text>
                                ) : (
                                    <TouchableOpacity
                                        onPress={handleResendCode}
                                        disabled={resendLoading}
                                    >
                                        <Text style={[styles.resendText, resendLoading && styles.resendTextDisabled]}>
                                            {resendLoading ? 'Sending...' : 'Resend code'}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            </View>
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
    email: {
        fontWeight: '600',
        color: Colors.light.primaryGold,
    },
    form: {
        flex: 1,
        justifyContent: 'center',
        maxWidth: 400,
        alignSelf: 'center',
        width: '100%',
    },
    codeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 32,
        paddingHorizontal: 20,
    },
    codeInput: {
        width: 45,
        height: 55,
        backgroundColor: '#fff',
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#EAE2CC',
        fontSize: 24,
        fontWeight: '600',
        color: '#333',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    codeInputFilled: {
        borderColor: Colors.light.primaryGold,
        backgroundColor: 'rgba(255, 243, 214, 0.3)',
    },
    primary: {
        backgroundColor: Colors.light.primaryGold,
        paddingVertical: 16,
        borderRadius: 12,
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
    primaryDisabled: {
        opacity: 0.7,
    },
    primaryText: {
        textAlign: 'center',
        fontWeight: '900',
        color: '#1B365D',
        fontSize: 16,
    },
    resendContainer: {
        alignItems: 'center',
    },
    timerText: {
        fontSize: 14,
        color: '#999',
    },
    resendText: {
        fontSize: 14,
        color: Colors.light.accentNavy,
        fontWeight: '600',
    },
    resendTextDisabled: {
        color: '#999',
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