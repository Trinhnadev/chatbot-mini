import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export function RegisterScreen() {
    console.log('📱 RegisterScreen rendered');

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { register } = useAuth();

    console.log('📱 Current state - Email:', email, 'Password length:', password.length, 'Confirm length:', confirmPassword.length);

    const handleRegister = async () => {
        Alert.alert('DEBUG', 'Button clicked! Email: ' + email);
        console.log('🟢 Register button clicked');
        console.log('🟢 Email:', email);
        console.log('🟢 Password length:', password.length);

        if (!email || !password || !confirmPassword) {
            console.log('⚠️ Validation failed: Missing fields');
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (password !== confirmPassword) {
            console.log('⚠️ Validation failed: Passwords do not match');
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        if (password.length < 8) {
            console.log('⚠️ Validation failed: Password too short');
            Alert.alert('Error', 'Password must be at least 8 characters');
            return;
        }

        console.log('✅ Validation passed, calling register...');
        setIsLoading(true);
        try {
            await register(email, password);
            console.log('✅ Registration completed successfully');
        } catch (error: any) {
            console.error('❌ Registration failed in RegisterScreen:', error);
            Alert.alert('Registration Failed', error.message || 'Could not create account');
        } finally {
            setIsLoading(false);
            console.log('🟢 Loading state reset');
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <View style={styles.content}>
                <Text style={styles.title}>Create Account</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    editable={!isLoading}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Password (min 8 characters)"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    editable={!isLoading}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    editable={!isLoading}
                />

                <TouchableOpacity
                    style={[styles.button, isLoading && styles.buttonDisabled]}
                    onPress={handleRegister}
                    disabled={isLoading}
                >
                    <Text style={styles.buttonText}>
                        {isLoading ? 'Creating Account...' : 'Register'}
                    </Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    content: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 32,
    },
    input: {
        height: 50,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        marginBottom: 16,
        backgroundColor: '#F9F9F9',
    },
    button: {
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
    },
    buttonDisabled: {
        backgroundColor: '#CCCCCC',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: '600',
    },
});
