import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    ActivityIndicator
} from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { subscribeToIssuedProducts } from '../services/inventoryService';

export default function IssuedProductsScreen() {

    const { colors } = useTheme();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {

        const unsubscribe = subscribeToIssuedProducts(
            (data) => {
                setProducts(data);
                setLoading(false);
                setError('');
            },
            (err) => {
                console.log(err);
                setError('Could not load issued products.');
                setLoading(false);
            }
        );

        return unsubscribe;

    }, []);

    const renderProduct = ({ item }) => {

        const date = item.issuedAt
            ? new Date(item.issuedAt).toLocaleString()
            : 'Unknown date';

        return (
            <View style={[
                styles.card,
                {
                    backgroundColor: colors.card,
                    borderColor: colors.border
                }
            ]}>

                <View style={styles.productInfo}>

                    <Text style={[styles.name, { color: colors.text }]}>
                        {item.productName}
                    </Text>

                    <Text style={[styles.detail, { color: colors.secondaryText }]}>
                        Barcode: {item.barcode}
                    </Text>

                    <Text style={[styles.detail, { color: colors.secondaryText }]}>
                        Issued: {date}
                    </Text>

                    <Text style={[styles.detail, { color: colors.secondaryText }]}>
                        Employee: {item.employeeEmail || item.issuedBy}
                    </Text>

                </View>

                <View style={styles.status}>
                    <Text style={styles.statusText}>Issued</Text>
                </View>

            </View>
        );
    };

    return (
        <View style={[
            styles.container,
            { backgroundColor: colors.background }
        ]}>

            <Text style={[styles.title, { color: colors.text }]}>
                Issued Products
            </Text>

            <Text style={[styles.subtitle, { color: colors.secondaryText }]}>
                Total issued operations: {products.length}
            </Text>

            {loading ? (

                <ActivityIndicator size="large" color={colors.primary} />

            ) : error ? (

                <Text style={[styles.emptyText, { color: colors.text }]}>
                    {error}
                </Text>

            ) : products.length === 0 ? (

                <Text style={[styles.emptyText, { color: colors.secondaryText }]}>
                    No products have been issued yet.
                </Text>

            ) : (

                <FlatList
                    data={products}
                    renderItem={renderProduct}
                    keyExtractor={(item) => item.id}
                    showsVerticalScrollIndicator={false}
                />

            )}

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 18,
    },
    title: {
        fontSize: 25,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 14,
        marginBottom: 20,
    },
    card: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 12,
    },
    productInfo: {
        flex: 1,
        marginRight: 10,
    },
    name: {
        fontSize: 17,
        fontWeight: 'bold',
        marginBottom: 7,
    },
    detail: {
        fontSize: 12,
        marginBottom: 5,
    },
    status: {
        backgroundColor: '#A34B42',
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 8,
    },
    statusText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 12,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 40,
        fontSize: 15,
    },
});
