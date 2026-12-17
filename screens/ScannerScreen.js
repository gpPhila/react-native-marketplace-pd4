
import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    Alert,
    ActivityIndicator,
    ScrollView
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useTheme } from '../context/ThemeContext';
import {
    receiveProduct,
    issueProduct,
    getProductByBarcode
} from '../services/inventoryService';

export default function ScannerScreen({ navigation }) {

    const { colors } = useTheme();
    const [permission, requestPermission] = useCameraPermissions();

    const [mode, setMode] = useState('receive');
    const [barcode, setBarcode] = useState('');
    const [manualBarcode, setManualBarcode] = useState('');

    const [productName, setProductName] = useState('');
    const [description, setDescription] = useState('');

    const [newProduct, setNewProduct] = useState(false);
    const [scanned, setScanned] = useState(false);
    const [loading, setLoading] = useState(false);

    const processing = useRef(false);

    //handle scanned barcode
    
    const handleBarcode = async (code) => {

        if (!code || processing.current) return;

        processing.current = true;
        setScanned(true);
        setLoading(true);
        setBarcode(code);

        try {

            if (mode === 'receive') {

                const existingProduct = await getProductByBarcode(code);

                if (existingProduct) {

                    setLoading(false);

                    Alert.alert(
                        'Existing product found',
                        `Name: ${existingProduct.name}\n` +
                        `Description: ${existingProduct.description}\n` +
                        `Current quantity: ${existingProduct.quantity}\n\n` +
                        'Add one more unit?',
                        [
                            {
                                text: 'Cancel',
                                onPress: resetScanner
                            },
                            {
                                text: 'Confirm',
                                onPress: async () => {
                                    try {
                                        await receiveProduct({ barcode: code });

                                        Alert.alert(
                                            'Success',
                                            `${existingProduct.name} quantity increased!`,
                                            [
                                                {
                                                    text: 'OK',
                                                    onPress: resetScanner
                                                }
                                            ]
                                        );

                                    } catch (error) {
                                        Alert.alert('Error', error.message, [
                                            { text: 'OK', onPress: resetScanner }
                                        ]);
                                    }
                                }
                            }
                        ]
                    );

                    return;

                } else {

                    setNewProduct(true);
                }

            } else {

                await issueProduct(code);

                Alert.alert(
                    'Success',
                    'Product successfully issued!',
                    [
                        {
                            text: 'OK',
                            onPress: resetScanner
                        }
                    ]
                );
            }

        } catch (error) {

            Alert.alert('Error', error.message, [
                {
                    text: 'OK',
                    onPress: resetScanner
                }
            ]);

        } finally {
            setLoading(false);
        }
    };


    //register a new product
    const handleNewProduct = async () => {

        if (!productName.trim() || !description.trim()) {
            Alert.alert('Error', 'Fill in all product details.');
            return;
        }

        setLoading(true);

        try {

            await receiveProduct({
                barcode,
                name: productName,
                description: description
            });

            Alert.alert(
                'Success',
                'New product registered!',
                [
                    {
                        text: 'OK',
                        onPress: resetScanner
                    }
                ]
            );

        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    //reset scanner to scan another product
    const resetScanner = () => {
        setBarcode('');
        setManualBarcode('');
        setProductName('');
        setDescription('');
        setNewProduct(false);
        setScanned(false);
        processing.current = false;
    };

    const handleModeChange = (newMode) => {
        setMode(newMode);
        resetScanner();
    };

    if (!permission) {
        return <ActivityIndicator size="large" />;
    }

    if (!permission.granted) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Text style={{ color: colors.text }}>
                    Camera permission is required to scan products.
                </Text>

                <Pressable
                    style={[styles.button, { backgroundColor: colors.primary }]}
                    onPress={requestPermission}
                >
                    <Text style={styles.buttonText}>Allow Camera</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <ScrollView
            style={{ backgroundColor: colors.background }}
            contentContainerStyle={styles.container}
        >

            <Text style={[styles.title, { color: colors.text }]}>
                Product Scanner
            </Text>

            {/* Choose operation */}
            <View style={styles.modeContainer}>

                <Pressable
                    style={[
                        styles.modeButton,
                        { backgroundColor: mode === 'receive' ? '#236F50' : colors.card }
                    ]}
                    onPress={() => handleModeChange('receive')}
                >
                    <Text style={[
                        styles.modeText,
                        { color: mode === 'receive' ? 'white' : colors.text }
                    ]}>
                        Receive
                    </Text>
                </Pressable>

                <Pressable
                    style={[
                        styles.modeButton,
                        { backgroundColor: mode === 'issue' ? '#A34B42' : colors.card }
                    ]}
                    onPress={() => handleModeChange('issue')}
                >
                    <Text style={[
                        styles.modeText,
                        { color: mode === 'issue' ? 'white' : colors.text }
                    ]}>
                        Issue
                    </Text>
                </Pressable>

            </View>

            {!newProduct && (
                <>
                    {/* Camera scanner */}
                    <View style={styles.cameraContainer}>
                        <CameraView
                            style={styles.camera}
                            facing="back"
                            barcodeScannerSettings={{
                                barcodeTypes: [
                                    'qr',
                                    'ean13',
                                    'ean8',
                                    'code128',
                                    'code39',
                                    'upc_a',
                                    'upc_e'
                                ]
                            }}
                            onBarcodeScanned={
                                scanned ? undefined : ({ data }) => handleBarcode(data)
                            }
                        />

                        <Text style={styles.cameraHint}>
                            Point your camera at a barcode
                        </Text>
                    </View>

                    {/* Manual barcode entry */}
                    <Text style={[styles.label, { color: colors.text }]}>
                        Or enter barcode manually:
                    </Text>

                    <TextInput
                        style={[
                            styles.input,
                            {
                                backgroundColor: colors.card,
                                color: colors.text,
                                borderColor: colors.border
                            }
                        ]}
                        placeholder="Enter barcode..."
                        placeholderTextColor={colors.secondaryText}
                        value={manualBarcode}
                        onChangeText={setManualBarcode}
                    />

                    <Pressable
                        style={[styles.button, { backgroundColor: colors.primary }]}
                        disabled={loading || !manualBarcode.trim()}
                        onPress={() => handleBarcode(manualBarcode.trim())}
                    >
                        <Text style={styles.buttonText}>Submit Barcode</Text>
                    </Pressable>
                </>
            )}

            {/* New product form */}
            {newProduct && (
                <View style={styles.form}>

                    <Text style={[styles.formTitle, { color: colors.text }]}>
                        Register New Product
                    </Text>

                    <Text style={[styles.label, { color: colors.text }]}>
                        Barcode: {barcode}
                    </Text>

                    <TextInput
                        style={[
                            styles.input,
                            { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }
                        ]}
                        placeholder="Product name"
                        placeholderTextColor={colors.secondaryText}
                        value={productName}
                        onChangeText={setProductName}
                    />

                    <TextInput
                        style={[
                            styles.input,
                            { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }
                        ]}
                        placeholder="Product description"
                        placeholderTextColor={colors.secondaryText}
                        value={description}
                        onChangeText={setDescription}
                        multiline
                    />

                    <Pressable
                        style={[styles.button, { backgroundColor: colors.primary }]}
                        onPress={handleNewProduct}
                        disabled={loading}
                    >
                        <Text style={styles.buttonText}>Register Product</Text>
                    </Pressable>

                </View>
            )}

            {loading && (
                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                    style={{ marginTop: 20 }}
                />
            )}

            <Pressable
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Text style={{ color: colors.text }}>Back to Warehouse</Text>
            </Pressable>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 18,
    },
    title: {
        fontSize: 25,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    modeContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    modeButton: {
        flex: 1,
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
    },
    modeText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    cameraContainer: {
        overflow: 'hidden',
        borderRadius: 14,
        marginBottom: 20,
    },
    camera: {
        height: 280,
        width: '100%',
    },
    cameraHint: {
        backgroundColor: '#222',
        color: 'white',
        textAlign: 'center',
        padding: 12,
    },
    label: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 10,
    },
    input: {
        borderWidth: 1,
        borderRadius: 10,
        padding: 13,
        marginBottom: 15,
        minHeight: 48,
    },
    button: {
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 15,
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 15,
    },
    form: {
        marginTop: 10,
    },
    formTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    backButton: {
        alignItems: 'center',
        padding: 15,
        marginTop: 10,
    },
});
