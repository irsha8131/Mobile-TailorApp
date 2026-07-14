import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, Image, ActivityIndicator, TouchableOpacity } from "react-native";
import { APIURL } from "../config/config";

const ProductsTab = ({ user, navigation }) => {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (user?._id) {
            loadProducts();
        }
    }, [user?._id]);

    const loadProducts = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await fetch(
                `${APIURL}/api/product?user_id=${user?._id}`
            );

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();
            setProducts(data.products || []);

        } catch (err) {
            console.log(err);
            setError(
                err.message || "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };


    if (loading) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>
                    {error}
                </Text>
                <TouchableOpacity style={styles.retryBtn} onPress={loadProducts}>
                    <Text style={styles.retryText}>
                        Retry
                    </Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (products.length === 0) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.emptyText}>
                    No products uploaded yet
                </Text>
            </View>
        );
    }

    return (
        <FlatList
            data={products}
            numColumns={2}
            keyExtractor={(item) => item._id}
            scrollEnabled={false}
            contentContainerStyle={{ padding: 2 }}
            columnWrapperStyle={{ gap: 5 }}
            renderItem={({ item }) => (
                <TouchableOpacity
                    style={styles.card}
                    activeOpacity={0.9}
                    onPress={() =>
                        navigation.navigate(
                            "ProductDetailsScreen",
                            {
                                productId: item?._id,
                                user: user,
                            }
                        )
                    }
                >
                    <View style={styles.imageContainer}>
                        {item.thumbnail ? (
                            <Image source={{ uri: item.thumbnail }}
                                style={styles.image}
                                resizeMode="cover"
                            />
                        ) : (
                            <View style={styles.emptyImage} />
                        )}
                    </View>

                    <View style={styles.details}>
                        <Text numberOfLines={1} style={styles.title}>
                            {item.title}
                        </Text>
                        <View style={styles.priceRow}>
                            {item.offer_price ? (
                                <>
                                    <Text style={styles.offerPrice}>
                                        {item.currency} {item.offer_price}
                                    </Text>
                                    <Text style={styles.oldPrice}>
                                        {item.currency} {item.price}
                                    </Text>
                                </>
                            ) : (
                                <Text style={styles.offerPrice}>
                                    {item.currency} {item.price}
                                </Text>
                            )}
                        </View>
                    </View>
                </TouchableOpacity>
            )}
        />
    );
};

export default ProductsTab;

const styles = StyleSheet.create({

    loaderContainer: {
        marginTop: 50,
        justifyContent: "center",
        alignItems: "center",
    },

    centerContainer: {
        marginTop: 50,
        justifyContent: "center",
        alignItems: "center",
    },

    errorText: {
        color: "red",
        fontSize: 15,
    },

    retryBtn: {
        marginTop: 10,
        borderWidth: 1,
        borderColor: "#ccc",
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 10,
    },

    retryText: {
        fontWeight: "600",
        color: "#000",
    },

    emptyText: {
        fontSize: 18,
        color: "#94a3b8",
        fontWeight: "500",
    },

    card: {
        flex: 1,
        backgroundColor: "#fff",
        marginBottom: 5,
        maxWidth: "49%",
    },

    imageContainer: {
        width: "100%",
        aspectRatio: 1,
        backgroundColor: "#f3f4f6",
        overflow: "hidden",
    },

    image: {
        width: "100%",
        height: "100%",
        resizeMode: "cover",
    },

    emptyImage: {
        flex: 1,
        backgroundColor: "#e5e7eb",
    },

    details: {
        padding: 8,
    },

    title: {
        fontSize: 14,
        fontWeight: "600",
        color: "#000",
    },

    priceRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 5,
    },

    offerPrice: {
        fontSize: 14,
        fontWeight: "700",
        color: "#000",
    },

    oldPrice: {
        fontSize: 12,
        color: "#9ca3af",
        textDecorationLine: "line-through",
    },
});