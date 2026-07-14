import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert } from "react-native";
import { useSelector } from "react-redux";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

import { APIURL } from "../config/config";

export default function CreateProductScreen({ route, navigation }) {

    const { image } = route.params;

    const reduxUser = useSelector((state) => state.user.user);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({

        title: "",
        description: "",
        price: "",
        cost_price: "",
        stock: "1",
        fabric_type: "",
        cotton_percentage: "0",
        brand_id: "",
        category_id: "",
        made_by_id: "",
        specifications: [],

    });
    const [showFabricDropdown, setShowFabricDropdown] = useState(false);
    const [showColorDropdown, setShowColorDropdown] = useState(false);
    const [fabricOptions, setFabricOptions] = useState([]);
    const [colorOptions, setColorOptions] = useState([]);
    const [selectedFabricName, setSelectedFabricName] = useState("");
    const [selectedColorName, setSelectedColorName] = useState("");
    const [selectedColorValue, setSelectedColorValue] = useState("");
    const [masterData, setMasterData] = useState({
        brands: [],
        categories: [],
        madeBy: [],
        specifications: [],
    });

    const [showBrandDropdown, setShowBrandDropdown] = useState(false);
    const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
    const [showMadeByDropdown, setShowMadeByDropdown] = useState(false);

    const [selectedBrandName, setSelectedBrandName] = useState("");
    const [selectedCategoryName, setSelectedCategoryName] = useState("");
    const [selectedMadeByName, setSelectedMadeByName] = useState("");

    const handleChange = (key, value) => {
        setFormData((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    useEffect(() => {
        loadFabricTypes();
        loadColors();
        loadMasterData();
    }, []);


    const loadFabricTypes = async () => {
        try {

            const res = await fetch(
                `${APIURL}/api/fabric-types?lang=ar`
            );

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();

            if (data.success) {

                setFabricOptions(data.fabrics || []);
            }
        } catch (err) {
            console.log(err);
        }
    };


    const loadColors = async () => {
        try {

            const res = await fetch(
                `${APIURL}/api/color?lang=ar`
            );

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();

            if (data.success) {
                setColorOptions(data.colors || []);
            }
        } catch (err) {
            console.log(err);
        }
    };

    const loadMasterData = async () => {

        try {

            const res = await fetch(
                `${APIURL}/api/products-master-data`
            );

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();

            if (data.success) {
                setMasterData(data.data);
            }
        } catch (err) {
            console.log(err);
        }
    };

    const publishProduct = async () => {
        try {
            if (!formData.title.trim()) {
                Alert.alert("Error", "Please enter product name");
                return;
            }

            if (!formData.price) {
                Alert.alert("Error", "Please enter price");
                return;
            }

            setLoading(true);

            const presignedRes = await fetch(`${APIURL}/api/upload/product-file`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                            "application/json",
                    },

                    body: JSON.stringify({
                        fileName:
                            image.fileName ||
                            image.name ||
                            "image.jpg",
                        fileType: image.type,
                    }),
                }
            );

            const presignedData = await presignedRes.json();

            if (!presignedRes.ok) {
                throw new Error(presignedData.error || "Failed to generate upload URL");
            }

            const imageRes = await fetch(image.uri);

            const blob = await imageRes.blob();

            await new Promise((resolve, reject) => {

                const xhr = new XMLHttpRequest();

                xhr.open(
                    "PUT",
                    presignedData.url
                );

                xhr.setRequestHeader(
                    "Content-Type",
                    image.type
                );

                xhr.upload.onprogress = (event) => {
                    if (event.lengthComputable) {
                        const percent = Math.min(
                            100,
                            Math.round(
                                (event.loaded / event.total) * 100
                            )
                        );
                        console.log(percent);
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

            const uploadedImage = presignedData.fileUrl;

            const payload = {

                user_id: reduxUser?._id,
                shop_id: reduxUser?.shop?._id,
                title: formData.title?.trim(),
                description: formData.description?.trim(),
                price: Number(formData.price),
                cost_price: Number(formData.cost_price || 0),
                currency: "KWD",
                stock: Number(formData.stock || 0),
                images: [uploadedImage],
                thumbnail: uploadedImage,
                colors: [{ color_name: selectedColorValue, image: uploadedImage }],
                fabric_type: formData.fabric_type?.trim(),
                cotton_percentage: Number(formData.cotton_percentage || 0),
                category_id: Number(formData.category_id),
                brand_id: Number(formData.brand_id),
                made_by_id: Number(formData.made_by_id),
                fabric_specifications: formData.specifications,
            };

            console.log(payload, "PRODUCT PAYLOAD");

            const res = await fetch(`${APIURL}/api/product`, {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json",
                },

                body: JSON.stringify(payload),
            }
            );

            const data = await res.json();
            console.log(data, "PRODUCT RESPONSE");

            if (!res.ok) {
                throw new Error(data.message || "Failed to publish");
            }

            Alert.alert("Success", "Product published successfully");

            navigation.navigate("Home", {
                refreshProducts: true,
            });
        } catch (err) {
            console.log(err);
            Alert.alert("Error", err.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (

        <View style={styles.container}>

            {/* HEADER */}
            <View style={styles.header}>

                <TouchableOpacity
                    onPress={() =>
                        navigation.goBack()
                    }
                >
                    <MaterialIcons name="arrow-back" size={28} color="#000" />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    {formData.title?.trim()
                        ? formData.title
                        : "Create Product"}
                </Text>

                <TouchableOpacity onPress={publishProduct} disabled={loading} style={{ marginLeft: 15 }}>
                    {loading ? (
                        <ActivityIndicator size="small" color="#000" />
                    ) : (
                        <MaterialIcons name="save" size={26} color="#000" />
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled={true}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{
                    paddingBottom: 130
                }}
            >

                {/* IMAGE */}
                <Image
                    source={{
                        uri: image?.uri,
                    }}
                    style={styles.productImage}
                />


                {/* PRODUCT NAME */}
                <View style={styles.inputContainer}>

                    <Text style={styles.label}>
                        Product Name
                    </Text>

                    <TextInput
                        placeholder="Enter product name"
                        placeholderTextColor="#9ca3af"
                        style={styles.input}
                        value={formData.title}
                        onChangeText={(text) =>
                            handleChange(
                                "title",
                                text
                            )
                        }
                    />

                </View>

                {/* COST PRICE */}
                <View style={styles.inputContainer}>

                    <Text style={styles.label}>
                        Cost Price
                    </Text>

                    <TextInput
                        placeholder="500"
                        keyboardType="numeric"
                        placeholderTextColor="#9ca3af"
                        style={styles.input}
                        value={formData.cost_price}
                        onChangeText={(text) =>
                            handleChange(
                                "cost_price",
                                text
                            )
                        }
                    />
                </View>

                {/* PRICE */}
                <View style={styles.inputContainer}>

                    <Text style={styles.label}>
                        Price
                    </Text>

                    <TextInput
                        placeholder="999"
                        keyboardType="numeric"
                        placeholderTextColor="#9ca3af"
                        style={styles.input}
                        value={formData.price}
                        onChangeText={(text) =>
                            handleChange(
                                "price",
                                text
                            )
                        }
                    />

                </View>

                {/* FABRIC TYPE */}
                <View style={styles.inputContainer} >

                    <Text style={styles.label}>
                        Fabric Type
                    </Text>

                    <View style={styles.pickerContainer}>

                        <TouchableOpacity
                            style={styles.customDropdownBtn}
                            onPress={() =>
                                setShowFabricDropdown(
                                    !showFabricDropdown
                                )
                            }
                        >

                            <Text style={styles.customDropdownText}>

                                {selectedFabricName
                                    ? selectedFabricName
                                    : "Select Fabric Type"}

                            </Text>

                            <MaterialIcons
                                name={
                                    showFabricDropdown
                                        ? "keyboard-arrow-up"
                                        : "keyboard-arrow-down"
                                }
                                size={24}
                                color="#000"
                            />

                        </TouchableOpacity>

                        {showFabricDropdown && (
                            <View
                                style={[
                                    styles.dropdownOverlay,
                                    {
                                        elevation: 9999,
                                        zIndex: 9999,
                                    }
                                ]}
                            >
                                <View style={styles.dropdownScrollContainer}>
                                    <ScrollView
                                        nestedScrollEnabled={true}
                                        keyboardShouldPersistTaps="handled"
                                        showsVerticalScrollIndicator={true}
                                        persistentScrollbar={true}
                                        style={styles.fabricDropdownList}
                                    >

                                        {fabricOptions.map((item, index) => (

                                            <TouchableOpacity
                                                key={index}
                                                style={styles.fabricDropdownItem}
                                                onPress={() => {

                                                    handleChange(
                                                        "fabric_type",
                                                        item?._id
                                                    );

                                                    setSelectedFabricName(
                                                        item?.description
                                                    );

                                                    setShowFabricDropdown(
                                                        false
                                                    );

                                                }}
                                            >

                                                <Text style={styles.fabricDropdownText}>
                                                    {item?.description}
                                                </Text>

                                            </TouchableOpacity>

                                        ))}

                                    </ScrollView>
                                </View>
                            </View>
                        )}

                    </View>

                </View>

                {/* {COLOR} */}
                <View style={styles.inputContainer}>

                    <Text style={styles.label}>
                        Color
                    </Text>

                    <View style={styles.pickerContainer}>

                        <TouchableOpacity
                            style={styles.customDropdownBtn}
                            onPress={() =>
                                setShowColorDropdown(
                                    !showColorDropdown
                                )
                            }
                        >

                            <Text style={styles.customDropdownText}>
                                {selectedColorName
                                    ? selectedColorName
                                    : "Select Color"}
                            </Text>

                            <MaterialIcons
                                name={
                                    showColorDropdown
                                        ? "keyboard-arrow-up"
                                        : "keyboard-arrow-down"
                                }
                                size={24}
                                color="#000"
                            />

                        </TouchableOpacity>

                        {showColorDropdown && (

                            <View
                                style={[
                                    styles.dropdownOverlay,
                                    {
                                        elevation: 9999,
                                        zIndex: 9999,
                                    }
                                ]}
                            >
                                <View style={styles.dropdownScrollContainer}>
                                    <ScrollView
                                        nestedScrollEnabled={true}
                                        keyboardShouldPersistTaps="handled"
                                        showsVerticalScrollIndicator={true}
                                        persistentScrollbar={true}
                                        style={styles.fabricDropdownList}
                                    >

                                        {colorOptions.map((item, index) => (

                                            <TouchableOpacity
                                                key={index}
                                                style={styles.fabricDropdownItem}
                                                onPress={() => {

                                                    setSelectedColorName(
                                                        item?.name
                                                    );

                                                    setSelectedColorValue(
                                                        item?.name
                                                    );

                                                    setShowColorDropdown(
                                                        false
                                                    );

                                                }}
                                            >

                                                <Text style={styles.fabricDropdownText}>
                                                    {item?.name}
                                                </Text>

                                            </TouchableOpacity>

                                        ))}

                                    </ScrollView>
                                </View>
                            </View>

                        )}

                    </View>

                </View>

                {/* COTTON PERCENTAGE */}
                <View style={styles.inputContainer}>

                    <Text style={styles.label}>
                        Cotton Percentage
                    </Text>

                    <TextInput
                        placeholder="0"
                        keyboardType="numeric"
                        placeholderTextColor="#9ca3af"
                        style={styles.input}
                        value={formData.cotton_percentage}
                        onChangeText={(text) =>
                            handleChange(
                                "cotton_percentage",
                                text
                            )
                        }
                    />

                </View>

                {/* BRAND */}
                <View style={styles.inputContainer}>

                    <Text style={styles.label}>Brand</Text>

                    <View style={styles.pickerContainer}>

                        <TouchableOpacity
                            style={styles.customDropdownBtn}
                            onPress={() =>
                                setShowBrandDropdown(!showBrandDropdown)
                            }
                        >
                            <Text style={styles.customDropdownText}>
                                {selectedBrandName || "Select Brand"}
                            </Text>

                            <MaterialIcons
                                name={
                                    showBrandDropdown
                                        ? "keyboard-arrow-up"
                                        : "keyboard-arrow-down"
                                }
                                size={24}
                            />
                        </TouchableOpacity>

                        {showBrandDropdown && (
                            <View
                                style={[
                                    styles.dropdownOverlay,
                                    {
                                        elevation: 9999,
                                        zIndex: 9999,
                                    }
                                ]}
                            >
                                <View style={styles.dropdownScrollContainer}>
                                    <ScrollView style={styles.fabricDropdownList}>

                                        {masterData.brands?.map((item) => (

                                            <TouchableOpacity
                                                key={item._id}
                                                style={styles.fabricDropdownItem}
                                                onPress={() => {

                                                    handleChange(
                                                        "brand_id",
                                                        item._id
                                                    );

                                                    setSelectedBrandName(
                                                        item.en
                                                    );

                                                    setShowBrandDropdown(false);
                                                }}
                                            >
                                                <Text style={styles.fabricDropdownText}>
                                                    {item.en}
                                                </Text>
                                            </TouchableOpacity>

                                        ))}

                                    </ScrollView>
                                </View>
                            </View>
                        )}

                    </View>

                </View>

                {/* CATEGORY */}
                <View style={styles.inputContainer}>

                    <Text style={styles.label}>Category</Text>

                    <View style={styles.pickerContainer}>

                        <TouchableOpacity
                            style={styles.customDropdownBtn}
                            onPress={() =>
                                setShowCategoryDropdown(
                                    !showCategoryDropdown
                                )
                            }
                        >
                            <Text style={styles.customDropdownText}>
                                {selectedCategoryName ||
                                    "Select Category"}
                            </Text>

                            <MaterialIcons
                                name={
                                    showCategoryDropdown
                                        ? "keyboard-arrow-up"
                                        : "keyboard-arrow-down"
                                }
                                size={24}
                            />
                        </TouchableOpacity>

                        {showCategoryDropdown && (
                            <View
                                style={[
                                    styles.dropdownOverlay,
                                    {
                                        elevation: 9999,
                                        zIndex: 9999,
                                    }
                                ]}
                            >
                                <View style={styles.dropdownScrollContainer}>
                                    <ScrollView style={styles.fabricDropdownList}>

                                        {masterData.categories?.map(
                                            (item) => (

                                                <TouchableOpacity
                                                    key={item._id}
                                                    style={styles.fabricDropdownItem}
                                                    onPress={() => {

                                                        handleChange(
                                                            "category_id",
                                                            item._id
                                                        );

                                                        setSelectedCategoryName(
                                                            item.ar
                                                        );

                                                        setShowCategoryDropdown(false);
                                                    }}
                                                >
                                                    <Text style={styles.fabricDropdownText}>
                                                        {item.ar}
                                                    </Text>
                                                </TouchableOpacity>

                                            )
                                        )}

                                    </ScrollView>
                                </View>
                            </View>
                        )}

                    </View>

                </View>

                {/* MADE BY */}
                <View style={styles.inputContainer}>

                    <Text style={styles.label}>Made By</Text>

                    <View style={styles.pickerContainer}>

                        <TouchableOpacity
                            style={styles.customDropdownBtn}
                            onPress={() =>
                                setShowMadeByDropdown(
                                    !showMadeByDropdown
                                )
                            }
                        >
                            <Text style={styles.customDropdownText}>
                                {selectedMadeByName ||
                                    "Select Country"}
                            </Text>

                            <MaterialIcons
                                name={
                                    showMadeByDropdown
                                        ? "keyboard-arrow-up"
                                        : "keyboard-arrow-down"
                                }
                                size={24}
                            />
                        </TouchableOpacity>

                        {showMadeByDropdown && (
                            <View
                                style={[
                                    styles.dropdownOverlay,
                                    {
                                        elevation: 9999,
                                        zIndex: 9999,
                                    }
                                ]}
                            >
                                <View style={styles.dropdownScrollContainer}>
                                    <ScrollView style={styles.fabricDropdownList}>

                                        {masterData.madeBy?.map(
                                            (item) => (

                                                <TouchableOpacity
                                                    key={item._id}
                                                    style={styles.fabricDropdownItem}
                                                    onPress={() => {

                                                        handleChange(
                                                            "made_by_id",
                                                            item._id
                                                        );

                                                        setSelectedMadeByName(
                                                            item.en
                                                        );

                                                        setShowMadeByDropdown(false);
                                                    }}
                                                >
                                                    <Text style={styles.fabricDropdownText}>
                                                        {item.en}
                                                    </Text>
                                                </TouchableOpacity>

                                            )
                                        )}

                                    </ScrollView>
                                </View>
                            </View>
                        )}

                    </View>

                </View>

                {/* SPECIFICATIONS
                <View style={styles.inputContainer}>

                    <Text style={styles.label}>
                        Specifications
                    </Text>

                    <View
                        style={{
                            backgroundColor: "#fff",
                            borderWidth: 1,
                            borderColor: "#e5e7eb",
                            borderRadius: 18,
                            padding: 15,
                        }}
                    >

                        {masterData.specifications?.map(
                            (item) => {

                                const checked =
                                    formData.specifications.includes(
                                        item._id
                                    );

                                return (
                                    <View
                                        key={item._id}
                                        style={{
                                            flexDirection: "row",
                                            alignItems: "center",
                                            marginBottom: 10,
                                        }}
                                    >
                                        <CheckBox
                                            value={checked}
                                            onValueChange={(value) => {

                                                let updated =
                                                    [...formData.specifications];

                                                if (value) {

                                                    updated.push(item._id);

                                                } else {

                                                    updated =
                                                        updated.filter(
                                                            (id) =>
                                                                id !== item._id
                                                        );
                                                }

                                                handleChange(
                                                    "specifications",
                                                    updated
                                                );
                                            }}
                                        />

                                        <Text>
                                            {item.en}
                                        </Text>

                                    </View>
                                );
                            }
                        )}

                    </View>

                </View> */}

                {/* STOCK */}
                <View style={styles.inputContainer}>

                    <Text style={styles.label}>
                        Stock
                    </Text>

                    <TextInput
                        placeholder="10"
                        keyboardType="numeric"
                        placeholderTextColor="#9ca3af"
                        style={styles.input}
                        value={formData.stock}
                        onChangeText={(text) =>
                            handleChange(
                                "stock",
                                text
                            )
                        }
                    />

                </View>

                {/* DESCRIPTION */}
                <View style={styles.inputContainer}>

                    <Text style={styles.label}>
                        Description
                    </Text>

                    <TextInput
                        multiline
                        numberOfLines={5}
                        textAlignVertical="top"
                        placeholder="Write product description..."
                        placeholderTextColor="#9ca3af"
                        style={styles.textArea}
                        value={formData.description}
                        onChangeText={(text) =>
                            handleChange(
                                "description",
                                text
                            )
                        }
                    />

                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#f8fafc",
    },

    header: {
        height: 64,
        backgroundColor: "#ffffff",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 18,
        borderBottomWidth: 1,
        borderBottomColor: "#eef2f7",
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
        letterSpacing: 0.3,
    },

    productImage: {
        width: "100%",
        aspectRatio: 1,
        backgroundColor: "#e5e7eb",
    },

    inputContainer: {
        marginTop: 20,
        paddingHorizontal: 16,
    },

    label: {
        fontSize: 15,
        fontWeight: "600",
        color: "#111827",
        marginBottom: 10,
        letterSpacing: 0.2,
    },

    /* ---------------- INPUT ---------------- */

    input: {
        height: 58,
        borderWidth: 1,
        borderColor: "#e5e7eb",
        borderRadius: 18,
        paddingHorizontal: 18,
        backgroundColor: "#ffffff",
        fontSize: 15,
        color: "#111827",

        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.03,
        shadowRadius: 6,

        elevation: 2,
    },

    textArea: {
        minHeight: 130,
        borderWidth: 1,
        borderColor: "#e5e7eb",
        borderRadius: 18,
        paddingHorizontal: 18,
        paddingTop: 16,
        backgroundColor: "#ffffff",
        fontSize: 15,
        color: "#111827",

        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.03,
        shadowRadius: 6,

        elevation: 2,
    },

    /* ---------------- DROPDOWN ---------------- */

    pickerContainer: {
        position: "relative",
    },

    customDropdownBtn: {
        height: 58,
        borderWidth: 1,
        borderColor: "#e5e7eb",
        borderRadius: 18,
        backgroundColor: "#ffffff",

        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",

        paddingHorizontal: 18,

        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.04,
        shadowRadius: 8,

        elevation: 3,
    },

    dropdownOverlay: {
        position: "absolute",
        top: 64,
        left: 0,
        right: 0,
    },

    dropdownScrollContainer: {
        height: 320,
    },

    customDropdownText: {
        fontSize: 15,
        color: "#111827",
        fontWeight: "500",
    },
    fabricDropdownList: {
        flex: 1,
        backgroundColor: "#ffffff",

        borderRadius: 18,

        borderWidth: 1,
        borderColor: "#e5e7eb",

        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 6,
        },
        shadowOpacity: 0.08,
        shadowRadius: 12,

        elevation: 12,
    },

    fabricDropdownItem: {
        paddingVertical: 14,
        paddingHorizontal: 18,
        borderBottomWidth: 1,
        borderBottomColor: "#f3f4f6",
    },

    fabricDropdownText: {
        fontSize: 15,
        color: "#111827",
        fontWeight: "500",
    },

    /* ---------------- OPTIONAL ACTIVE EFFECT ---------------- */

    activeDropdownItem: {
        backgroundColor: "#f9fafb",
    },

    /* ---------------- LOADER ---------------- */

    loaderContainer: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.7)",
        zIndex: 999999,
    },

});

// const styles = StyleSheet.create({

//     container: {
//         flex: 1,
//         backgroundColor: "#f9fafb",
//     },

//     header: {
//         height: 60,
//         backgroundColor: "#fff",
//         flexDirection: "row",
//         alignItems: "center",
//         justifyContent: "space-between",
//         paddingHorizontal: 15,
//         borderBottomWidth: 1,
//         borderBottomColor: "#e5e7eb",
//     },

//     headerTitle: {
//         fontSize: 18,
//         fontWeight: "700",
//         color: "#000",
//     },

//     productImage: {
//         width: "100%",
//         aspectRatio: 1,
//         backgroundColor: "#e5e7eb",
//     },

//     inputContainer: {
//         marginTop: 18,
//         paddingHorizontal: 15,
//         marginBottom: 2,
//     },

//     label: {
//         fontSize: 16,
//         fontWeight: "500",
//         color: "#000",
//         marginBottom: 10,
//     },

//     pickerContainer: {
//         borderWidth: 1,
//         borderColor: "#d1d5db",
//         borderRadius: 18,
//         backgroundColor: "#fff",
//         position: "relative",
//         zIndex: 9999,
//     },

//     customDropdownBtn: {
//         height: 58,
//         flexDirection: "row",
//         alignItems: "center",
//         justifyContent: "space-between",
//         paddingHorizontal: 18,
//     },

//     customDropdownText: {
//         fontSize: 16,
//         color: "#000",
//     },

//     fabricDropdownList: {
//         position: "absolute",
//         top: 60,
//         left: 0,
//         right: 0,
//         backgroundColor: "#fff",
//         borderRadius: 18,
//         borderWidth: 1,
//         borderColor: "#e5e7eb",
//         zIndex: 99999,
//         elevation: 50,
//     },

//     fabricDropdownItem: {
//         paddingVertical: 14,
//         paddingHorizontal: 18,
//         borderBottomWidth: 1,
//         borderBottomColor: "#f3f4f6",
//     },

//     fabricDropdownText: {
//         fontSize: 15,
//         color: "#000",
//     },

//     input: {
//         height: 58,
//         borderWidth: 1,
//         borderColor: "#d1d5db",
//         borderRadius: 18,
//         paddingHorizontal: 18,
//         backgroundColor: "#fff",
//         fontSize: 16,
//         color: "#000",
//     },

//     textArea: {
//         minHeight: 130,
//         borderWidth: 1,
//         borderColor: "#d1d5db",
//         borderRadius: 18,
//         paddingHorizontal: 18,
//         paddingTop: 15,
//         backgroundColor: "#fff",
//         fontSize: 16,
//         color: "#000",
//     },
// });