import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    Pressable
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthProvider';
import { subscribeToProducts } from '../services/inventoryService';
import ProductCard from '../components/ProductCard';

export default function HomeScreen({ navigation }) {

    const { colors } = useTheme();
    const { user } = useAuth();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {

        const unsubscribe = subscribeToProducts(
            (data) => {
                setProducts(data);
                setLoading(false);
                setError('');
            },
            (err) => {
                console.log(err);
                setError('Could not load warehouse products.');
                setLoading(false);
            }
        );

        return unsubscribe;

    }, []);

    const renderProduct = ({ item }) => (
        <ProductCard product={item} colors={colors} />
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>

            <Text style={[styles.welcome, { color: colors.text }]}>
                Warehouse Inventory
            </Text>

            <Text style={[styles.employee, { color: colors.secondaryText }]}>
                Employee: {user?.email}
            </Text>

            <View style={styles.actions}>

                <Pressable
                    style={[styles.actionButton, { backgroundColor: colors.primary }]}
                    onPress={() => navigation.navigate('Scanner')}
                >
                    <Text style={styles.actionText}>Scan Product</Text>
                </Pressable>

                <Pressable
                    style={[styles.actionButton, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}
                    onPress={() => navigation.navigate('IssuedProducts')}
                >
                    <Text style={[styles.actionText, { color: colors.text }]}>
                        Issued Products
                    </Text>
                </Pressable>

            </View>

            <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Available Products ({products.length})
            </Text>

            {loading ? (
                <ActivityIndicator size="large" color={colors.primary} />
            ) : error ? (
                <Text style={[styles.emptyText, { color: colors.text }]}>
                    {error}
                </Text>
            ) : products.length === 0 ? (
                <Text style={[styles.emptyText, { color: colors.secondaryText }]}>
                    No products in the warehouse yet.
                    Scan a product to receive it.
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
    welcome: {
        fontSize: 25,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    employee: {
        fontSize: 13,
        marginBottom: 20,
    },
    actions: {
        gap: 10,
        marginBottom: 25,
    },
    actionButton: {
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
    },
    actionText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: 'white',
    },
    sectionTitle: {
        fontSize: 19,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    productCard: {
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
    productName: {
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
    emptyText: {
        textAlign: 'center',
        marginTop: 35,
        fontSize: 15,
    },
});
