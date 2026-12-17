import {useState} from 'react';
import {View, Text, Alert, StyleSheet, TextInput, Pressable} from 'react-native';
import {login} from '../services/authService';
import InputField from '../components/InputField';
import Button from '../components/Button';
import { useTheme } from '../context/ThemeContext';

export default function LoginScreen({navigation}) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const[loading, setLoading] = useState(false);
    const { colors } = useTheme();

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Fill the fields again');
            return;
        }

        setLoading(true);
        try {
            await login(email, password);
        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setLoading(false);
        }
    }

       return (
           <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Text style={[styles.title, { color: colors.text }]}>
                    Log into your account
                </Text>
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

                <Button title="Log in" loading={loading} onPress={handleLogin} />

                <Text
                    style={[styles.link, { color: colors.text }]}
                    onPress={() => navigation.navigate('Register')}
                >
                    Do not have an account? Register here.
                </Text>
           </View>
       )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 25,
        alignItems: 'center'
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