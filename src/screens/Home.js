import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, Alert, ActivityIndicator, ScrollView } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { APIURL } from "../config/config";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { launchImageLibrary } from "react-native-image-picker";
import ReelsTab from "../components/ReelsTab";
import ProductsTab from "../components/ProductsTab";
import MaterialDesignIcons from "react-native-vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { clearUser } from "../redux/userSlice";
import { I18nManager } from "react-native";

export default function Home({ navigation, route }) {
  const [searchValue, setSearchValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const [reels, setReels] = useState([]);
  const [reelsLoading, setReelsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("products");
  const [tabLoading, setTabLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const dispatch = useDispatch();
  const reduxUser = useSelector((state) => state.user.user);
  const user = reduxUser || route.params?.user;


  useEffect(() => {
    if (!user?._id) return;
    fetchUserReels();
  }, [
    user?._id,
    route.params?.refreshProducts
  ]);

  const fetchUserReels = async () => {
    try {
      setReelsLoading(true);

      const res = await fetch(
        `${APIURL}/api/reels?user_id=${user?._id}&is_active=loadall`
      );

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const data = await res.json();

      if (data.success) {
        setReels(data.reels || []);
      }
    } catch (err) {
      console.log(err, "FETCH USER REELS ERROR");
    } finally {
      setReelsLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setTabLoading(true);
    setTimeout(() => {
      setTabLoading(false);
    }, 1000);
  };

  const pickVideo = () => {
    launchImageLibrary(
      {
        mediaType: "video",
      },
      (response) => {
        if (response.didCancel) return;

        if (response.errorCode) {
          Alert.alert(
            "Error",
            response.errorMessage
          );
          return;
        }

        const file = response.assets?.[0];

        if (file) {
          uploadVideo(file);
        }
      }
    );
  };

  const pickProductImage = () => {
    launchImageLibrary(
      {
        mediaType: "photo",
      },
      (response) => {
        if (response.didCancel) return;

        if (response.errorCode) {
          Alert.alert("Error", response.errorMessage);
          return;
        }
        const file = response.assets?.[0];
        if (!file) return;

        if (!file.type?.startsWith("image/")) {
          Alert.alert("Invalid File", "Please select valid image");
          return;
        }

        const width = file.width;
        const height = file.height;

        if (width !== height) {
          Alert.alert("Invalid Image", "Please select 1:1 square ratio image");
          return;
        }
        navigation.navigate("CreateProductScreen", {
          image: file,
        });
      }
    );
  };

  const uploadVideo = async (file) => {
    try {

      setError("");

      if (!file) return;

      // ✅ CHECK VIDEO TYPE
      if (!file.type?.startsWith("video/")) {

        setError("Please upload valid video");

        return;
      }
      setUploading(true);
      setUploadProgress(0);

      // ✅ 1. GET PRESIGNED URL
      const presignedRes = await fetch(
        `${APIURL}/api/upload/reel-video`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            fileName:
              file.fileName || file.name || "video.mp4",

            fileType: file.type,
          }),
        }
      );

      if (!presignedRes.ok) {
        throw new Error(`Request failed with status ${presignedRes.status}`);
      }

      const presignedData = await presignedRes.json();


      if (!presignedRes.ok) {

        throw new Error(
          presignedData.error ||
          "Failed to generate upload URL"
        );
      }

      // ✅ 2. URI TO BLOB
      const videoRes = await fetch(file.uri);

      const blob = await videoRes.blob();

      console.log(blob, "VIDEO BLOB");

      // ✅ 3. UPLOAD TO S3
      await new Promise((resolve, reject) => {

        const xhr = new XMLHttpRequest();

        xhr.open(
          "PUT",
          presignedData.url
        );

        xhr.setRequestHeader(
          "Content-Type",
          file.type
        );

        // ✅ PROGRESS
        xhr.upload.onprogress = (event) => {

          if (event.lengthComputable) {

            const percent = Math.min(
              100,
              Math.round(
                (event.loaded / event.total) * 100
              )
            );

            setUploadProgress(percent);

            console.log(
              percent,
              "UPLOAD PERCENT"
            );
          }
        };

        xhr.onload = () => {

          if (xhr.status === 200) {

            resolve();

          } else {

            reject(
              new Error("Upload failed")
            );
          }
        };

        xhr.onerror = () => {

          reject(
            new Error("Upload failed")
          );
        };

        xhr.send(blob);
      });

      console.log(
        presignedData.fileUrl,
        "FINAL VIDEO URL"
      );

      // ✅ 4. SAVE TO DB
      const reelRes = await fetch(
        `${APIURL}/api/reels`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            user_id: user?._id,

            video_url:
              presignedData.fileUrl,
          }),
        }
      );


      const reelData = await reelRes.json();


      if (!reelRes.ok) {

        throw new Error(
          reelData.message ||
          "Failed to save reel"
        );
      }

      setReels((prev) => [
        reelData.reel,
        ...prev,
      ]);

      Alert.alert(
        "Success",
        "Video uploaded successfully"
      );

    } catch (err) {

      console.log(err);

      setError(
        err.message ||
        "Something went wrong"
      );

      Alert.alert(
        "Error",
        err.message ||
        "Upload failed"
      );

    } finally {

      setUploading(false);

      setUploadProgress(0);
    }
  };

  if (!user) {
    return (
      <View style={styles.errorContainer}>
        <Text>No user data found. Please login again.</Text>
        <TouchableOpacity onPress={() => navigation.replace("Login")}>
          <Text style={{ color: "#2563eb", marginTop: 10 }}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleSearch = async () => {
    if (!searchValue.trim()) {
      Alert.alert("Error", "Enter a client ID or phone number");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `${APIURL}/api/measurement?search_value=${searchValue.trim()}`
      );
      const data = await res.json();

      if (data.success && data.data && data.data.length > 0) {
        navigation.replace("Dashboard", {
          clientData: data.data[0],
          measurementData: data.data,
          user,
        });
      } else {
        navigation.replace("Dashboard", {
          clientData: null,
          measurementData: [],
          user,
        });
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "API Failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              await AsyncStorage.removeItem("user");
              dispatch(clearUser());
              navigation.replace("Login");
            } catch (err) {
              Alert.alert("Error", "Logout failed");
            }
          },
        },
      ]
    );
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

          <TextInput
            placeholder="Search phone / client id"
            style={styles.search}
            value={searchValue}
            onChangeText={setSearchValue}
            keyboardType="numeric"
            returnKeyType="search"
            onSubmitEditing={handleSearch}
            editable={!loading}
          />

          <View style={styles.rightIcons}>
            <TouchableOpacity
              onPress={() => navigation.navigate("AddClient", { user })}
            >
              <MaterialIcons name="person-add" size={26} color="#000" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate("Profile", { user })}
            >
              <Image
                source={{ uri: user?.image_name || "https://i.pravatar.cc/100" }}
                style={styles.profile}
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowMenu(!showMenu)}>
              <MaterialDesignIcons name="dots-vertical" size={26} color="#000" />
            </TouchableOpacity>

          </View>
        </View>

        {showMenu && (
          <View style={styles.menuContainer}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowMenu(false)}>
              <MaterialIcons name="close" size={22} color="#9ca3af" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {

                setShowMenu(false);

                navigation.navigate(
                  "ColorsScreen",
                  {
                    user,
                  }
                );
              }}
            >

              <Text style={styles.menuText}>
                Add Color
              </Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity style={styles.menuItem} onPress={() => {
              setShowMenu(false);
              navigation.navigate(
                "BranchesScreen"
              );
            }}>
              <Text style={styles.menuText}>
                Branch
              </Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity style={styles.menuItem}
              onPress={() =>
                navigation.navigate(
                  "Profile"
                )
              }>
              <Text style={styles.menuText}>
                Settings
              </Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>

              <Text style={styles.logoutText}>
                Logout
              </Text>
            </TouchableOpacity>

          </View>
        )}

        <View style={styles.profileSection}>
          <Image
            source={{ uri: user?.image_name || "https://i.pravatar.cc/100" }}
            style={styles.bigProfile}
          />

          <View style={styles.rightSection}>
            <Text style={styles.username}>{user?.login_name}</Text>

            <View style={styles.statsRow}>

              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{user?.follower_count ?? 0}</Text>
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
              marginTop: 50,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <ActivityIndicator
              size="large"
              color="#2563eb"
            />
          </View>

        ) : activeTab === "reels" ? (

          <ReelsTab
            reels={reels}
            reelsLoading={reelsLoading}
            setReels={setReels}
          />
        ) : (
          <ProductsTab user={user} navigation={navigation} />
        )}

        {uploading && (
          <View style={{ marginTop: 20, alignItems: "center" }}>
            <ActivityIndicator size="large" color="#2563eb" />
            <Text style={{ marginTop: 10, fontSize: 18, fontWeight: "600" }}>
              Uploading {uploadProgress}%
            </Text>
          </View>
        )}
      </ScrollView>

      {activeTab === "reels" ? (
        <TouchableOpacity
          style={styles.cameraBtn}
          onPress={pickVideo}
        >
          <MaterialIcons
            name="photo-camera"
            size={35}
            color="#fff"
          />
        </TouchableOpacity>
      ) : (

        <TouchableOpacity style={styles.productCameraBtn} onPress={pickProductImage}>
          <MaterialIcons name="photo-camera" size={35} color="#fff" />
        </TouchableOpacity>

      )}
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
    marginTop: 10,
    direction: "ltr",
  },

  search: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#fff",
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

  cameraBtn: {
    position: "absolute",
    bottom: 70,
    ...(I18nManager.isRTL
      ? { left: 25 }
      : { right: 25 }),

    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    elevation: 10,
  },

  productCameraBtn: {
    position: "absolute",
    bottom: 70,
    ...(I18nManager.isRTL
      ? { left: 25 }
      : { right: 25 }),

    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    elevation: 10,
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
  menuContainer: {
    position: "absolute",
    top: 70,
    width: 230,
    backgroundColor: "#fff",
    borderRadius: 22,
    paddingTop: 10,
    paddingBottom: 8,
    direction: "ltr",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.15,
    shadowRadius: 10,

    elevation: 12,
    zIndex: 999,
  },

  closeBtn: {
    alignItems: "flex-end",
    paddingHorizontal: 14,
    paddingBottom: 5,
  },

  menuItem: {
    paddingHorizontal: 22,
    paddingVertical: 18,
  },

  menuDivider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginHorizontal: 15,
  },

  menuText: {
    fontSize: 18,
    color: "#111827",
    fontWeight: "500",
  },

  logoutText: {
    fontSize: 18,
    color: "#ef4444",
    fontWeight: "600",
  },
});