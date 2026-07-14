import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator, Dimensions } from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import ImagePicker from "react-native-image-crop-picker";
import { APIURL } from "../config/config";
import ImageZoom from "react-native-image-pan-zoom";

const screenWidth = Dimensions.get("window").width;


export default function ProductDetailsScreen({ route, navigation }) {

    const { productId, user } = route.params;

    const [editMode, setEditMode] = useState(false);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showAddColor, setShowAddColor] = useState(false);
    const [selectedColor, setSelectedColor] = useState("");
    const [tempImage, setTempImage] = useState("");
    const [selectedImage, setSelectedImage] = useState("");
    const [activeColorCode, setActiveColorCode] = useState("");
    const [colorOptions, setColorOptions] = useState([]);
    const [formData, setFormData] = useState({
        title: product?.title || "",
        description: product?.description || "",
        fabric_type: product?.fabric_type || "",
        price: product?.price || "",
        cotton_percentage: product?.cotton_percentage || "",
    });
    const [showColorDropdown, setShowColorDropdown] = useState(false);


    const handleChange = (key, value) => {
        setFormData({
            ...formData,
            [key]: value,
        });
    };

    const uploadColorImage = async () => {
        try {

            const image =
                await ImagePicker.openPicker({
                    width: 500,
                    height: 500,
                    cropping: true,
                    compressImageQuality: 0.9,
                    mediaType: "photo",
                });

            if (!image?.path) {
                return;
            }
            setUploading(true);

            const fileName = image.path.split("/").pop();
            const fileType = image.mime;

            const presignedRes = await fetch(`${APIURL}/api/upload/product-file`, {
                method: "POST",
                headers: {
                    "Content-Type":
                        "application/json",
                },
                body: JSON.stringify({
                    fileName,
                    fileType,
                }),
            });

            if (!presignedRes.ok) {
                throw new Error(`Request failed with status ${presignedRes.status}`);
            }

            const presignedData = await presignedRes.json();

            const xhr = new XMLHttpRequest();

            xhr.open(
                "PUT",
                presignedData.url
            );


            xhr.setRequestHeader(
                "Content-Type",
                fileType
            );

            xhr.onload = () => {
                if (xhr.status === 200) {
                    setTempImage(presignedData.fileUrl);
                    setUploading(false);
                } else {
                    setUploading(false);
                    Alert.alert("Error", "Upload failed");
                }
            };

            xhr.onerror = () => {
                setUploading(false);
                Alert.alert("Error", "Upload failed");
            };

            xhr.send({
                uri: image.path,
                type: fileType,
                name: fileName,
            });

        } catch (err) {
            console.log(err);
            setUploading(false);
        }
    };

    useEffect(() => {
        if (productId && user?.branches?.[0]?._id) {
            loadProduct();
            loadColors();
        }
    }, [productId, user]);


    const loadProduct = async () => {
        try {
            setLoading(true);

            const res = await fetch(
                `${APIURL}/api/product/${productId}?branch_id=${user?.branches?.[0]?._id}`
            );

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();

            setProduct(data.product);
            setSelectedImage(
                data.product?.thumbnail
            );

            setFormData({
                title: data.product?.title || "",
                description: data.product?.description || "",
                fabric_type: data.product?.fabric_type || "",
                stock: data.product?.stock || 0,
                price: data.product?.price || "",
                cotton_percentage: data.product?.cotton_percentage || "",
            });

        } catch (err) {
            console.log(err);
            Alert.alert("Error", "Failed to load product");
        } finally {
            setLoading(false);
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
                setColorOptions(
                    data.colors || []
                );
            }
        } catch (err) {
            console.log(err);
        }
    };


    const saveProduct = async () => {
        try {
            setSaving(true);

            const payload = {
                product_id: product?._id,
                title: formData.title,
                description: formData.description,
                fabric_type: formData.fabric_type,
                cotton_percentage: formData.cotton_percentage,
            };
            console.log(payload, "SAVE PAYLOAD");

            const res = await fetch(`${APIURL}/api/product`, {
                method: "PUT",
                headers: {
                    "Content-Type":
                        "application/json",
                },
                body: JSON.stringify(
                    payload
                ),
            });

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();

            if (data.success) {
                Alert.alert("Success", "Product Updated");
                await loadProduct();
                setEditMode(false);
            } else {
                Alert.alert("Error", data?.message);
            }
        } catch (err) {
            console.log(err);
            Alert.alert("Error", "Save failed");
        } finally {
            setSaving(false);
        }
    };

    const addProductColor = async (colorName) => {
        try {
            if (!tempImage) {
                Alert.alert("Error", "Please upload image");
                return;
            }

            const payload = {
                product_id: product?._id,
                colors: {
                    color_name: colorName,
                    image: tempImage,
                },
            };

            const res = await fetch(`${APIURL}/api/product`, {
                method: "PUT",
                headers: {
                    "Content-Type":
                        "application/json",
                },

                body: JSON.stringify(
                    payload
                ),
            });

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();

            if (data.success) {
                Alert.alert("Success", "Color Added");
                await loadProduct();
                setShowAddColor(false);
                setTempImage("");
                setSelectedColor("");
            } else {
                Alert.alert("Error", data?.message);
            }
        } catch (err) {
            console.log(err);
            Alert.alert("Error", "Failed to save color");
        }
    };

    if (loading || !product) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" color="#000" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.actionRow}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
                    <MaterialIcons name="arrow-back" size={26} color="#000" />
                </TouchableOpacity>

                <Text style={styles.editTitle}>
                    {editMode ? "Edit Product" : "Product Details"}
                </Text>

                <TouchableOpacity style={styles.saveBtn} onPress={() => {
                    if (editMode) {
                        saveProduct();
                    } else {
                        setEditMode(true);
                    }
                }}>
                    {saving ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <MaterialIcons name={editMode ? "save" : "edit"} size={22} color="#fff" />
                    )}
                </TouchableOpacity>
            </View>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingBottom: 40,
                    flexGrow: 1,
                }}
            >

                <ImageZoom
                    cropWidth={screenWidth}
                    cropHeight={screenWidth - 10}
                    imageWidth={screenWidth - 30}
                    imageHeight={screenWidth - 30}
                    minScale={1}
                    maxScale={3}
                >

                    <Image
                        source={{
                            uri: selectedImage,
                        }}
                        style={styles.bannerImage}
                        resizeMode="cover"
                    />

                </ImageZoom>

                <View style={styles.contentContainer}>
                    {editMode ? (
                        <View style={{ marginTop: 18 }}>

                            <Text style={styles.label}>
                                Product Title
                            </Text>

                            <TextInput
                                style={styles.input}
                                value={formData.title}
                                onChangeText={(text) =>
                                    handleChange(
                                        "title",
                                        text
                                    )
                                }
                            />

                            <Text style={styles.label}>
                                Description
                            </Text>

                            <TextInput
                                multiline
                                textAlignVertical="top"
                                style={styles.textArea}
                                value={formData.description}
                                onChangeText={(text) =>
                                    handleChange(
                                        "description",
                                        text
                                    )
                                }
                            />

                            <View style={styles.row}>

                                <View style={{ flex: 1 }}>

                                    <Text style={styles.label}>
                                        Fabric Type
                                    </Text>

                                    <TextInput
                                        style={styles.smallInput}
                                        value={formData.fabric_type}
                                        placeholder="Enter Fabric Type"
                                        onChangeText={(text) =>
                                            handleChange(
                                                "fabric_type",
                                                text
                                            )
                                        }
                                    />

                                </View>

                                <View style={{ width: 14 }} />

                                <View style={{ flex: 1 }}>

                                    <Text style={styles.label}>
                                        Cotton %
                                    </Text>

                                    <TextInput
                                        style={styles.smallInput}
                                        value={String(
                                            formData.cotton_percentage
                                        )}
                                        keyboardType="numeric"
                                        placeholder="Enter Cotton %"
                                        onChangeText={(text) =>
                                            handleChange(
                                                "cotton_percentage",
                                                text
                                            )
                                        }
                                    />

                                </View>

                            </View>

                        </View>

                    ) : (
                        <View style={styles.branchCard}>
                            <View style={{ marginBottom: 25 }}>

                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.colorsScrollContainer}
                                >

                                    {showAddColor ? (
                                        <View style={styles.addColorContainer}>
                                            <TouchableOpacity style={styles.uploadPreviewBtn}
                                                onPress={uploadColorImage}
                                            >

                                                {uploading ? (
                                                    <ActivityIndicator size="small" color="#000" />
                                                ) : tempImage ? (

                                                    <Image
                                                        source={{ uri: tempImage }}
                                                        style={styles.previewImage}
                                                        resizeMode="cover"
                                                    />
                                                ) : (
                                                    <>
                                                        <Text style={styles.plusIcon}>
                                                            +
                                                        </Text>

                                                        <Text style={styles.uploadLabel}>
                                                            Upload
                                                        </Text>
                                                    </>
                                                )}

                                            </TouchableOpacity>

                                            <View style={styles.dropdownBox}>
                                                <TouchableOpacity
                                                    style={styles.fakeDropdownContent}
                                                    onPress={() =>
                                                        setShowColorDropdown(
                                                            !showColorDropdown
                                                        )
                                                    }
                                                >

                                                    <Text style={styles.dropdownText}>
                                                        {selectedColor || "Select Color"}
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

                                                    <View style={styles.colorDropdownList}>

                                                        {colorOptions.map((item) => (

                                                            <TouchableOpacity
                                                                key={item?._id}
                                                                style={styles.colorDropdownItem}
                                                                onPress={async () => {

                                                                    setSelectedColor(
                                                                        item?.name
                                                                    );

                                                                    setShowColorDropdown(
                                                                        false
                                                                    );

                                                                    await addProductColor(
                                                                        item?.name
                                                                    );

                                                                }}
                                                            >

                                                                <Text style={styles.colorDropdownText}>
                                                                    {item?.name}
                                                                </Text>

                                                            </TouchableOpacity>

                                                        ))}

                                                    </View>

                                                )}
                                            </View>

                                            <TouchableOpacity style={styles.closeBtn} onPress={() => {
                                                setShowAddColor(false);
                                                setTempImage("");
                                                setSelectedColor("");
                                            }}
                                            >
                                                <MaterialIcons name="close" size={34} color="#374151" />
                                            </TouchableOpacity>
                                        </View>
                                    ) : (
                                        <>
                                            <TouchableOpacity style={styles.addCard}
                                                onPress={async () => {
                                                    setShowAddColor(true);
                                                    await uploadColorImage();
                                                }}>
                                                <Text style={styles.plusIcon}>+</Text>
                                            </TouchableOpacity>

                                            {product?.colors?.map((item, index) => (

                                                <View key={index} style={styles.singleColorBox}>
                                                    <Text numberOfLines={1} style={styles.topColorName}>
                                                        {item?.color_name}
                                                    </Text>

                                                    {item?.image ? (

                                                        <TouchableOpacity
                                                            onPress={() => {

                                                                setSelectedImage(
                                                                    item?.image
                                                                );

                                                                setActiveColorCode(
                                                                    item?.color_name
                                                                );
                                                            }}
                                                        >
                                                            <Image
                                                                source={{
                                                                    uri: item?.image,
                                                                }}
                                                                style={styles.newColorImage}
                                                                resizeMode="cover"
                                                            />

                                                        </TouchableOpacity>
                                                    ) : (
                                                        <View style={styles.emptyImageBox} />
                                                    )}
                                                </View>
                                            ))}
                                        </>
                                    )}
                                </ScrollView>

                            </View>

                            <View style={{ padding: 20, gap: 10 }}>

                                <View style={styles.content}>

                                    <Text style={styles.sectionValue}>
                                        {product?.fabric_type || "No Type"}
                                    </Text>


                                    <Text style={styles.sectionValue}>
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

                        </View>

                    )}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#fff",
    },

    bannerImage: {
        width: screenWidth - 30,
        height: screenWidth - 30,
        borderRadius: 24,
        overflow: "hidden",
        backgroundColor: "#f3f4f6",
        alignSelf: "center",
    },

    contentContainer: {
        paddingHorizontal: 18,
        flex: 1,
    },

    actionRow: {
        paddingVertical: 10,
        paddingHorizontal: 10,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 15,
        direction: "ltr",
    },

    iconBtn: {
        width: 42,
        height: 42,
        borderRadius: 21,
        borderWidth: 1,
        borderColor: "#111",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },

    editTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#000",
    },

    saveBtn: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: "#000",
        justifyContent: "center",
        alignItems: "center",
    },

    label: {
        fontSize: 16,
        color: "#6b7280",
        marginBottom: 10,
    },

    input: {
        height: 50,
        borderWidth: 1,
        borderColor: "#111",
        borderRadius: 14,
        paddingHorizontal: 14,
        backgroundColor: "#fff",
        marginBottom: 18,
        fontSize: 16,
        color: "#000",
    },

    smallInput: {
        height: 50,
        borderWidth: 1,
        borderColor: "#111",
        borderRadius: 14,
        paddingHorizontal: 14,
        backgroundColor: "#fff",
        fontSize: 16,
        color: "#000",
    },

    textArea: {
        height: 120,
        borderWidth: 1,
        borderColor: "#111",
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingTop: 14,
        backgroundColor: "#fff",
        marginBottom: 18,
        fontSize: 16,
        color: "#000",
        textAlignVertical: "top",
    },

    row: {
        flexDirection: "row",
        marginBottom: 18,
    },

    branchCard: {
        padding: 5,
    },

    colorsScrollContainer: {
        paddingRight: 20,
        alignItems: "flex-start",
    },

    addCard: {
        width: 140,
        height: 100,
        borderWidth: 2,
        borderStyle: "dashed",
        borderColor: "#d1d5db",
        borderRadius: 18,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 16,
        marginTop: 28,
        backgroundColor: "#fff",
    },
    singleColorBox: {
        width: 130,
        marginRight: 16,
        alignItems: "center",
    },

    newColorImage: {
        width: 140,
        height: 100,
        borderRadius: 18,
        backgroundColor: "#f3f4f6",
    },

    emptyImageBox: {
        width: 130,
        height: 100,
        borderRadius: 18,
        backgroundColor: "#e5e7eb",
    },

    content: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },

    sectionValue: {
        fontSize: 18,
        color: "#000",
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

    topColorName: {
        fontSize: 14,
        fontWeight: "700",
        color: "#000",
        marginBottom: 8,
        textTransform: "uppercase",
    },

    fakeDropdownContent: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        flex: 1,
        paddingHorizontal: 12,
    },

    dropdownText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#111827",
        flex: 1,
    },

    uploadPreviewBtn: {
        width: 82,
        height: 82,
        borderRadius: 16,
        backgroundColor: "#fff",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 10,
    },

    dropdownBox: {
        height: 50,
        width: 165,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#d1d5db",
        backgroundColor: "#fff",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 8,
        position: "relative",
    },

    closeBtn: {
        justifyContent: "center",
        alignItems: "center",
        marginLeft: 10,
    },

    addColorContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#f3f4f6",
        borderRadius: 22,
        paddingVertical: 10,

    },

    plusIcon: {
        fontSize: 34,
        color: "#000",
    },

    uploadLabel: {
        fontSize: 13,
        color: "#64748b",
        marginTop: 2,
    },

    previewImage: {
        width: "100%",
        height: "100%",
        borderRadius: 20,
    },

    colorDropdownList: {
        position: "absolute",
        top: 55,
        left: 0,
        right: 0,
        backgroundColor: "#fff",
        borderRadius: 14,
        zIndex: 9999,
        elevation: 10,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#e5e7eb",
    },

    colorDropdownItem: {
        paddingVertical: 14,
        paddingHorizontal: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#f1f5f9",
    },

    colorDropdownText: {
        fontSize: 15,
        color: "#000",
    },
});