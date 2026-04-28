import React from "react";
import { View, Text, TextInput, StyleSheet, Image, TouchableOpacity, ScrollView } from "react-native";

import { useMeasurement } from "../hooks/useMeasurement";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

const fields = [
    { key: "height", label: "Height", icon: require("../image/icon_height.png") },
    { key: "shoulder_width", label: "Shoulder", icon: require("../image/icon_shoulder.png") },
    { key: "chest", label: "Chest", icon: require("../image/icon_chest.png") },
    { key: "waist", label: "Waist", icon: require("../image/icon_waist.png") },
    { key: "hip", label: "Hip", icon: require("../image/icon_hip.png") },
    { key: "sleeve_length", label: "Sleeve Length", icon: require("../image/icon_sleeve.png") },
    { key: "sleeve_width", label: "Arm Width", icon: require("../image/icon_arm_width.png") },
    { key: "collar_size", label: "Collar Size", icon: require("../image/icon_wrist.png") },
    { key: "collar_height", label: "Neck", icon: require("../image/icon_neck.png") },
    { key: "pocket_height", label: "Pocket height", icon: require("../image/icon_height.png") },
    { key: "front_opening_length", label: "Chest Opening", icon: require("../image/icon_chest_opening.png") },
];

export default function Measurements({ navigation, route }) {
    const clientData = route.params?.clientData;

    const { values, handleChange, handleSubmit } = useMeasurement(clientData, navigation, fields);

    return (
        <ScrollView style={styles.container}>
            <View style={styles.inner}>

                {/* 🔥 HEADER */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <MaterialIcons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() =>
                            handleSubmit(0, clientData?.client_name)
                        }
                    >
                        <MaterialIcons name="save" size={24} color="#000" />
                    </TouchableOpacity>
                </View>

                {/* 🔥 MEASUREMENT FIELDS */}
                {fields.map(({ key, label, icon }) => (
                    <View key={key} style={styles.fieldWrapper}>
                        <Text style={styles.floatingLabel}>{label}</Text>

                        <View style={styles.row}>
                            <Image source={icon} style={styles.icon} />

                            <View style={styles.inputBox}>
                                <TextInput
                                    style={styles.inputText}
                                    keyboardType="numeric"
                                    value={values[key]}
                                    onChangeText={(v) => handleChange(key, v)}
                                />
                            </View>
                        </View>
                    </View>
                ))}

            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },

    inner: {
        padding: 15,
    },

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 15,
    },

    title: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 10,
        textAlign: "right",
    },

    input: {
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        padding: 12,
        marginBottom: 15,
    },

    fieldWrapper: {
        marginBottom: 15,
        position: "relative",
    },

    floatingLabel: {
        position: "absolute",
        top: -8,
        left: 70,
        backgroundColor: "#fff",
        paddingHorizontal: 5,
        fontSize: 11,
        color: "#666",
        fontWeight: "600",
        zIndex: 10,
    },

    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },

    icon: {
        width: 45,
        height: 45,
        resizeMode: "contain",
    },

    inputBox: {
        flex: 1,
        height: 45,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 6,
        justifyContent: "center",
        paddingHorizontal: 10,
    },

    inputText: {
        fontSize: 14,
    },

    button: {
        backgroundColor: "#2563eb",
        padding: 15,
        borderRadius: 10,
        marginTop: 20,
    },

    btnText: {
        color: "#fff",
        textAlign: "center",
        fontWeight: "bold",
    },
});