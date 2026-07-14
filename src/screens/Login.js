import React, { useState } from "react";
import {
    View,
    Text,
    Alert,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";
import { setUser } from "../redux/userSlice";
import { supabase } from "../config/supabase";
import { APIURL } from "../config/config";

export default function Login({ navigation }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);

    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const dispatch = useDispatch();

    const handleLogin = async () => {
        if (!email || !password) {
            setEmailError(!email ? "Enter email" : "");
            setPasswordError(!password ? "Enter password" : "");
            return;
        }

        setLoading(true);
        setEmailError("");
        setPasswordError("");

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                Alert.alert("Login Failed", error.message);
                return;
            }

            if (!data?.session) {
                Alert.alert("Login Failed", "No active session found. Please try again.");
                return;
            }

            const response = await fetch(
                `${APIURL}/api/me?user_id=${data.user.id}`
            );

            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
            }

            const result = await response.json();

            if (!result.success) {
                Alert.alert("Error", result.message || "Failed to fetch user details");
                return;
            }

            await AsyncStorage.setItem(
                "user",
                JSON.stringify(result.user)
            );

            dispatch(setUser(result.user));

            navigation.replace("Home", { user: result.user });

        } catch (err) {
            Alert.alert("Error", err.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.card}>

                <Text style={styles.title}>Login</Text>

                <Text style={styles.label}>Email</Text>

                <TextInput
                    style={[
                        styles.input,
                        emailError ? styles.inputError : null,
                    ]}
                    placeholder="Enter email"
                    value={email}
                    onChangeText={(text) => {
                        setEmail(text);
                        setEmailError("");
                    }}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />

                {emailError ? (
                    <Text style={styles.errorText}>{emailError}</Text>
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
                    style={[
                        styles.button,
                        loading && styles.buttonDisabled,
                    ]}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.btnText}>Login</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => navigation.navigate("Register")}
                >
                    <Text style={styles.link}>
                        Don't have an account? Register
                    </Text>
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
        direction: "ltr",
    },

    title: {
        fontSize: 26,
        fontWeight: "bold",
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