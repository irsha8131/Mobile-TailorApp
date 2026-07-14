import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert, ActivityIndicator, ScrollView } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import MaterialDesignIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { APIURL } from "../config/config";

export default function UserHomePage({ navigation, route }) {
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("products");
    const [tabLoading, setTabLoading] = useState(false);
    const [profileData, setProfileData] = useState(null);

    const reduxUser = useSelector((state) => state.user.user);
    const user = reduxUser || route.params?.user;
    const loginname = route?.params?.login_name;


    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setTabLoading(true);
        setTimeout(() => {
            setTabLoading(false);
        }, 1000);
    };

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        try {
            setLoading(true);

            const response = await fetch(
                `${APIURL}/api/user?login_name=${loginname}`
            );

            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                setProfileData(data.user);
            }
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={{ flex: 1 }}>
            {loading && (
                <View style={styles.loaderOverlay}>
                    <ActivityIndicator size="large" color="#000" />
                    <Text style={styles.loadingText}>...loading</Text>
                </View>
            )}
            <ScrollView style={styles.container}>
                <View style={styles.topBar}>
                    <TouchableOpacity onPress={() => navigation.navigate("VideoScreen")}>
                        <MaterialIcons name="arrow-back" size={30} color="#000" />
                    </TouchableOpacity>

                    <View style={styles.rightIcons}>
                        <TouchableOpacity>
                            <MaterialDesignIcons name="dots-vertical" size={26} color="#000" />
                        </TouchableOpacity>

                    </View>
                </View>
                <View style={styles.divider} />

                <View style={styles.profileSection}>
                    <Image
                        source={{
                            uri: profileData?.image_name || "https://i.pravatar.cc/100"
                        }}
                        style={styles.bigProfile}
                    />

                    <View style={styles.rightSection}>
                        <Text style={styles.username}>{profileData?.login_name}</Text>
                        <View style={styles.statsRow}>

                            <View style={styles.statBox}>
                                <Text style={styles.statNumber}>{profileData?.follower_count ?? 0}</Text>
                                <Text style={styles.statLabel}>Followers</Text>
                            </View>

                            <View style={styles.statBox}>
                                <Text style={styles.statNumber}>{user?.following_count ?? 0}</Text>
                                <Text style={styles.statLabel}>Following</Text>
                            </View>
                        </View>
                    </View>
                </View>
                <View style={styles.divider} />

                <View style={styles.tabContainer}>

                    {/* PRODUCTS */}
                    <TouchableOpacity
                        style={[
                            styles.tabBtn,

                            activeTab === "products" &&
                            styles.activeTabBtn,
                        ]}
                        onPress={() =>
                            handleTabChange("products")
                        }
                    >

                        <Text
                            style={[
                                styles.tabText,

                                activeTab === "products" &&
                                styles.activeTabText,
                            ]}
                        >
                            Products
                        </Text>

                    </TouchableOpacity>

                    {/* REELS */}
                    <TouchableOpacity
                        style={[
                            styles.tabBtn,

                            activeTab === "reels" &&
                            styles.activeTabBtn,
                        ]}
                        onPress={() =>
                            handleTabChange("reels")
                        }
                    >

                        <Text
                            style={[
                                styles.tabText,

                                activeTab === "reels" &&
                                styles.activeTabText,
                            ]}
                        >
                            Reels
                        </Text>

                    </TouchableOpacity>
                </View>

                {tabLoading ? (
                    <View
                        style={{
                            alignItems: "center",
                            marginTop: 50,
                        }}
                    >
                        <ActivityIndicator size="large" color="#000" />
                    </View>
                ) : activeTab === "products" ? (
                    <View
                        style={{
                            alignItems: "center",
                            marginTop: 50,
                        }}
                    >
                        <Text
                            style={{
                                color: "#94a3b8",
                                fontSize: 18,
                            }}
                        >
                            No products uploaded yet
                        </Text>
                    </View>
                ) : (
                    <View
                        style={{
                            alignItems: "center",
                            marginTop: 50,
                        }}
                    >
                        <Text
                            style={{
                                color: "#94a3b8",
                                fontSize: 18,
                            }}
                        >
                            No reels uploaded yet
                        </Text>
                    </View>
                )}

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f3f4f6",
        padding: 10,
    },

    errorContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    loaderOverlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f3f4f6",
        zIndex: 999,
    },

    loadingText: {
        marginTop: 10,
        fontSize: 20,
        color: "#6b7280",
    },

    topBar: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        justifyContent: "space-between",
        marginTop: 10,
        direction: "ltr",
    },

    rightIcons: {
        flexDirection: "row",
        alignItems: "center",
        gap: 15,
        direction: "ltr",
    },

    profile: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },

    profileSection: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 25,
        paddingHorizontal: 5,
    },

    bigProfile: {
        width: 80,
        height: 80,
        borderRadius: 45,
        borderWidth: 1,
        borderColor: "#ddd",
    },

    rightSection: {
        flex: 1,
        marginLeft: 20,
        justifyContent: "center",
    },

    username: {
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 10,
        color: "#000",
    },

    statsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },

    statBox: {
        alignItems: "center",
        flex: 1,
    },

    statNumber: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#000",
    },

    statLabel: {
        fontSize: 12,
        color: "#555",
    },

    divider: {
        height: 1,
        backgroundColor: "#000",
        marginTop: 10,
        marginHorizontal: 5,
    },

    tabContainer: {
        flexDirection: "row",
        marginTop: 10,
    },

    tabBtn: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#ddd",
    },

    activeTabBtn: {
        borderBottomWidth: 2,
        borderBottomColor: "#000",
    },

    tabText: {
        fontSize: 16,
        fontWeight: "500",
        color: "#777",
    },

    activeTabText: {
        color: "#000",
        fontWeight: "700",
    },

    closeBtn: {
        alignItems: "flex-end",
        paddingHorizontal: 14,
        paddingBottom: 5,
    },
});