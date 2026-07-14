import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image, ScrollView, ActivityIndicator, TouchableOpacity, StatusBar, Dimensions, Alert } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { APIURL } from "../config/config";
import ImageZoom from "react-native-image-pan-zoom";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../redux/userSlice";
import { supabase } from "../config/supabase";

const screenWidth = Dimensions.get("window").width;

const ViewProductScreen = ({ route, navigation }) => {

    const { productId, user } = route.params;
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState("");
    const [activeColorCode, setActiveColorCode] = useState("");
    const [cartLoading, setCartLoading] = useState(false);
    const [wishlistLoading, setWishlistLoading] = useState(false);
    const [wishlistSaved, setWishlistSaved] = useState(false);
    const [cartAdded, setCartAdded] = useState(false);
    const dispatch = useDispatch();
    const reduxUser = useSelector((state) => state.user.user);



    useEffect(() => {
        fetchProduct();
    }, []);

    const fetchProduct = async () => {
        try {
            const response = await fetch(`${APIURL}/api/product/${productId}`);

            if (!response.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const json = await response.json();

            if (json.success) {
                setProduct(json.product);
                setSelectedImage(json.product?.thumbnail);
            }
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async () => {

        if (!user || !user._id) {
            Alert.alert("Error", "Please login to add cart");
            return;
        }

        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData?.session?.access_token;

        
        try {
            setCartLoading(true);
            const res = await fetch(`${APIURL}/api/cart`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    product_id: product?._id,
                    shop_id: product?.shop_id,
                    seller_user_id: product.user_id,
                    buyer_user_id: user._id,
                    selected_color: activeColorCode || "default",
                    thumbnail: selectedImage || product?.thumbnail,
                    title: product?.title,
                    price: product?.price,
                    offer_price: product?.offer_price,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                Alert.alert("Error", data?.message || "Something went wrong");
                return;
            }

            dispatch(
                setUser({
                    ...reduxUser,
                    cart_count: (reduxUser?.cart_count || 0) + 1,
                })
            );

            setCartAdded(true);
        } catch (err) {
            console.log(err);
            Alert.alert("Error", "Failed to add cart");
        } finally {
            setCartLoading(false);
        }
    };

    const addToWishlist = async () => {

        if (!user || !user._id) {
            Alert.alert("Error", "Please login to add wishlist");
            return;
        }

        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData?.session?.access_token;

        try {

            setWishlistLoading(true);

            const res = await fetch(`${APIURL}/api/wishlist`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    product_id: product?._id,
                    shop_id: product?.shop_id,
                    seller_user_id: product.user_id,
                    buyer_user_id: user._id,
                    selected_color: activeColorCode || "default",
                    thumbnail: selectedImage || product?.thumbnail,
                    title: product?.title,
                    price: product?.price,
                    offer_price: product?.offer_price,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                Alert.alert("Error", data?.message || "Something went wrong");
                return;
            }
            dispatch(
                setUser({
                    ...reduxUser,
                    wishlist_count: (reduxUser?.wishlist_count || 0) + 1,
                })
            );
            setWishlistSaved(true);
        } catch (err) {
            console.log(err);
            Alert.alert("Error", "Failed to wishlist");
        } finally {
            setWishlistLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#000" />
            </View>
        );
    }

    if (!product) {
        return (
            <View style={styles.loaderContainer}>
                <Text style={{ fontSize: 18 }}>
                    Product not found
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor="#fff" barStyle="dark-content" />

            <View style={styles.headerContainer}>

                <TouchableOpacity
                    style={styles.headerIcon}
                    onPress={() =>
                        navigation.goBack()
                    }
                >
                    <Icon
                        name="arrow-back"
                        size={28}
                        color="#000"
                    />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Product Details
                </Text>

                <View style={styles.headerRight}>

                    <TouchableOpacity
                        style={styles.headerIcon}
                        onPress={addToWishlist}
                    >
                        <Icon
                            name={
                                wishlistSaved
                                    ? "heart"
                                    : "heart"
                            }
                            size={28}
                            color="#000"
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.headerIcon}
                        onPress={() =>
                            navigation.navigate(
                                "CartScreen",
                                { user }
                            )
                        }
                    >

                        <Icon
                            name="cart-outline"
                            size={30}
                            color="#000"
                        />

                        {cartAdded && (
                            <View style={styles.cartDot} />
                        )}

                    </TouchableOpacity>

                </View>

            </View>

            <ScrollView showsVerticalScrollIndicator={false}>

                <ImageZoom
                    cropWidth={screenWidth}
                    cropHeight={screenWidth - 10}
                    imageWidth={screenWidth - 30}
                    imageHeight={screenWidth - 30}
                    minScale={1}
                    maxScale={3}
                >
                    <Image
                        source={{ uri: selectedImage }}
                        style={styles.productImage}
                        resizeMode="cover" />
                </ImageZoom>

                <View style={styles.colorsWrapper}>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.colorsScrollContainer}
                    >

                        {product?.colors?.map((item, index) => (
                            <View key={index} style={styles.singleColorBox}>
                                <Text numberOfLines={1} style={styles.colorName}>
                                    {item?.color_name}
                                </Text>

                                {item?.image ? (
                                    <TouchableOpacity onPress={() => {
                                        setSelectedImage(item?.image);
                                        setActiveColorCode(item?.color_name);
                                    }}>
                                        <Image source={{ uri: item?.image }} style={styles.colorImage} resizeMode="cover" />
                                    </TouchableOpacity>
                                ) : (
                                    <View style={styles.emptyImageBox} />
                                )}
                            </View>
                        ))}
                    </ScrollView>

                </View>


                <View style={{ padding: 20, gap: 10, marginTop: 10 }}>

                    <View style={styles.content}>

                        <Text style={styles.sectionValue}>
                            {product?.fabric_type || "No Type"}
                        </Text>


                        <Text style={styles.sectionValue}>
                            قطن {
                                product?.cotton_percentage || 0
                            }%
                        </Text>

                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>

                        <Text style={styles.currencyText}>
                            {product?.currency}
                        </Text>

                        <Text style={styles.productPrice}>
                            {product?.price}
                        </Text>

                    </View>

                </View>

            </ScrollView>

            <View style={styles.bottomBtns}>

                <TouchableOpacity
                    style={styles.wishlistBtn}
                    onPress={addToWishlist}
                >

                    {wishlistLoading ? (
                        <ActivityIndicator size="small" color="#000" />
                    ) : (
                        <Icon name={wishlistSaved ? "heart" : "heart-outline"} size={24} color="#000" />
                    )}

                </TouchableOpacity>

                <TouchableOpacity style={styles.cartBtn} onPress={addToCart}>

                    {cartLoading ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <>
                            <Icon name="cart" size={22} color="#fff" />
                            <Text style={styles.cartBtnText}>
                                Add To Cart
                            </Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default ViewProductScreen;

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#fff",
    },

    loaderContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },

    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        paddingTop: 14,
        paddingBottom: 14,
        backgroundColor: "#fff",
        direction: 'ltr'
    },

    headerTitle: {
        flex: 1,
        fontSize: 20,
        fontWeight: "700",
        color: "#000",
        marginLeft: 12,
    },

    headerRight: {
        flexDirection: "row",
        alignItems: "center",
    },

    headerIcon: {
        width: 42,
        height: 42,
        justifyContent: "center",
        alignItems: "center",
        marginLeft: 10,
    },

    cartDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: "#ff4d4f",
        position: "absolute",
        top: 8,
        right: 6,
    },

    productImage: {
        width: screenWidth - 30,
        height: screenWidth - 30,
        borderRadius: 24,
        overflow: "hidden",
        backgroundColor: "#f3f4f6",
        alignSelf: "center",
    },

    colorsWrapper: {
        paddingLeft: 18,
        marginTop: 18,
    },

    colorsScrollContainer: {
        paddingRight: 50,
    },

    singleColorBox: {
        marginRight: 14,
        alignItems: "center",
    },

    colorName: {
        fontSize: 13,
        fontWeight: "700",
        color: "#000",
        marginBottom: 8,
        textTransform: "uppercase",
    },

    colorImage: {
        width: 130,
        height: 95,
        borderRadius: 14,
        backgroundColor: "#f3f4f6",
    },

    emptyImageBox: {
        width: 130,
        height: 95,
        borderRadius: 14,
        backgroundColor: "#e5e7eb",
    },

    content: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },

    productTitle: {
        fontSize: 28,
        fontWeight: "800",
        color: "#000",
        marginBottom: 14,
    },

    price: {
        fontSize: 18,
        fontWeight: "700",
        color: "#000",
    },

    priceRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },

    activeColorCircle: {
        width: 18,
        height: 18,
        borderRadius: 9,
        marginLeft: 10,
        borderWidth: 1,
        borderColor: "#d1d5db",
    },

    sectionValue: {
        fontSize: 18,
        color: "#000",
    },

    currencyText: {
        fontSize: 14,
        fontWeight: "700",
        color: "#000",
    },

    productPrice: {
        fontSize: 16,
        fontWeight: "700",
        color: "#000",
    },

    bottomBtns: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 18,
        paddingVertical: 14,
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderTopColor: "#e5e7eb",
    },

    wishlistBtn: {
        width: 58,
        height: 58,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#d1d5db",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 14,
        backgroundColor: "#fff",
    },

    cartBtn: {
        flex: 1,
        height: 58,
        borderRadius: 16,
        backgroundColor: "#000",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },

    cartBtnText: {
        color: "#fff",
        fontSize: 17,
        fontWeight: "700",
        marginLeft: 8,
    },

});