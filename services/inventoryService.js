
import {
    ref,
    push,
    onValue,
    serverTimestamp,
    get,
    runTransaction,
    set
} from 'firebase/database';

import { auth, rtdb } from '../config/firebaseConfig';

//reference to all warehouse products
function productsRef() {
    return ref(rtdb, 'warehouse/products');
}

//reference to all issued products
function issuedProductsRef() {
    return ref(rtdb, 'warehouse/issuedProducts');
}

//receive a product
export const receiveProduct = async ({
    barcode,
    name,
    description
}) => {

    const user = auth.currentUser;

    if (!user) {
        throw new Error('Log in first.');
    }

    if (!barcode || !barcode.trim()) {
        throw new Error('Barcode is required.');
    }

    const productRef = ref(rtdb, `warehouse/products/${barcode.trim()}`);

    //check whether the product already exists
    const snapshot = await get(productRef);

    if (snapshot.exists()) {
        //increase existing product quantity
        const result = await runTransaction(productRef, (product) => {
            if (product === null) {
                return;
            }

            product.quantity = (product.quantity || 0) + 1;
            product.lastReceivedAt = serverTimestamp();
            product.lastReceivedBy = user.uid;

            return product;
        });

        if (!result.committed) {
            throw new Error('Could not update product quantity.');
        }

    } else {

        //validate new product information
        if (!name || !name.trim()) {
            throw new Error('Product name is required.');
        }

        if (!description || !description.trim()) {
            throw new Error('Product description is required.');
        }

        //create new product
        const result = await runTransaction(productRef, (product) => {
            if (product !== null) {
                product.quantity = (product.quantity || 0) + 1;
                product.lastReceivedAt = serverTimestamp();
                product.lastReceivedBy = user.uid;
                return product;
            }

            return {
                barcode: barcode.trim(),
                name: name.trim(),
                description: description.trim(),
                quantity: 1,
                receivedAt: serverTimestamp(),
                receivedBy: user.uid,
                lastReceivedAt: serverTimestamp(),
                lastReceivedBy: user.uid
            };
        });

        if (!result.committed) {
            throw new Error('Could not register product.');
        }
    }

    return barcode.trim();
};

export const subscribeToProducts = (onProducts, onError) => {

    return onValue(productsRef(), (snapshot) => {

        const products = [];

        snapshot.forEach((child) => {
            const product = child.val();

            //hide products with zero quantity
            if (product.quantity > 0) {
                products.push({
                    ...product,
                    id: child.key
                });
            }
        });

        onProducts(products);
    }, onError);
};

export const issueProduct = async (barcode) => {

    const user = auth.currentUser;

    if (!user) {
        throw new Error('Log in first.');
    }

    if (!barcode || !barcode.trim()) {
        throw new Error('Barcode is required.');
    }

    const productId = barcode.trim();
    const productRef = ref(rtdb, `warehouse/products/${productId}`);

    //check and decrease quantity
    const result = await runTransaction(productRef, (product) => {

        if (product === null || product.quantity <= 0) {
            return;
        }

        product.quantity -= 1;

        return product;
    });

    if (!result.committed) {
        throw new Error('Product does not exist or is out of stock.');
    }

    const product = result.snapshot.val();

    //create a separate issuance record
    const issuanceRef = push(issuedProductsRef());

    await set(issuanceRef, {
        productId: productId,
        productName: product.name,
        barcode: product.barcode,
        issuedAt: serverTimestamp(),
        issuedBy: user.uid,
        employeeEmail: user.email || ''
    });

    return issuanceRef.key;
};

//listen for issued products
export const subscribeToIssuedProducts = (onProducts, onError) => {

    return onValue(issuedProductsRef(), (snapshot) => {

        const issuedProducts = [];

        snapshot.forEach((child) => {
            issuedProducts.push({
                ...child.val(),
                id: child.key
            });
        });

        onProducts(issuedProducts.reverse());

    }, onError);
};

//find a product by its barcode
export const getProductByBarcode = async (barcode) => {
    const productRef = ref(rtdb, `warehouse/products/${barcode}`);
    const snapshot = await get(productRef);

    if (!snapshot.exists()) {
        return null;
    }

    return snapshot.val();
};