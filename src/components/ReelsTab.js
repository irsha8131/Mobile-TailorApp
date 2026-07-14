import React from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet, Dimensions, Alert } from "react-native";
import Video from "react-native-video";
import { APIURL } from "../config/config";

const screenWidth = Dimensions.get("window").width;
const itemWidth = screenWidth / 3;

export default function ReelsTab({ reels, reelsLoading, setReels }) {

    const togglePublishStatus =
        async (reel) => {

            try {

                const payload = {
                    reel_id: reel?._id,
                    is_active: !reel?.is_active,
                };

                console.log(
                    payload,
                    "PUBLISH PAYLOAD"
                );

                const res = await fetch(`${APIURL}/api/reels/publish`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload),
                });

                if (!res.ok) {
                    throw new Error(`Request failed with status ${res.status}`);
                }

                const data = await res.json();
                
                if (data.success) {
                    setReels((prev) =>
                        prev.map((item) =>
                            item._id === reel._id ? {
                                ...item, is_active: !item.is_active,
                            } : item)
                    );
                }
            } catch (err) {
                console.log(err);
            }
        };

    if (reelsLoading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    if (!reelsLoading && reels.length === 0) {

        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                    No reels uploaded yet
                </Text>
            </View>
        );
    }

    return (

        <FlatList
            data={reels}
            numColumns={3}
            keyExtractor={(item) =>
                item._id
            }
            scrollEnabled={false}
            contentContainerStyle={{
                marginTop: 5,
            }}
            renderItem={({ item }) => (

                <TouchableOpacity style={styles.reelBox}>

                    <Video
                        source={{
                            uri: item?.video_url,
                        }}
                        style={styles.reelVideo}
                        resizeMode="contain"
                        paused={true}
                        muted={true}
                        controls={false}
                    />

                    <TouchableOpacity style={styles.publishBtn}
                        onPress={() =>
                            togglePublishStatus(item)
                        }>

                        <Text style={styles.publishText}>
                            {item?.is_active
                                ? "UnPublish"
                                : "Publish"}
                        </Text>
                    </TouchableOpacity>
                </TouchableOpacity>
            )}
        />
    );
}

const styles = StyleSheet.create({

    loader: {
        marginTop: 50,
        justifyContent:
            "center",
        alignItems: "center",
    },

    reelBox: {
        width: itemWidth,
        height: itemWidth * 1.77,
        padding: 1,
        position: "relative",
    },

    reelVideo: {
        width: "100%",
        height: "100%",
        backgroundColor: "#000",
    },

    publishBtn: {
        position: "absolute",
        bottom: 10,
        alignSelf: "center",
        backgroundColor: "#fff",
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
    },

    publishText: {
        color: "#000",
        fontSize: 12,
        fontWeight: "700",
    },

    emptyContainer: {
        marginTop: 50,
        justifyContent:
            "center",
        alignItems: "center",
    },

    emptyText: {
        fontSize: 18,
        color: "#94a3b8",
        fontWeight: "500",
    },
});