import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Image, Alert, ScrollView } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSelector, useDispatch } from "react-redux";
import { clearUser } from "../redux/userSlice";
import { APIURL } from "../config/config";

export default function Profile({ navigation, route }) {
  const dispatch = useDispatch();

  // ✅ Redux first, fallback to route params
  const reduxUser = useSelector((state) => state.user.user);
  const user = reduxUser || route.params?.user;

  const [language, setLanguage] = useState(user?.language_cd || "en");
  const [showPassword, setShowPassword] = useState(false);
  const [showLang, setShowLang] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [loginName, setLoginName] = useState(user?.login_name || "");

  const isArabic = language === "ar";

  const labels = {
    profile: isArabic ? "الملف الشخصي" : "Profile",
    changePassword: isArabic ? "تغيير كلمة المرور" : "Change Password",
    language: isArabic ? "اللغة" : "Language",
    changeLogin: isArabic ? "تغيير اسم تسجيل الدخول" : "Change Login Name",
    logout: isArabic ? "تسجيل الخروج" : "Logout",
    oldPass: isArabic ? "كلمة المرور القديمة" : "Old Password",
    newPass: isArabic ? "كلمة المرور الجديدة" : "New Password",
    confirmPass: isArabic ? "تأكيد كلمة المرور" : "Confirm Password",
    save: isArabic ? "حفظ" : "Save",
    saveLang: isArabic ? "حفظ اللغة" : "Save Language",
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
      user_cd: user.user_cd,
    });
  };

  // 🌐 CHANGE LANGUAGE
  const handleLanguage = () => {
    callApi({
      actioncode: "change_language",
      language_cd: language,
      user_cd: user.user_cd,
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
      user_cd: user.user_cd,
    });
  };

  // 🚪 LOGOUT — clears AsyncStorage + Redux
  const handleLogout = () => {
    Alert.alert(
      isArabic ? "تسجيل الخروج" : "Logout",
      isArabic ? "هل أنت متأكد؟" : "Are you sure you want to logout?",
      [
        { text: isArabic ? "إلغاء" : "Cancel", style: "cancel" },
        {
          text: isArabic ? "خروج" : "Logout",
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
        <Image
          source={{ uri: user?.image_name || "https://i.pravatar.cc/100" }}
          style={styles.avatar}
        />
        <View>
          <Text style={styles.name}>{user?.full_name}</Text>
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
            onPress={() => setLanguage(language === "ar" ? "en" : "ar")}
          >
            <Text>{language === "ar" ? "العربية" : "English"}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={handleLanguage}>
            <Text style={styles.btnText}>{labels.saveLang}</Text>
          </TouchableOpacity>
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