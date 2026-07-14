import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { APIURL } from "../config/config";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../redux/userSlice";
import { supabase } from "../config/supabase";

export default function WishlistScreen({ navigation, route }) {

    const { user } = route.params;
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cartLoading, setCartLoading] = useState("");
    const [deleteLoading, setDeleteLoading] = useState("");
    const [token, setToken] = useState(null);
    const dispatch = useDispatch();
    const reduxUser = useSelector((state) => state.user.user);

    useEffect(() => {
        const getToken = async () => {
            const { data } = await supabase.auth.getSession();
            setToken(data?.session?.access_token);
        };
        getToken();
    }, []);

    useEffect(() => {
        if (user && token) {
            getWishlist();
        }
    }, [user, token]);

    const getWishlist = async () => {

        try {
            setLoading(true);

            const res = await fetch(`${APIURL}/api/wishlist?user_id=${user?._id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

              if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();

            if (data.success) {
                setWishlist(data.wishlist || []);
            }
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    const moveToCart = async (item) => {

        try {
            setCartLoading(item?._id);

            const res = await fetch(`${APIURL}/api/cart`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    product_id: item?.product_id,
                    shop_id: item?.shop_id,
                    buyer_user_id: item?.buyer_user_id,
                    seller_user_id: item?.seller_user_id,
                    selected_color: item?.selected_color,
                    thumbnail: item?.thumbnail,
                    title: item?.title,
                    price: item?.price,
                    offer_price: item?.offer_price,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                Alert.alert("Error", data?.message || "Failed moving to cart");
                return;
            }

            dispatch(
                setUser({
                    ...reduxUser,
                    cart_count: (reduxUser?.cart_count || 0) + 1,
                    wishlist_count: Math.max(0, (reduxUser?.wishlist_count || 0) - 1),
                })
            );

            setWishlist((prev) =>
                prev.filter(
                    (wishItem) =>
                        wishItem._id !== item?._id
                )
            );
            getWishlist();
        } catch (err) {
            Alert.alert("Error", "Something went wrong");
        } finally {
            setCartLoading("");
        }
    };

    const removeWishlist = async (item) => {
        try {

            setDeleteLoading(item?._id);

            const res = await fetch(`${APIURL}/api/wishlist`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },

                body: JSON.stringify({
                    product_id: item?.product_id,
                    buyer_user_id: item?.buyer_user_id,
                    selected_color: item?.selected_color,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                Alert.alert("Error", data?.message);
                return;
            }

            dispatch(
                setUser({
                    ...reduxUser,
                    wishlist_count: Math.max(
                        0,
                        (reduxUser?.wishlist_count || 0) - 1
                    ),
                })
            );
            getWishlist();
        } catch (err) {
            Alert.alert("Error", "Failed removing item");
        } finally {
            setDeleteLoading("");
        }
    };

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

                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Icon name="arrow-back" size={24} color="#000" />

                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Wishlist ({wishlist.length})
                </Text>

                <Icon name="heart" size={22} color="red" />

            </View>

            {wishlist.length === 0 ? (

                <View style={styles.emptyContainer}>

                    <Text style={styles.emptyText}>
                        Wishlist is empty
                    </Text>

                    <TouchableOpacity style={styles.shopBtn}
                        onPress={() =>
                            navigation.goBack()
                        }
                    >

                        <Text style={styles.shopBtnText}>
                            Explore Products
                        </Text>

                    </TouchableOpacity>

                </View>

            ) : (

                <FlatList
                    data={wishlist}
                    keyExtractor={(item, index) => index.toString()}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 30, }}
                    renderItem={({ item }) => (

                        <View style={styles.card}>

                            {/* <Image source={{ uri: item?.thumbnail }}
                                style={styles.image}
                                resizeMode="cover"
                            /> */}

                            <View style={styles.info}>

                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: "wrap", alignItems: "center" }}>

                                    <Text style={styles.shopName}>
                                        {item?.shop_id?.shop_name}
                                    </Text>

                                    <TouchableOpacity
                                        disabled={deleteLoading === item?._id}
                                        onPress={() =>
                                            removeWishlist(
                                                item
                                            )
                                        }
                                    >

                                        {deleteLoading ===
                                            item?._id ? (

                                            <ActivityIndicator
                                                size="small"
                                                color="red"
                                            />

                                        ) : (

                                            <Icon
                                                name="trash-outline"
                                                size={22}
                                                color="#ff3b30"
                                            />

                                        )}

                                    </TouchableOpacity>

                                </View>


                                <View style={{ gap: 10, flexDirection: "row", flexWrap: "wrap", marginTop: 15, alignItems: "center" }}>

                                    <Text style={styles.colorText}>
                                        {
                                            item?.selected_color
                                        }
                                    </Text>

                                    <Text style={styles.colorText}>
                                        قطن {
                                            item?.product_id
                                                ?.cotton_percentage || 0
                                        }%
                                    </Text>

                                    <Text style={styles.colorText}>
                                        {
                                            item?.product_id?.fabric_type?.ar
                                        }
                                    </Text>

                                    <TouchableOpacity style={{ marginLeft: "auto" }} onPress={() => moveToCart(item)}>

                                        {cartLoading === item?._id ? (

                                            <ActivityIndicator
                                                size="small"
                                                color="#000"
                                            />

                                        ) : (

                                            <Icon
                                                name="cart"
                                                size={22}
                                                color="#000"
                                            />

                                        )}

                                    </TouchableOpacity>

                                </View>


                                <View style={styles.priceContainer}>

                                    <View style={styles.leftPrice}>

                                        <Text style={styles.currencyText}>
                                            {item?.product_id?.currency}
                                        </Text>

                                        <Text style={styles.newPrice}>
                                            {item?.product_id?.price}
                                        </Text>

                                    </View>

                                </View>

                            </View>

                        </View>
                    )}
                />

            )}

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#fff",
    },

    loaderContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f5f5f5",
    },

    header: {
        height: 60,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#e5e7eb",
        direction: 'ltr'
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#000",
    },

    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    emptyText: {
        fontSize: 17,
        color: "#6b7280",
        marginBottom: 20,
    },

    shopBtn: {
        height: 46,
        paddingHorizontal: 22,
        borderRadius: 12,
        backgroundColor: "#000",
        justifyContent: "center",
        alignItems: "center",
    },

    shopBtnText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "600",
    },

    card: {
        flexDirection: "row",
        alignItems: "center",
        padding: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#e5e7eb",
    },

    image: {
        width: 150,
        height: 150,
        borderRadius: 20,
        backgroundColor: "#f3f4f6",
    },

    info: {
        flex: 1,
        marginLeft: 16,
        justifyContent: "center",
    },
    shopName: {
        fontSize: 14,
        color: "#000",
        fontWeight: '700'
    },

    colorText: {
        fontSize: 15,
        color: "#64748b",
    },

    priceContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 15,
    },

    leftPrice: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },

    currencyText: {
        fontSize: 14,
        fontWeight: "700",
        color: "#000",
    },

    newPrice: {
        fontSize: 16,
        fontWeight: "800",
        color: "#000",
        marginLeft: 5,
    },

    color: {
        fontSize: 14,
        color: "#7b7b7b",
        marginBottom: 10,
    },

    priceRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 14,
    },

    offerPrice: {
        fontSize: 20,
        fontWeight: "700",
        color: "#000",
    },

    oldPrice: {
        fontSize: 15,
        color: "#9ca3af",
        marginLeft: 10,
        textDecorationLine: "line-through",
    },

    btnRow: {
        flexDirection: "row",
        alignItems: "center",
    },

    cartBtn: {
        width: 120,
        height: 44,
        borderRadius: 12,
        backgroundColor: "#000",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 10,
    },

    cartBtnText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
    },

});