import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Image, Alert, ScrollView, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSelector, useDispatch } from "react-redux";
import { clearUser } from "../redux/userSlice";
import { APIURL } from "../config/config";
import { launchImageLibrary } from "react-native-image-picker";
import { pick, types } from "@react-native-documents/picker";
import { supabase } from "../config/supabase";


export default function Profile({ navigation, route }) {
  const dispatch = useDispatch();

  const reduxUser = useSelector((state) => state.user.user);
  const user = reduxUser || route.params?.user;
  const isVendorRegistered = user?.user_type_cd === 1;

  const [language, setLanguage] = useState(user?.language_cd || "en");
  const [showPassword, setShowPassword] = useState(false);
  const [showLang, setShowLang] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [loginName, setLoginName] = useState(user?.login_name || "");
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(user?.image_name || "");

  const [shopName, setShopName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [ibanNo, setIbanNo] = useState("");

  const [ibanAttachment, setIbanAttachment] = useState("");
  const [commercialAttachment, setCommercialAttachment] = useState("");
  const [showVendor, setShowVendor] = useState(false);



  const isArabic = language === "ar";

  const labels = {
    profile: "Profile",
    changePassword: "تغيير كلمة المرور",
    language: "اللغة",
    changeLogin: "تغيير اسم تسجيل الدخول",
    logout: "تسجيل الخروج",
    oldPass: "Old Password",
    newPass: "New Password",
    confirmPass: "Confirm Password",
    save: "Save",
    saveLang: "Save Language",
  };

  const callApi = async (body) => {
    try {
      const res = await fetch(
        `${APIURL}/api/user-action`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body),
        }
      );
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      const data = await res.json();
      Alert.alert("Success", data.message);
    } catch (err) {
      Alert.alert("Error", "API error");
    }
  };

  // 🔐 CHANGE PASSWORD
  const handleChangePassword = () => {
    if (!oldPass || !newPass || !confirmPass) {
      Alert.alert("Error", "Fill all fields");
      return;
    }
    if (newPass !== confirmPass) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }
    callApi({
      actioncode: "change_password",
      language_cd: language,
      old_password: oldPass,
      password_id: newPass,
      user_cd: user._id,
    });
  };

  // 🌐 CHANGE LANGUAGE
  const handleLanguage = () => {
    callApi({
      actioncode: "change_language",
      language_cd: language,
      user_cd: user._id,
    });
  };

  // 👤 CHANGE LOGIN NAME
  const handleLoginName = () => {
    if (!loginName) {
      Alert.alert("Error", "Enter login name");
      return;
    }
    callApi({
      actioncode: "change_login_name",
      language_cd: language,
      login_name: loginName,
      user_cd: user._id,
    });
  };

  // 🚪 LOGOUT — clears AsyncStorage + Redux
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

  const pickImage = async () => {
    launchImageLibrary(
      {
        mediaType: "photo",
        quality: 0.8,
      },
      async (response) => {
        if (response.didCancel) return;

        if (response.errorCode) {
          Alert.alert("Error", response.errorMessage);
          return;
        }

        const file = response.assets?.[0];

        if (!file) return;

        uploadToS3AndSave(file);
      }
    );
  };

  const uploadToS3AndSave = async (file) => {
    console.log(file, "SELECTED FILE");
    try {
      setLoading(true);

      // 🔥 1. GET PRESIGNED URL
      const res = await fetch(
        `${APIURL}/api/upload-url`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fileName: file.fileName,
            fileType: file.type,
          }),
        }
      );

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const { url, key } = await res.json();

      // 🔥 2. URI → BLOB
      const imageRes = await fetch(file.uri);
      const blob = await imageRes.blob();
      console.log(blob, "BLOB");

      // 🔥 3. UPLOAD TO S3
      const uploadRes = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: blob,
      });
      console.log(uploadRes, "UPLOAD RESPONSE");

      if (!uploadRes.ok) {
        throw new Error("Upload failed");
      }

      // 🔥 4. FINAL IMAGE URL
      const uploadedUrl =
        `https://tailor-crm.s3.ap-south-1.amazonaws.com/${key}`;
      console.log(uploadedUrl, "UPLOADED URL");

      // 🔥 5. UPDATE IMAGE UI
      setImage(uploadedUrl);

      // 🔥 6. SAVE TO DB
      const saveRes = await fetch(
        `${APIURL}/api/user-action`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            actioncode: "change_image",
            user_id: user._id,
            image_url: uploadedUrl,
          }),
        }
      );

      if (!saveRes.ok) {
        throw new Error(`Request failed with status ${saveRes.status}`);
      }

      const data = await saveRes.json();
      console.log(data, "DB SAVE RESPONSE");

      if (!data.success) {
        throw new Error("DB save failed");
      }

      Alert.alert("Success", "Image updated");

    } catch (err) {
      console.log(err);

      Alert.alert("Error", "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const uploadFile = async () => {
    try {
      const [file] = await pick({
        type: [types.allFiles],
      });

      if (!file) return null;

      const res = await fetch(`${APIURL}/api/upload-url`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileName: file.name,
          fileType: file.type,
        }),
      });

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const data = await res.json();

      const fileRes = await fetch(file.uri);
      const blob = await fileRes.blob();

      const uploadRes = await fetch(data.url, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: blob,
      });

      if (!uploadRes.ok) {
        throw new Error("Upload failed");
      }

      return `https://tailor-crm.s3.ap-south-1.amazonaws.com/${data.key}`;
    } catch (error) {
      // user cancelled the picker — not a real error
      if (pick.isCancel && pick.isCancel(error)) {
        return null;
      }
      console.log(error);
      Alert.alert("Error", "File upload failed");
      return null;
    }
  };


  const handleIbanFile = async () => {
    setLoading(true);
    const url = await uploadFile();
    setLoading(false);

    if (url) {
      setIbanAttachment(url);
      Alert.alert("Success", "IBAN attachment uploaded successfully");
    }
  };

  // 📄 COMMERCIAL REGISTRATION FILE
  const handleCommercialFile = async () => {
    setLoading(true);
    const url = await uploadFile();
    setLoading(false);

    if (url) {
      setCommercialAttachment(url);
      Alert.alert("Success", "Commercial registration uploaded successfully");
    }
  };


  const handleRegisterStore = async () => {
    if (!shopName || !email || !mobile || !address || !ibanNo || !ibanAttachment || !commercialAttachment) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    try {
      setLoading(true);

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;

      if (!token) {
        Alert.alert("Error", "Access token not found");
        return;
      }

      const payload = {
        actioncode: "register_store",
        shop_name: shopName,
        email,
        mobile,
        address,
        iban_no: ibanNo,
        iban_attachment: ibanAttachment,
        commercial_attachment: commercialAttachment,
        user_id: user._id,
      };

      console.log(payload);

      const response = await fetch(
        `${APIURL}/api/user-action`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const json = await response.json();

      console.log(json);

      if (json.success) {
        Alert.alert(
          "Success",
          "Vendor Registered Successfully"
        );

        navigation.goBack();
      } else {
        Alert.alert(
          "Error",
          json.message || "Registration Failed"
        );
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Something went wrong");
    } finally {
      setLoading(false);
    }
  };


  if (!user) {
    return (
      <View style={styles.errorContainer}>
        <Text>No user data. Please login again.</Text>
        <TouchableOpacity onPress={() => navigation.replace("Login")}>
          <Text style={{ color: "#2563eb", marginTop: 10 }}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>{labels.profile}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 18 }}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* USER INFO */}
      <View style={styles.userRow}>
        <TouchableOpacity onPress={pickImage}>

          {loading ? (
            <View style={styles.loaderBox}>
              <ActivityIndicator size="small" color="#2563eb" />
            </View>
          ) : (
            <Image
              source={{
                uri: image || "https://i.pravatar.cc/100",
              }}
              style={styles.avatar}
            />
          )}

        </TouchableOpacity>
        <View>
          <Text style={styles.name}>{user?.login_name?.toUpperCase()}</Text>
          <Text style={styles.role}>Owner</Text>
        </View>
      </View>

      {/* CHANGE PASSWORD */}
      <TouchableOpacity
        style={styles.card}
        onPress={() => setShowPassword(!showPassword)}
      >
        <Text>{labels.changePassword}</Text>
      </TouchableOpacity>

      {showPassword && (
        <>
          <TextInput
            placeholder={labels.oldPass}
            style={styles.input}
            secureTextEntry
            onChangeText={setOldPass}
          />
          <TextInput
            placeholder={labels.newPass}
            style={styles.input}
            secureTextEntry
            onChangeText={setNewPass}
          />
          <TextInput
            placeholder={labels.confirmPass}
            style={styles.input}
            secureTextEntry
            onChangeText={setConfirmPass}
          />
          <TouchableOpacity style={styles.button} onPress={handleChangePassword}>
            <Text style={styles.btnText}>{labels.changePassword}</Text>
          </TouchableOpacity>
        </>
      )}

      {/* CHANGE LANGUAGE */}
      {/* <TouchableOpacity
        style={styles.card}
        onPress={() => setShowLang(!showLang)}
      >
        <Text>{labels.language}</Text>
      </TouchableOpacity> */}

      {isVendorRegistered ? (
        <>
          <TouchableOpacity
            style={styles.card}
            onPress={() => setShowVendor(!showVendor)}
          >
            <Text>Register as Vendor</Text>
          </TouchableOpacity>

          {showVendor && (
            <>
              <TextInput
                placeholder="Shop Name"
                style={styles.input}
                value={shopName}
                onChangeText={setShopName}
              />

              <TextInput
                placeholder="Email"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
              />

              <TextInput
                placeholder="Mobile"
                style={styles.input}
                value={mobile}
                onChangeText={setMobile}
              />

              <TextInput
                placeholder="Address"
                style={styles.input}
                value={address}
                onChangeText={setAddress}
                multiline
              />

              <TextInput
                placeholder="IBAN Number"
                style={styles.input}
                value={ibanNo}
                onChangeText={setIbanNo}
              />

              <TouchableOpacity
                style={styles.card}
                onPress={handleIbanFile}
              >
                <Text>
                  {ibanAttachment
                    ? "IBAN File Selected"
                    : "Upload IBAN Attachment"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.card}
                onPress={handleCommercialFile}
              >
                <Text>
                  {commercialAttachment
                    ? "Commercial File Selected"
                    : "Upload Commercial Registration"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.button}
                onPress={handleRegisterStore}
              >
                <Text style={styles.btnText}>
                  Register Store
                </Text>
              </TouchableOpacity>
            </>
          )}
        </>
      ) : (
        <>
          <TouchableOpacity
            style={styles.card}
            onPress={() => setShowLang(!showLang)}
          >
            <Text>{labels.language}</Text>
          </TouchableOpacity>

          {showLang && (
            <>
              <TouchableOpacity
                style={styles.input}
                onPress={() => setShowDropdown(!showDropdown)}
              >
                <Text>
                  {language === "ar" ? "العربية" : "English"}
                </Text>
              </TouchableOpacity>

              {showDropdown && (
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: "#ccc",
                    borderRadius: 6,
                  }}
                >
                  <TouchableOpacity
                    style={{ padding: 12 }}
                    onPress={() => {
                      setLanguage("en");
                      setShowDropdown(false);
                    }}
                  >
                    <Text>English</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={{
                      padding: 12,
                      backgroundColor: "#eee",
                    }}
                    onPress={() => {
                      setLanguage("ar");
                      setShowDropdown(false);
                    }}
                  >
                    <Text>العربية</Text>
                  </TouchableOpacity>
                </View>
              )}

              <TouchableOpacity
                style={styles.button}
                onPress={handleLanguage}
              >
                <Text style={styles.btnText}>
                  {labels.saveLang}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </>
      )}

      {/* CHANGE LOGIN NAME */}
      <TouchableOpacity
        style={styles.card}
        onPress={() => setShowLogin(!showLogin)}
      >
        <Text>{labels.changeLogin}</Text>
      </TouchableOpacity>

      {showLogin && (
        <>
          <TextInput
            placeholder="New Login Name"
            style={styles.input}
            value={loginName}
            onChangeText={setLoginName}
          />
          <TouchableOpacity style={styles.button} onPress={handleLoginName}>
            <Text style={styles.btnText}>{labels.save}</Text>
          </TouchableOpacity>
        </>
      )}

      {/* LOGOUT */}
      <TouchableOpacity style={styles.logoutCard} onPress={handleLogout}>
        <Text style={styles.logoutText}>{labels.logout}</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: "#f3f4f6",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    marginTop: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 10,
  },
  loaderBox: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: "#e5e7eb",
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
  },
  role: {
    color: "gray",
  },
  card: {
    backgroundColor: "#e5e7eb",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  logoutCard: {
    backgroundColor: "#fee2e2",
    padding: 15,
    borderRadius: 12,
    marginBottom: 30,
    alignItems: "center",
  },
  logoutText: {
    color: "red",
    fontWeight: "bold",
    fontSize: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 10,
    marginBottom: 15,
  },
  btnText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
});