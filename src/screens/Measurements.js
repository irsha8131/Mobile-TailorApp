import React, { useState, useEffect } from "react";
import { View, Text, TextInput, StyleSheet, Image, TouchableOpacity, ScrollView } from "react-native";

import { useMeasurement } from "../hooks/useMeasurement";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { APIURL } from "../config/config";
import { useSelector } from "react-redux";

const fields = [
    { key: "height", label: "الطول", icon: require("../image/icon_height.png") },
    { key: "shoulder_width", label: "عرض الكتفين", icon: require("../image/icon_shoulder.png") },
    { key: "chest", label: "الصدر", icon: require("../image/icon_chest.png") },
    { key: "waist", label: "الخصر", icon: require("../image/icon_waist.png") },
    { key: "hip", label: "الورك", icon: require("../image/icon_hip.png") },
    { key: "sleeve_length", label: "طول الكم", icon: require("../image/icon_sleeve.png") },
    { key: "sleeve_width", label: "عرض الذراع", icon: require("../image/icon_arm_width.png") },
    { key: "collar_size", label: "مقاس الياقة", icon: require("../image/icon_wrist.png") },
    { key: "collar_height", label: "الرقبة", icon: require("../image/icon_neck.png") },
    { key: "pocket_height", label: "ارتفاع الجيب", icon: require("../image/icon_height.png") },
    { key: "front_opening_length", label: "فتحة الصدر", icon: require("../image/icon_chest_opening.png") },
];

export default function Measurements({ navigation, route }) {

    const [dressTemplates, setDressTemplates] = useState([]);
    const [selectedTemplate, setSelectedTemplate] = useState("");
    const [showTemplateDropdown, setShowTemplateDropdown] = useState(false);
    const [selectedTemplateCode, setSelectedTemplateCode] = useState("");
    const [notes, setNotes] = useState("");
    const clientData = route.params?.clientData;
    const reduxUser = useSelector((state) => state.user.user);

    const { values, handleChange, handleSubmit } = useMeasurement(
        clientData,
        navigation,
        fields,
        selectedTemplateCode
    );

    useEffect(() => {
        getDressTemplates();
    }, []);

    const getDressTemplates = async () => {
        try {
            const res = await fetch(
                `${APIURL}/api/dress-templets?lang=ar`
            );

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();

            if (data.success) {

                setDressTemplates(data.data || []);

                if (data.data?.length > 0) {

                    setSelectedTemplate(
                        data.data[0].description
                    );

                    setSelectedTemplateCode(
                        data.data[0].code
                    );

                }
            }
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.inner}>

                {/* 🔥 HEADER */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <MaterialIcons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        // onPress={() =>
                        //     handleSubmit(0, clientData?.client_name, notes)
                        // }
                        onPress={() =>
                            handleSubmit(
                                0,
                                clientData?.client_name,
                                {
                                    user_id: reduxUser?._id,
                                    user_image: reduxUser?.image_name,
                                    user_login_name: reduxUser?.login_name,
                                    text: notes,
                                }
                            )
                        }
                    >
                        <MaterialIcons name="save" size={24} color="#000" />
                    </TouchableOpacity>
                </View>

                {/* 🔥 MEASUREMENT FIELDS */}
                <>
                    <View style={{ marginBottom: 20, position: "relative", direction: "ltr" }}>
                        <TouchableOpacity
                            style={styles.dropdownBtn}
                            onPress={() =>
                                setShowTemplateDropdown(
                                    !showTemplateDropdown
                                )
                            }
                        >

                            <Text style={styles.dropdownText}>
                                {selectedTemplate}
                            </Text>

                            <MaterialIcons
                                name={
                                    showTemplateDropdown
                                        ? "keyboard-arrow-up"
                                        : "keyboard-arrow-down"
                                }
                                size={24}
                                color="#000"
                            />

                        </TouchableOpacity>

                        {showTemplateDropdown && (
                            <View style={styles.dropdownOverlay}>
                                <ScrollView
                                    nestedScrollEnabled={true}
                                    style={styles.dropdownList}
                                >

                                    {dressTemplates.map((item) => (

                                        <TouchableOpacity
                                            key={item.code}
                                            style={styles.dropdownItem}
                                            onPress={() => {

                                                setSelectedTemplate(
                                                    item.description
                                                );

                                                setSelectedTemplateCode(
                                                    item.code
                                                );

                                                setShowTemplateDropdown(
                                                    false
                                                );

                                            }}
                                        >

                                            <Text style={styles.dropdownItemText}>
                                                {item.description}
                                            </Text>

                                        </TouchableOpacity>

                                    ))}

                                </ScrollView>
                            </View>
                        )}
                    </View>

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

                    <TextInput
                        placeholder="Enter Notes"
                        placeholderTextColor="#999"
                        multiline
                        numberOfLines={4}
                        value={notes}
                        onChangeText={setNotes}
                        style={styles.notesInput}
                    />
                </>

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
        marginBottom: 25,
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

    dropdownBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        paddingVertical: 6,
        paddingHorizontal: 8,
    },

    dropdownText: {
        fontSize: 18,
        color: "#000",
        fontWeight: "400",
        marginRight: 5,
    },

    dropdownOverlay: {
        position: "absolute",
        top: 35,
        right: 0,
        zIndex: 9999,
    },

    dropdownList: {
        width: 180,
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#d1d5db",
        borderRadius: 12,
        maxHeight: 250,
    },

    dropdownItem: {
        paddingVertical: 10,
        paddingHorizontal: 12,
        alignItems: "flex-end",
    },

    dropdownItemText: {
        fontSize: 14,
        color: "#000",
        textAlign: "right",
    },

    notesInput: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        minHeight: 100,
        padding: 12,
        fontSize: 16,
        textAlignVertical: "top",
        marginBottom: 20,
        backgroundColor: "#fff",
        writingDirection: "rtl",
        textAlign: "right",
    },
});