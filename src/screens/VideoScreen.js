import { useIsFocused, useFocusEffect } from "@react-navigation/native";
import React, { useRef, useState, useEffect } from "react";
import { View, StyleSheet, FlatList, Dimensions, StatusBar, Text, Image, TouchableOpacity, TextInput, ActivityIndicator, Alert } from "react-native";
import Video from "react-native-video";
import Icon from "react-native-vector-icons/Ionicons";
import { APIURL } from "../config/config";
import { useSelector } from "react-redux";

const { width, height } = Dimensions.get("screen");



const VideoItem = ({ item, isActive, navigation, setShowSearch, handleFollow, followingUsers, user }) => {
  return (
    <View style={styles.videoContainer}>
      <Video
        source={{ uri: item.video_url }}
        style={styles.video}
        resizeMode="contain"
        repeat={true}
        paused={!isActive}
        controls={false}
        playInBackground={false}
        playWhenInactive={false}
        maxBitRate={1000000}
      />

      <View style={styles.bottomInfo}>
        <TouchableOpacity
          onPress={() => navigation.navigate("UserHomePage", {
            login_name: item?.user_id?.login_name,
          })}
        >

          <Image
            source={{
              uri:
                item?.user_id?.image_name ||
                "https://i.pravatar.cc/100",
            }}
            style={styles.bottomProfile}
          />
        </TouchableOpacity>

        <View style={{ marginLeft: 10 }}>
          <Text style={styles.username}>
            @{item?.user_id?.login_name}
          </Text>
          <Text style={styles.caption}>
            {item?.caption || "No Caption"}
          </Text>
        </View>
      </View>

      <View style={styles.rightActions}>

        <View style={styles.iconCircle}>
          <Icon name="share-social" size={24} color="#fff" />
        </View>

        <View style={styles.iconCircle}>
          <Icon name="ellipsis-horizontal" size={24} color="#fff" />
        </View>

        <TouchableOpacity style={styles.followBtn} onPress={() => {
          if (item?.user_id?._id !== user?._id) {
            handleFollow(item?.user_id?._id);
          }
        }}>
          <Text style={styles.followText}>
            {followingUsers[item?.user_id?._id] ? "Following" : "Follow"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const VideoScreen = ({ navigation }) => {
  const isFocused = useIsFocused();
  const timeoutRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedGender, setSelectedGender] = useState("");
  const [productResults, setProductResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [countries, setCountries] = useState([]);
  const [reels, setReels] = useState([]);
  const [reelsLoading, setReelsLoading] = useState(true);
  const reduxUser = useSelector((state) => state.user.user);
  const user = reduxUser;
  const [followingUsers, setFollowingUsers] = useState({});
  const [products, setProducts] = useState([]);



  const searchProducts = (text = searchText, genderValue = selectedGender) => {

    setSearchText(text);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(async () => {

      try {

        let query = [];

        // FABRIC TYPE
        if (text.trim()) {
          query.push(
            `fabric_type=${text}`
          );
        }

        // GENDER
        if (genderValue) {
          query.push(
            `gender=${genderValue}`
          );
        }

        // NOTHING SELECTED
        if (query.length === 0) {
          setProductResults([]);
          return;
        }

        setLoading(true);

        const url =
          `${APIURL}/api/product-search?${query.join("&")}`;

        console.log(url, "SEARCH API");

        const response = await fetch(url);

        const json = await response.json();

        if (json.success) {
          setProductResults(
            json.products || []
          );
        }

      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }

    }, 500);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (countries.length > 0) {
      setSelectedCountry(countries[0].description);
    }
  }, [countries]);

  const fetchCountries = async () => {
    try {
      const response = await fetch(
        `${APIURL}/api/countries?lang=ar`
      );

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const json = await response.json();

      if (json.success) {
        setCountries(json.data);
      }
    } catch (error) {
      console.log("Country API error:", error);
    }
  };

  useEffect(() => {
    fetchCountries();
    fetchReels();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      fetchProducts();
    }, [])
  );

  const fetchReels = async () => {
    try {
      setReelsLoading(true);

      const response = await fetch(`${APIURL}/api/reels`);

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const json = await response.json();

      if (json.success) {
        setReels(json.reels);
      }

    } catch (error) {
      console.log("Reels API error:", error);
    } finally {
      setReelsLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch(
        `${APIURL}/api/product`
      );

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const json = await response.json();

      if (json.success) {
        setProducts(json.products || []);
      }
    } catch (error) {
      console.log("Product API error:", error);
    }
  };

  const handleFollow = async (following_id) => {

    // ✅ CHECK LOGIN
    if (!user?._id) {
      Alert.alert("Error", "Please login to follow");
      return;
    }

    // ✅ PREVENT SELF FOLLOW
    if (following_id === user?._id) {
      return;
    }

    // ✅ STORE CURRENT STATE
    const currentState =
      followingUsers[following_id] || false;

    // ✅ INSTANT UI UPDATE
    setFollowingUsers((prev) => ({
      ...prev,
      [following_id]: !currentState,
    }));

    try {
      console.log(following_id, "FOLLOWING ID");

      // ✅ API CALL
      const res = await fetch(`${APIURL}/api/follow`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            follower_id: user?._id,
            following_id,
          }),
        }
      );

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const data = await res.json();
      console.log(data, "FOLLOW RESPONSE");

      // ✅ API ERROR
      if (!res.ok || !data.success) {

        // ❌ REVERT UI
        setFollowingUsers((prev) => ({
          ...prev,
          [following_id]: currentState,
        }));
        Alert.alert("Error", data.message || "Something went wrong");
        return;
      }
    } catch (err) {
      console.log(err);

      // ❌ REVERT UI
      setFollowingUsers((prev) => ({
        ...prev,
        [following_id]: currentState,
      }));
      Alert.alert("Error", "Something went wrong");
    }
  };


  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 80,
  };

  const finalData = [
    ...reels,
    {
      type: "products",
      _id: "products-section",
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <View style={styles.header}>
        <View style={styles.topActionContainer}>

          <TouchableOpacity style={styles.topIcon} onPress={() => setShowSearch(true)}>
            <Icon name="search" size={22} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.topIcon}
            onPress={() =>
              navigation.navigate("CartScreen", { user })
            }
          >

            <Icon
              name="cart-outline"
              size={22}
              color="#fff"
            />

            {user?.cart_count > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {user?.cart_count}
                </Text>
              </View>
            )}

          </TouchableOpacity>

          <TouchableOpacity
            style={styles.topIcon}
            onPress={() =>
              navigation.navigate("WishlistScreen", { user })
            }
          >

            <Icon
              name="heart"
              size={22}
              color="#fff"
            />

            {user?.wishlist_count > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {user?.wishlist_count}
                </Text>
              </View>
            )}

          </TouchableOpacity>

        </View>

        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity
            onPress={() => {
              if (countries.length > 0) {
                setShowCountryDropdown(!showCountryDropdown);
              }
            }}
            style={styles.dropdownBtn}
          >
            <Text style={styles.dropdownText}>
              {selectedCountry}
            </Text>
            <Icon name="chevron-down" size={16} color="#fff" />
          </TouchableOpacity>

          {/* <TouchableOpacity onPress={() => navigation.navigate("Home")}>
            <Image
              source={{
                uri:
                  user?.image_name ||
                  "https://i.pravatar.cc/100",
              }}
              style={styles.profile}
            />
          </TouchableOpacity> */}
          {user?._id ? (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("Home")
              }
            >
              <Image
                source={{
                  uri:
                    user?.image_name ||
                    "https://i.pravatar.cc/100",
                }}
                style={styles.profile}
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.loginBtn}
              onPress={() =>
                navigation.navigate("Login")
              }
            >
              <Text style={styles.loginText}>
                Login
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {showCountryDropdown && (
        <View style={styles.dropdownMenu}>
          {countries.length === 0 ? (
            <Text style={{ color: "#fff", padding: 10 }}>
              No countries
            </Text>
          ) : (
            countries.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.dropdownItem}
                onPress={() => {
                  setSelectedCountry(item.description);
                  setShowCountryDropdown(false);
                }}
              >
                <Text style={styles.dropdownItemText}>
                  {item.description}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      )}



      {reelsLoading ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#000",
          }}
        >
          <ActivityIndicator size="large" color="#fff" />
        </View>
      ) : (
        <FlatList
          data={finalData}
          renderItem={({ item, index }) => {
            if (item.type === "products") {
              return (
                <View style={styles.productSection}>
                  <FlatList
                    data={products}
                    contentContainerStyle={styles.productsList}
                    scrollEnabled={false}
                    keyExtractor={(product) =>
                      product._id
                    }
                    renderItem={({ item: product }) => (
                      <TouchableOpacity
                        style={styles.productCard}
                        onPress={() =>
                          navigation.navigate(
                            "ViewProductScreen",
                            {
                              productId: product?._id,
                              user,
                            }
                          )
                        }
                      >
                        <View style={styles.imageContainer}>
                          {product?.thumbnail ? (
                            <Image
                              source={{
                                uri: product?.thumbnail,
                              }}
                              style={styles.productImage}
                              resizeMode="cover"
                            />

                          ) : (

                            <View style={styles.emptyImage} />

                          )}

                        </View>

                        <View style={styles.productInfo}>

                          <Text style={styles.userName}>
                            {product?.shop_id?.shop_name}
                          </Text>

                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>

                            <Text numberOfLines={1} style={styles.fabrictypetext}>
                              {product?.fabric_type}
                            </Text>

                            <Text style={styles.colorText}>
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
                      </TouchableOpacity>
                    )}
                  />

                </View>
              );
            }

            // REELS
            return (

              <VideoItem
                item={item}
                isActive={
                  currentIndex === index &&
                  isFocused &&
                  !showSearch &&
                  item?.video_url
                }
                setShowSearch={setShowSearch}
                handleFollow={handleFollow}
                followingUsers={followingUsers}
                user={user}
                navigation={navigation}
              />
            );
          }}
          keyExtractor={(_, index) => index.toString()}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          snapToInterval={height}
          snapToAlignment="start"
          decelerationRate="fast"
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          bounces={false}
          initialNumToRender={1}
          maxToRenderPerBatch={1}
          windowSize={2}
          removeClippedSubviews={false}
        />
      )}

      {showSearch && (
        <View style={styles.searchOverlay}>
          <View style={styles.searchHeader}>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >

              <TextInput
                placeholder="Fabric Type (Cotton, Linen...)"
                placeholderTextColor="#777"
                style={styles.searchInput}
                value={searchText}
                onChangeText={(text) =>
                  searchProducts(text)
                }
              />

              <TouchableOpacity
                onPress={() => {
                  setShowSearch(false);
                  setSearchText("");
                  setProductResults([]);
                  setSelectedGender("");
                }}
              >
                <Icon
                  name="close"
                  size={35}
                  color="#fff"
                />
              </TouchableOpacity>

            </View>

            <View style={styles.genderContainer}>

              <TouchableOpacity
                style={styles.customDropdown}
                onPress={() =>
                  setShowGenderDropdown(!showGenderDropdown)
                }
              >

                <Text style={styles.customDropdownText}>
                  {selectedGender
                    ? selectedGender
                    : "Select Gender"}
                </Text>

                <Icon
                  name={
                    showGenderDropdown
                      ? "chevron-up"
                      : "chevron-down"
                  }
                  size={20}
                  color="#000"
                />

              </TouchableOpacity>

              {showGenderDropdown && (

                <View style={styles.dropdownList}>

                  {[
                    "male",
                    "female",
                    "unisex",
                  ].map((item, index) => (

                    <TouchableOpacity
                      key={index}
                      style={styles.dropdownOption}
                      onPress={() => {

                        setSelectedGender(item);

                        searchProducts(
                          searchText,
                          item
                        );

                        setShowGenderDropdown(false);

                      }}
                    >

                      <Text style={styles.dropdownOptionText}>
                        {item}
                      </Text>

                    </TouchableOpacity>

                  ))}

                </View>

              )}

            </View>

          </View>

          {loading ? (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
              <ActivityIndicator size="large" color="#fff" />
            </View>
          ) : (
            <FlatList
              data={productResults}
              keyExtractor={(item) => item._id}
              renderItem={({ item }) => {
                return (
                  <TouchableOpacity
                    style={styles.resultItem}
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
                      style={styles.resultImage}
                    />

                    <View style={{ marginLeft: 12, flex: 1 }}>

                      <Text style={styles.resultName}>
                        {item?.fabric_type || "No Fabric"}
                      </Text>

                      <Text style={styles.resultSub}>
                        Cotton: {item?.cotton_percentage || 0}%
                      </Text>

                    </View>

                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      )}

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
    width: "100%",
    height: "100%",
    position: "absolute",
  },

  topActionContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    direction: "ltr",
  },

  topIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 5,
  },

  searchIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0,0,0,0.78)",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
    right: 5,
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
    direction: "ltr",
  },

  dropdownBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 10,
  },

  dropdownText: {
    color: "#fff",
    marginRight: 3,
    fontSize: 15,
    fontWeight: '600'
  },

  dropdownMenu: {
    position: "absolute",
    top: 65,
    right: 180,
    backgroundColor: "#111",
    borderRadius: 8,
    paddingVertical: 5,
    zIndex: 1000,
  },

  dropdownItem: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },

  dropdownItemText: {
    color: "#fff",
    fontSize: 15,
  },

  badge: {
    position: "absolute",
    top: 2,
    right: 0,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "red",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },

  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },

  searchOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.92)",
    zIndex: 9999,
  },

  resultItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    backgroundColor: "#222",
    marginHorizontal: 15,
    marginTop: 18,
    borderRadius: 14,
  },

  resultImage: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },

  resultName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

  resultSub: {
    color: "#aaa",
    fontSize: 14,
  },

  searchHeader: {
    marginTop: 40,
    paddingHorizontal: 15,
  },

  searchInput: {
    flex: 1,
    height: 55,
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    marginRight: 10,
    textAlign: "right",
    writingDirection: "rtl",
  },

  logo: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },

  profile: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: "#fff",
  },

  loginBtn: {
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },

  loginText: {
    color: "#000",
    fontSize: 14,
    fontWeight: "700",
  },

  productSection: {
    backgroundColor: "#fff",
    paddingTop: 80,
    minHeight: height,
  },

  productTopBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    marginBottom: 15,
  },

  productActions: {
    flexDirection: "row",
    alignItems: "center",
  },

  productActionContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 40,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingVertical: 6,
    paddingHorizontal: 8,
  },

  reelsBtn: {
    backgroundColor: "#000",
    paddingHorizontal: 18,
    height: 38,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },

  reelsText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  productTopIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 4,
  },

  productSearchIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },

  productHeading: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000",
    paddingHorizontal: 15,
  },

  productSub: {
    fontSize: 18,
    color: "#94a3b8",
    paddingHorizontal: 15,
    marginTop: 2,
    marginBottom: 15,
  },

  productCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginBottom: 1,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },

  imageContainer: {
    width: 140,
    height: 140,
    backgroundColor: "#f3f4f6",
    overflow: "hidden",
  },

  productImage: {
    width: "100%",
    height: "100%",
  },

  emptyImage: {
    flex: 1,
    backgroundColor: "#e5e7eb",
  },

  productInfo: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
    justifyContent: "flex-start",
    gap: 15
  },

  emptyUserImage: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#e5e7eb",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 6,
  },

  userName: {
    fontSize: 13,
    color: "#64748b",
  },

  fabrictypetext: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    marginBottom: 4,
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
  productsList: {
    paddingBottom: 120,
  },
  genderContainer: {
    marginTop: 14,
    zIndex: 9999,
  },

  resultPrice: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 8,
  },

  customDropdown: {
    height: 55,
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  customDropdownText: {
    color: "#000",
    fontSize: 16,
  },

  dropdownList: {
    position: "absolute",
    top: 62,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 14,
    overflow: "hidden",
    zIndex: 9999,
    elevation: 10,
  },

  dropdownOption: {
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  dropdownOptionText: {
    color: "#000",
    fontSize: 15,
  },
});