import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, TextInput, Alert } from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { APIURL } from "../config/config";

export default function ColorsScreen({ navigation, route }) {

    const { user } = route.params;
    const [colors, setColors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [colorName, setColorName] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadColors();
    }, []);

    const saveColor = async () => {

        if (!colorName.trim()) {
            return;
        }

        try {
            setSaving(true);

            const res = await fetch(`${APIURL}/api/color`, {
                method: "POST",
                headers: {
                    "Content-Type":
                        "application/json",
                },

                body: JSON.stringify({
                    shop_id: user?.shop?._id,
                    name: colorName,
                }),
            });


            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();

            if (data.success) {
                const newColor = { name: colorName };

                setColors(prev => [newColor, ...prev]);
                setColorName("");
            } else {
                Alert.alert("Error", data?.message || "Already color name exists");
            }
        } catch (err) {
            console.log(err);
        } finally {
            setSaving(false);
        }
    };


    const loadColors = async () => {
        try {

            const res = await fetch(
                `${APIURL}/api/color?shop_id=${user?.shop?._id}`
            );


            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();

            if (data.success) {
                setColors(data.colors || []);
            }
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#000" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>

                <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
                    <MaterialIcons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    Colors
                </Text>

                <TouchableOpacity style={styles.saveBtn} onPress={saveColor}>
                    {saving ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <MaterialIcons name="save" size={22} color="#fff" />
                    )}
                </TouchableOpacity>

            </View>

            <View style={styles.divider} />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingBottom: 40,
                }}
            >

                <Text style={styles.inputLabel}>
                    Color Name
                </Text>

                <TextInput
                    placeholder="Enter color name"
                    placeholderTextColor="#9ca3af"
                    value={colorName}
                    onChangeText={setColorName}
                    style={styles.input}
                />

                <Text style={styles.savedTitle}>
                    Saved Colors
                </Text>

                {colors.map((item, index) => (
                    <View key={index} style={styles.colorRow}>

                        <View
                            style={[
                                styles.colorBox,
                                {
                                    backgroundColor:
                                        item?.name ||
                                        "#ddd",
                                },
                            ]}
                        />

                        <Text style={styles.colorName}>
                            {item?.name}
                        </Text>

                    </View>
                ))}

            </ScrollView>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#f3f4f6",
    },

    loaderContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f3f4f6",
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 18,
        paddingTop: 12,
        paddingBottom: 14,
        backgroundColor: "#f3f4f6",
    },

    iconBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: "#111",
        backgroundColor: "#fff",
        justifyContent: "center",
        alignItems: "center",
    },

    saveBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#000",
        justifyContent: "center",
        alignItems: "center",
    },

    headerTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#000",
    },

    divider: {
        height: 1,
        backgroundColor: "#9ca3af",
    },

    inputLabel: {
        fontSize: 16,
        color: "#374151",
        marginTop: 22,
        marginBottom: 10,
        marginHorizontal: 20,
    },

    input: {
        height: 56,
        borderWidth: 1,
        borderColor: "#444",
        borderRadius: 16,
        backgroundColor: "#fff",
        paddingHorizontal: 16,
        fontSize: 18,
        color: "#000",
        marginHorizontal: 20,
    },

    savedTitle: {
        fontSize: 17,
        fontWeight: "700",
        color: "#4b5563",
        marginTop: 24,
        marginBottom: 8,
        marginHorizontal: 20,
    },

    colorRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 28,
        borderBottomWidth: 1,
        borderBottomColor: "#9ca3af",
        marginHorizontal: 20,
    },

    colorBox: {
        width: 56,
        height: 56,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#444",
        marginRight: 18,
    },

    colorName: {
        fontSize: 18,
        color: "#000",
        fontWeight: "400",
    },
});