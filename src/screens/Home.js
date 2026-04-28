import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, Alert, ActivityIndicator, ScrollView } from "react-native";
import { useSelector } from "react-redux";
import { APIURL } from "../config/config";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

export default function Home({ navigation, route }) {
  const [searchValue, setSearchValue] = useState("");
  const [loading, setLoading] = useState(false);

  const reduxUser = useSelector((state) => state.user.user);
  const user = reduxUser || route.params?.user;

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

  return (

    <View style={{ flex: 1 }}>
      {loading && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color="#000" />
          <Text style={styles.loadingText}>...loading</Text>
        </View>
      )}
      <ScrollView style={styles.container}>
        {/* {loading && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color="#000" />
        </View>
      )} */}

        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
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
          </View>
        </View>

        <View style={styles.profileSection}>
          <Image
            source={{ uri: user?.image_name || "https://i.pravatar.cc/100" }}
            style={styles.bigProfile}
          />

          <View style={styles.rightSection}>
            <Text style={styles.username}>blue</Text>

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>4</Text>
                <Text style={styles.statLabel}>Posts</Text>
              </View>

              <View style={styles.statBox}>
                <Text style={styles.statNumber}>1.2K</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>

              <View style={styles.statBox}>
                <Text style={styles.statNumber}>2</Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>
            </View>
          </View>
        </View>

        <Text style={styles.nameText}>Fadel Bohamad</Text>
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
    marginTop: 10,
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

  nameText: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 15,
    marginLeft: 5,
    color: "#000",
  },
});