
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ProductCard({ product, colors }) {
    return (
        <View style={[
            styles.card,
            {
                backgroundColor: colors.card,
                borderColor: colors.border
            }
        ]}>
            <View style={styles.info}>
                <Text style={[styles.name, { color: colors.text }]}>
                    {product.name}
                </Text>

                <Text style={[styles.description, { color: colors.secondaryText }]}>
                    {product.description}
                </Text>

                <Text style={[styles.barcode, { color: colors.secondaryText }]}>
                    Barcode: {product.barcode}
                </Text>
            </View>

            <View style={[styles.quantityContainer, { backgroundColor: colors.background }]}>
                <Text style={[styles.quantity, { color: colors.primary }]}>
                    {product.quantity}
                </Text>

                <Text style={[styles.quantityLabel, { color: colors.secondaryText }]}>
                    In stock
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 12,
    },
    info: {
        flex: 1,
        marginRight: 10,
    },
    name: {
        fontSize: 17,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    description: {
        fontSize: 13,
        marginBottom: 5,
    },
    barcode: {
        fontSize: 11,
    },
    quantityContainer: {
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        minWidth: 75,
    },
    quantity: {
        fontSize: 23,
        fontWeight: 'bold',
    },
    quantityLabel: {
        fontSize: 11,
    },
});
