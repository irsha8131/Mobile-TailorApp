import React, { useRef, useState, useCallback } from "react";
import {
    View,
    StyleSheet,
    FlatList,
    Dimensions,
    StatusBar,
    ActivityIndicator,
    Text,
} from "react-native";
import Video, { ResizeMode } from "react-native-video";

const { width, height } = Dimensions.get("window");

const videos = [
    "https://tailor-crm.s3.ap-south-1.amazonaws.com/useruploads/videos/1.mp4",
    "https://tailor-crm.s3.ap-south-1.amazonaws.com/useruploads/videos/2.mp4",
    "https://tailor-crm.s3.ap-south-1.amazonaws.com/useruploads/videos/3.mp4",
    "https://tailor-crm.s3.ap-south-1.amazonaws.com/useruploads/videos/5.mp4",
];

const VideoItem = React.memo(({ uri, isActive, isNext }) => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [ready, setReady] = useState(false);

    if (!isActive && !isNext) {
        return <View style={styles.videoContainer} />;
    }

    return (
        <View style={styles.videoContainer}>
            <Video
                source={{ uri }}
                style={styles.video}
                resizeMode={ResizeMode.COVER}
                repeat={true}
                paused={!isActive}
                controls={false}
                playInBackground={false}
                playWhenInactive={false}
                ignoreSilentSwitch="obey"
                muted={false}
                volume={1.0}
                rate={1.0}
                // ✅ These are the key fixes for black screen in v6
                bufferConfig={{
                    minBufferMs: 2000,
                    maxBufferMs: 10000,
                    bufferForPlaybackMs: 500,
                    bufferForPlaybackAfterRebufferMs: 1000,
                    backBufferDurationMs: 0,
                    cacheSizeMB: 50,
                }}
                onLoad={(data) => {
                    console.log("✅ LOADED:", data);
                    setReady(true);
                    setLoading(false);
                }}
                onError={(e) => {
                    console.log("❌ ERROR:", JSON.stringify(e));
                    setError(JSON.stringify(e));
                    setLoading(false);
                }}
                onBuffer={({ isBuffering }) => {
                    console.log("⏳ BUFFERING:", isBuffering);
                    setLoading(isBuffering);
                }}
            />

            {/* Show loader until video is truly ready */}
            {(!ready || loading) && !error && (
                <View style={styles.overlay}>
                    <ActivityIndicator size="large" color="#fff" />
                </View>
            )}

            {/* Show error message */}
            {error && (
                <View style={styles.overlay}>
                    <Text style={styles.errorText}>❌ Failed to load</Text>
                    <Text style={styles.errorDetail}>{error}</Text>
                </View>
            )}
        </View>
    );
});

const NewVideoFile = () => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const onViewableItemsChanged = useCallback(({ viewableItems }) => {
        if (viewableItems?.length > 0) {
            setCurrentIndex(viewableItems[0].index);
        }
    }, []);

    const viewabilityConfig = useRef({
        itemVisiblePercentThreshold: 80,
    });

    const getItemLayout = useCallback((_, index) => ({
        length: height,
        offset: height * index,
        index,
    }), []);

    const renderItem = useCallback(({ item, index }) => (
        <VideoItem
            uri={item}
            isActive={currentIndex === index}
            isNext={currentIndex + 1 === index}
        />
    ), [currentIndex]);

    return (
        <View style={styles.container}>
            <StatusBar hidden />
            <FlatList
                data={videos}
                renderItem={renderItem}
                keyExtractor={(_, index) => index.toString()}
                pagingEnabled
                snapToInterval={height}
                snapToAlignment="start"
                decelerationRate="fast"
                showsVerticalScrollIndicator={false}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig.current}
                bounces={false}
                overScrollMode="never"
                initialNumToRender={1}
                maxToRenderPerBatch={2}
                windowSize={5}
                removeClippedSubviews={false}
                getItemLayout={getItemLayout}
            />
        </View>
    );
};

export default NewVideoFile;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#000",
    },
    videoContainer: {
        width,
        height,
        backgroundColor: "#000",
    },
    video: {
        position: "absolute",
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
        backgroundColor: "#000",
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.6)",
    },
    errorText: {
        color: "red",
        fontSize: 16,
        fontWeight: "bold",
    },
    errorDetail: {
        color: "#fff",
        fontSize: 10,
        marginTop: 8,
        textAlign: "center",
        paddingHorizontal: 20,
    },
});