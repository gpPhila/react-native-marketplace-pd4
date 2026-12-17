import React from 'react';
import {TextInput, StyleSheet} from 'react-native';

const InputField = ({
    placeholder,
    value,
    onChangeText,
    secureTextEntry = false,
    keyboardType = /** @type {import('react-native').KeyboardTypeOptions}  */ ('default'),
}) => {
    return (
        <TextInput 
            style={styles.input}
            placeholder={placeholder}
            value={value}
            onChangeText={onChangeText}
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
            autoCapitalize="none"
            placeholderTextColor={666}
        />
    );
};

const styles = StyleSheet.create({
    input: {
        backgroundColor: 'lightgrey',
        borderRadius: 8,
        padding: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'black',
        width: 350,
    },
});

export default InputField;