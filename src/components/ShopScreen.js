import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    TextInput,
} from "react-native";

import Icon from "react-native-vector-icons/Ionicons";
import { APIURL } from "../config/config";
import { useSelector } from "react-redux";

const ShopScreen = ({ navigation }) => {

    const reduxUser = useSelector((state) => state.user.user);

    const user = reduxUser;

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {

        try {

            setLoading(true);

            const response = await fetch(
                `${APIURL}/api/product`
            );

            if (!response.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const json = await response.json();

            if (json.success) {
                setProducts(json.products || []);
            }

        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = products.filter((item) =>
        item?.title?.toLowerCase()?.includes(
            search.toLowerCase()
        )
    );

    if (loading) {

        return (

            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#000" />
            </View>

        );
    }

    return (

        <View style={styles.container}>

            <View style={styles.header}>

                <TouchableOpacity
                    onPress={() =>
                        navigation.goBack()
                    }
                >
                    <Icon
                        name="arrow-back"
                        size={24}
                        color="#000"
                    />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Shop
                </Text>

                <TouchableOpacity
                    onPress={() =>
                        navigation.navigate(
                            "CartScreen",
                            { user }
                        )
                    }
                >
                    <Icon
                        name="cart-outline"
                        size={24}
                        color="#000"
                    />
                </TouchableOpacity>

            </View>

            <View style={styles.searchContainer}>

                <Icon
                    name="search"
                    size={20}
                    color="#777"
                />

                <TextInput
                    placeholder="Search products..."
                    placeholderTextColor="#777"
                    value={search}
                    onChangeText={setSearch}
                    style={styles.searchInput}
                />

            </View>

            <FlatList
                data={filteredProducts}
                numColumns={2}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContainer}
                columnWrapperStyle={{
                    justifyContent: "space-between",
                }}
                keyExtractor={(item) => item._id}
                renderItem={({ item }) => (

                    <TouchableOpacity
                        style={styles.card}
                        onPress={() =>
                            navigation.navigate(
                                "ViewProductScreen",
                                {
                                    productId: item?._id,
                                    user,
                                }
                            )
                        }
                    >

                        <Image
                            source={{
                                uri: item?.thumbnail,
                            }}
                            style={styles.productImage}
                            resizeMode="cover"
                        />

                        <View style={styles.info}>

                            <View style={styles.userRow}>

                                <Image
                                    source={{
                                        uri:
                                            item?.user_id?.image_name ||
                                            "https://i.pravatar.cc/100",
                                    }}
                                    style={styles.userImage}
                                />

                                <Text
                                    numberOfLines={1}
                                    style={styles.userName}
                                >
                                    @{item?.user_id?.login_name}
                                </Text>

                            </View>

                            <Text
                                numberOfLines={1}
                                style={styles.title}
                            >
                                {item?.title}
                            </Text>

                            <Text
                                numberOfLines={2}
                                style={styles.description}
                            >
                                {item?.description || "No description"}
                            </Text>

                            <Text style={styles.price}>
                                ₹{item?.price}
                            </Text>

                        </View>

                    </TouchableOpacity>

                )}
            />

        </View>
    );
};

export default ShopScreen;

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#f8f8f8",
    },

    loaderContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },

    header: {
        height: 65,
        backgroundColor: "#fff",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },

    headerTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#000",
    },

    searchContainer: {
        height: 52,
        backgroundColor: "#fff",
        marginHorizontal: 14,
        marginTop: 14,
        borderRadius: 14,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: "#eee",
    },

    searchInput: {
        flex: 1,
        marginLeft: 10,
        color: "#000",
        fontSize: 16,
    },

    listContainer: {
        paddingHorizontal: 14,
        paddingTop: 18,
        paddingBottom: 100,
    },

    card: {
        width: "48%",
        backgroundColor: "#fff",
        borderRadius: 18,
        marginBottom: 16,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#eee",
    },

    productImage: {
        width: "100%",
        height: 190,
        backgroundColor: "#f3f4f6",
    },

    info: {
        padding: 10,
    },

    userRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
    },

    userImage: {
        width: 24,
        height: 24,
        borderRadius: 12,
        marginRight: 6,
    },

    userName: {
        flex: 1,
        fontSize: 13,
        color: "#64748b",
    },

    title: {
        fontSize: 17,
        fontWeight: "700",
        color: "#000",
        marginBottom: 4,
    },

    description: {
        fontSize: 14,
        color: "#94a3b8",
        lineHeight: 20,
        minHeight: 40,
    },

    price: {
        fontSize: 18,
        fontWeight: "700",
        color: "#000",
        marginTop: 12,
    },

});