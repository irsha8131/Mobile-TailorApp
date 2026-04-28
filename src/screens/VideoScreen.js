import { useIsFocused } from "@react-navigation/native";
import React, { useRef, useState, useCallback } from "react";
import { View, StyleSheet, FlatList, Dimensions, StatusBar, Text, Image, TouchableOpacity } from "react-native";
import Video from "react-native-video";
import Icon from "react-native-vector-icons/Ionicons";

const { width, height } = Dimensions.get("screen");

const videos = [
  "https://tailor-crm.s3.ap-south-1.amazonaws.com/useruploads/videos/1.mp4",
  "https://tailor-crm.s3.ap-south-1.amazonaws.com/useruploads/videos/2.mp4",
  "https://tailor-crm.s3.ap-south-1.amazonaws.com/useruploads/videos/3.mp4",
  "https://tailor-crm.s3.ap-south-1.amazonaws.com/useruploads/videos/5.mp4",
];

const VideoItem = ({ uri, isActive }) => {
  return (
    <View style={styles.videoContainer}>
      <Video
        source={{ uri }}
        style={styles.video}
        resizeMode="cover"
        repeat={true}
        paused={!isActive}
        controls={false}
      />
      <View style={styles.bottomInfo}>
        <Image
          source={{ uri: "https://i.pravatar.cc/100" }}
          style={styles.bottomProfile}
        />

        <View style={{ marginLeft: 10 }}>
          <Text style={styles.username}>@user_4</Text>
          <Text style={styles.caption}>Sample reel video 4</Text>
        </View>
      </View>

      <View style={styles.rightActions}>
        <View style={styles.iconCircle}>
          <Icon name="heart" size={24} color="#fff" />
        </View>

        <View style={styles.iconCircle}>
          <Icon name="cart" size={24} color="#fff" />
        </View>

        <View style={styles.iconCircle}>
          <Icon name="share-social" size={24} color="#fff" />
        </View>

        <View style={styles.iconCircle}>
          <Icon name="ellipsis-horizontal" size={24} color="#fff" />
        </View>

        <TouchableOpacity style={styles.followBtn}>
          <Text style={styles.followText}>Follow</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const VideoScreen = ({ navigation }) => {
  const isFocused = useIsFocused();
  const [currentIndex, setCurrentIndex] = useState(0);



  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 80,
  };

  const renderItem = useCallback(
    ({ item, index }) => (
      <VideoItem uri={item} isActive={currentIndex === index & isFocused} />
    ),
    [currentIndex, isFocused]
  );

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <View style={styles.header}>
        <Text style={styles.logo}>Orosarto</Text>

        <TouchableOpacity onPress={() => navigation.navigate("Home")}>
          <Image
            source={{ uri: "https://i.pravatar.cc/100" }}
            style={styles.profile}
          />
        </TouchableOpacity>
      </View>

      <FlatList
        data={videos}
        renderItem={renderItem}
        keyExtractor={(_, index) => index.toString()}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={height}
        snapToAlignment="start"
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        bounces={false}
      />
    </View>
  );
};

export default VideoScreen;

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
    width,
    height,
    position: "absolute",
  },

  bottomInfo: {
    position: "absolute",
    bottom: 50,
    left: 15,
    flexDirection: "row",
    alignItems: "center",
  },

  bottomProfile: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },

  username: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },

  caption: {
    color: "#ddd",
    fontSize: 16,
    marginTop: 2,
  },

  rightActions: {
    position: "absolute",
    right: 10,
    bottom: 50,
    alignItems: "center",
  },

  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  followBtn: {
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  followText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },

  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 65,
    backgroundColor: "#000",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    zIndex: 999,
  },

  logo: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },

  profile: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
});