import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { APIURL } from "../config/config";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../redux/userSlice";
import { supabase } from "../config/supabase";

export default function CartScreen({ navigation, route }) {

    const user = route?.params?.user;
    const dispatch = useDispatch();
    const reduxUser = useSelector((state) => state.user.user);

    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [wishlistLoading, setWishlistLoading] = useState("");


    useEffect(() => {
        if (user) {
            getCart();
        }
    }, [user]);


    const getCart = async () => {
        try {
            setLoading(true);

            const { data: sessionData } = await supabase.auth.getSession();
            const token = sessionData?.session?.access_token;

            if (!token) {
                throw new Error("Access token not found");
            }

            const res = await fetch(`${APIURL}/api/cart?user_id=${user?._id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const result = await res.json();

            if (result.success) {
                const updatedCart = (result.cart || []).map(item => ({
                    ...item,
                    quantity: 0.5,
                }));

                setCart(updatedCart);
            }
        } catch (err) {
            console.log(err);
            Alert.alert("Error", err.message || "Failed to load cart");
        } finally {
            setLoading(false);
        }
    };

    const moveToWishlist = async (item) => {
        try {
            setWishlistLoading(item?._id);

            const { data: sessionData } = await supabase.auth.getSession();
            const token = sessionData?.session?.access_token;

            if (!token) {
                throw new Error("Access token not found");
            }

            const res = await fetch(`${APIURL}/api/wishlist`, {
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

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            dispatch(
                setUser({
                    ...reduxUser,
                    cart_count: Math.max(0, (reduxUser?.cart_count || 0) - 1),
                    wishlist_count: (reduxUser?.wishlist_count || 0) + 1,
                })
            );

            setCart((prev) =>
                prev.filter((cartItem) => cartItem._id !== item?._id)
            );

            getCart();

        } catch (err) {
            console.log(err);
            Alert.alert("Error", err.message || "Something went wrong");
        } finally {
            setWishlistLoading("");
        }
    };

    const updateQty = (id, type) => {

        const updated = cart.map((item) => {

            if (item._id === id) {

                let qty =
                    item.quantity || 0.5;

                if (type === "inc") {

                    qty += 0.5;

                }

                if (
                    type === "dec" &&
                    qty > 0.5
                ) {

                    qty -= 0.5;

                }

                return {
                    ...item,
                    quantity: qty,
                };
            }

            return item;
        });

        setCart(updated);
    };

    if (loading) {

        return (

            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#000" />
            </View>
        );
    }

    const totalAmount = cart.reduce((sum, item) => {

        const price =
            item?.offer_price ||
            item?.price ||
            0;

        return sum + (
            price *
            ((item.quantity || 0.5) / 0.5)
        );

    }, 0);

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
                        size={26}
                        color="#000"
                    />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Cart ({cart.length})
                </Text>

                <View style={{ width: 26 }} />

            </View>

            {cart.length === 0 ? (

                <View style={styles.emptyContainer}>

                    <Text style={styles.emptyText}>
                        Cart is empty
                    </Text>

                    <TouchableOpacity
                        style={styles.shopBtn}
                        onPress={() =>
                            navigation.goBack()
                        }
                    >

                        <Text style={styles.shopBtnText}>
                            Continue Shopping
                        </Text>

                    </TouchableOpacity>

                </View>

            ) : (

                <FlatList
                    data={cart}
                    keyExtractor={(item, index) =>
                        index.toString()
                    }
                    style={{ flex: 1 }}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingTop: 6,
                        paddingBottom: 120,
                        flexGrow: 1,
                    }}
                    renderItem={({ item }) => (

                        <View style={styles.newCard}>

                            <View style={styles.newInfo}>

                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>

                                    <Text style={styles.shopName}>
                                        {
                                            item?.shop_id
                                                ?.shop_name
                                        }
                                    </Text>

                                    <View style={styles.qtyContainer}>

                                        <TouchableOpacity
                                            style={styles.qtyBtn}
                                            onPress={() =>
                                                updateQty(
                                                    item._id,
                                                    "dec"
                                                )
                                            }
                                        >

                                            <Text style={styles.qtyText}>
                                                -
                                            </Text>

                                        </TouchableOpacity>

                                        <Text style={styles.qtyNumber}>
                                            {item.quantity || 0.5}
                                        </Text>

                                        <TouchableOpacity
                                            style={styles.qtyBtn}
                                            onPress={() =>
                                                updateQty(
                                                    item._id,
                                                    "inc"
                                                )
                                            }
                                        >

                                            <Text style={styles.qtyText}>
                                                +
                                            </Text>

                                        </TouchableOpacity>

                                    </View>

                                </View>

                                <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 15, alignItems: "center", gap: 10 }}>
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

                                    <TouchableOpacity style={{ marginLeft: "auto" }} onPress={() => moveToWishlist(item)}>

                                        {wishlistLoading === item?._id ? (

                                            <ActivityIndicator
                                                size="small"
                                                color="#000"
                                            />

                                        ) : (

                                            <Icon
                                                name="heart-outline"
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

                                        {/* <Text style={styles.newPrice}>
                                            {item?.product_id?.price || 0}
                                        </Text> */}
                                        <Text style={styles.newPrice}>
                                            {(item?.product_id?.price || 0) *
                                                ((item?.quantity || 0.5) / 0.5)}
                                        </Text>

                                    </View>

                                </View>

                                <View>
                                    {!!item?.offer_price && (

                                        <Text style={styles.oldPriceNew}>
                                            KWD {item?.price}
                                        </Text>

                                    )}
                                </View>
                            </View>

                        </View>

                    )}
                />

            )}

            {cart.length > 0 && (

                <View style={styles.bottomCheckout}>

                    <View>

                        <Text style={styles.totalLabel}>
                            Total Amount
                        </Text>

                        <Text style={styles.totalAmount}>
                            KWD {totalAmount}
                        </Text>

                    </View>

                    <TouchableOpacity
                        style={styles.finalCheckoutBtn}
                        onPress={() =>
                            navigation.navigate("ShippingInfo", { user, cart, totalAmount })
                        }
                    >
                        <Text style={styles.finalCheckoutText}>Checkout</Text>
                    </TouchableOpacity>

                </View>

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
        height: 72,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 18,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#ececec",
        direction: 'ltr'
    },

    headerTitle: {
        fontSize: 20,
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
        height: 50,
        paddingHorizontal: 24,
        borderRadius: 14,
        backgroundColor: "#000",
        justifyContent: "center",
        alignItems: "center",
    },

    shopBtnText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "600",
    },

    newCard: {
        flexDirection: "row",
        alignItems: "center",
        padding: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#e5e7eb",
    },

    newImage: {
        width: 118,
        height: 118,
        borderRadius: 18,
        backgroundColor: "#f3f4f6",
    },

    newInfo: {
        flex: 1,
        marginLeft: 14,
    },

    newTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#000",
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

    oldPriceNew: {
        fontSize: 14,
        color: "#9ca3af",
        textDecorationLine: "line-through",
    },

    qtyContainer: {
        flexDirection: "row",
        alignItems: "center",
    },

    qtyBtn: {
        width: 28,
        height: 28,
        borderRadius: 7,
        borderWidth: 1,
        borderColor: "#dcdcdc",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },

    qtyText: {
        fontSize: 15,
        fontWeight: "700",
        color: "#000",
    },

    qtyNumber: {
        fontSize: 16,
        fontWeight: "700",
        color: "#000",
        marginHorizontal: 14,
        minWidth: 20,
        textAlign: "center",
    },

    bottomCheckout: {
        height: 105,
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderTopColor: "#ececec",
        paddingHorizontal: 18,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        direction: 'ltr'
    },
    totalLabel: {
        fontSize: 15,
        color: "#64748b",
        textAlign: "left",
        writingDirection: "ltr",
    },

    totalAmount: {
        fontSize: 22,
        fontWeight: "800",
        color: "#000",
        marginTop: 4,
        textAlign: "left",
        writingDirection: "ltr",
    },

    finalCheckoutBtn: {
        width: 170,
        height: 58,
        borderRadius: 18,
        backgroundColor: "#000",
        justifyContent: "center",
        alignItems: "center",
    },

    finalCheckoutText: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "700",
    },

});