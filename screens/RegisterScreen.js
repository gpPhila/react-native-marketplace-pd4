import React, {useState} from 'react';
import {View, Text, Alert, StyleSheet, TextInput, Pressable} from 'react-native';
import {register} from '../services/authService';
import InputField from '../components/InputField';
import Button from '../components/Button';
import { useTheme } from '../context/ThemeContext';

export default function RegisterScreen ({navigation}) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [repeatPassword, setRepeatPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { colors } = useTheme();

    const handleRegister = async () => {
        if (!email || !password || !repeatPassword) {
            Alert.alert('Error', 'Fill the fields again');
            return;
        }

        if (password !== repeatPassword) {
            Alert.alert('Error', 'Passwords dont match');
            return;
        }

        setLoading(true);
        try {
            await register(email, password);
        } catch (error) {
            Alert.alert('Error', error.message)
        } finally {
            setLoading(false);
        }
    };
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <Text style={[styles.title, { color: colors.text }]}>Register an account</Text>
            <InputField
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
            />
             <InputField 
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />
            <InputField 
                placeholder="Repeat password"
                value={repeatPassword}
                onChangeText={setRepeatPassword}
                secureTextEntry
            />
            <Button title="Register" loading={loading} onPress={handleRegister} />
            <Text
                style={[styles.link, { color: colors.text }]}
                onPress={() => navigation.navigate('Login')}
            >
                Already have an account? Log in here.
            </Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        padding: 10,
    },
    link: {
         padding: 5,
        fontStyle: 'italic',
    }
});