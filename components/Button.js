import React from 'react';
import {TouchableOpacity, Text, StyleSheet, ActivityIndicator} from 'react-native';

const Button =({title, onPress, loading = false, disabled = false}) => {
    return (
        //makes touchable(clickable)
        <TouchableOpacity
            style={[styles.button,
                disabled && styles.buttonDisabled]}
            onPress={onPress}
            disabled={disabled || loading}
        >
        {loading ? (
            <ActivityIndicator color="#fff" />
            ) : (
            <Text style={styles.buttonText}>{title}</Text>
        )}
        </TouchableOpacity>
    )
}

const styles= StyleSheet.create({
    button: {
        backgroundColor:'#2266a5',
        padding: 7,
        alignItems: 'center',
        borderRadius: 13,
        width: 150,
        height: 35,
    },
    buttonDisabled: {
        backgroundColor: 'lightgrey'
    },
    buttonText:{
        color: 'white',
        fontSize: 15,
        fontWeight: 'bold',
    }
});

export default Button;