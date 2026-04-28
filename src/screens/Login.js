import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";
import { setUser } from "../redux/userSlice";
import { APIURL } from "../config/config";

export default function Login({ navigation }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);


    const [usernameError, setUsernameError] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const dispatch = useDispatch();

    const handleLogin = async () => {
        if (!username || !password) {
            setUsernameError(!username ? "Enter username" : "");
            setPasswordError(!password ? "Enter password" : "");
            return;
        }

        setLoading(true);
        setUsernameError("");
        setPasswordError("");

        try {
            const res = await fetch(`${APIURL}/api/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            const data = await res.json();

            if (data.success) {
                await AsyncStorage.setItem("user", JSON.stringify(data.user));
                dispatch(setUser(data.user));
                navigation.replace("Home", { user: data.user });
                // navigation.replace("NewVideoFile", { user: data.user });

            } else {
                const msg = data.message?.toLowerCase();


                if (msg?.includes("user")) {
                    setUsernameError(data.message);
                } else if (msg?.includes("password")) {
                    setPasswordError(data.message);
                } else {
                    setPasswordError(data.message || "Login failed");
                }
            }
        } catch (err) {
            setPasswordError("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.card}>

                <Text style={styles.title}>Login</Text>

                <Text style={styles.label}>Username</Text>
                <TextInput
                    style={[
                        styles.input,
                        usernameError ? styles.inputError : null,
                    ]}
                    placeholder="Enter username"
                    value={username}
                    onChangeText={(text) => {
                        setUsername(text);
                        setUsernameError("");
                    }}
                    autoCapitalize="none"
                />
                {usernameError ? (
                    <Text style={styles.errorText}>{usernameError}</Text>
                ) : null}


                <Text style={styles.label}>Password</Text>
                <TextInput
                    style={[
                        styles.input,
                        passwordError ? styles.inputError : null,
                    ]}
                    placeholder="Enter password"
                    secureTextEntry
                    value={password}
                    onChangeText={(text) => {
                        setPassword(text);
                        setPasswordError("");
                    }}
                />
                {passwordError ? (
                    <Text style={styles.errorText}>{passwordError}</Text>
                ) : null}

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.btnText}>Login</Text>
                    )}
                </TouchableOpacity>

                {/* 🔥 REGISTER */}
                <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                    <Text style={styles.link}>Don't have account? Register</Text>
                </TouchableOpacity>

            </View>
        </View>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f3f4f6",
        justifyContent: "center",
        padding: 20,
    },

    card: {
        backgroundColor: "#fff",
        padding: 20,
        borderRadius: 15,
        elevation: 5,
    },

    title: {
        fontSize: 26,
        fontWeight: "bold",
        marginBottom: 5,
    },

    subtitle: {
        color: "gray",
        marginBottom: 20,
    },

    label: {
        marginBottom: 5,
        fontWeight: "600",
    },

    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        padding: 12,
        borderRadius: 10,
        marginBottom: 10,
        backgroundColor: "#fff",
    },

    inputError: {
        borderColor: "red",
    },

    errorText: {
        color: "red",
        fontSize: 12,
        marginBottom: 10,
        marginLeft: 5,
    },

    button: {
        backgroundColor: "#2563eb",
        padding: 15,
        borderRadius: 10,
        marginTop: 10,
    },

    buttonDisabled: {
        opacity: 0.7,
    },

    btnText: {
        color: "#fff",
        textAlign: "center",
        fontWeight: "bold",
    },

    link: {
        textAlign: "center",
        marginTop: 15,
        color: "#2563eb",
    },
});