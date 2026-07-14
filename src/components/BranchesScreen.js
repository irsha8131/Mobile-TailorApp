import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, Image, TextInput, Alert } from "react-native";
import { useSelector } from "react-redux";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { APIURL } from "../config/config";
import { supabase } from "../config/supabase";

export default function BranchesScreen({ navigation }) {

    const reduxUser = useSelector((state) => state.user.user);
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateBranch, setShowCreateBranch] = useState(false);
    const [branchName, setBranchName] = useState("");
    const [mobileNo, setMobileNo] = useState("");
    const [email, setEmail] = useState("");
    const [address, setAddress] = useState("");
    const [selectedBranch, setSelectedBranch] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [saving, setSaving] = useState(false);


    useEffect(() => {
        if (reduxUser?._id) {
            if (reduxUser?.shop?._id) {
                fetchBranches(reduxUser.shop._id);
            } else {
                setBranches([]);
                setLoading(false);
            }
        }
    }, [reduxUser]);


    const fetchBranches = async (shopId) => {
        try {
            setLoading(true);
            const res = await fetch(
                `${APIURL}/api/branches?shop_id=${shopId}`
            );
            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }
            const data = await res.json();

            if (data.success) {
                setBranches(data.data || []);
            }
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    const createBranch = async () => {
        try {

            if (!branchName || !mobileNo || !email || !address) {
                Alert.alert("Please fill all fields");
                return;
            }


            const { data: sessionData } = await supabase.auth.getSession();
            const token = sessionData?.session?.access_token;



            const payload = {
                branch_name: branchName,
                mobile_no: mobileNo,
                email: email,
                address: address,
                shop_id: reduxUser?.shop?._id,
                invoice_prefix: "",
                whatsapp_no: "",
                receipt_footer: "",
                logo_path: "",
            };

            console.log(payload, "CREATE BRANCH PAYLOAD");

            const res = await fetch(`${APIURL}/api/branches`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();
            console.log(data, "CREATE BRANCH RESPONSE");

            if (data.success) {
                Alert.alert("Branch created successfully");
                setShowCreateBranch(false);
                setBranchName("");
                setMobileNo("");
                setEmail("");
                setAddress("");
                fetchBranches(reduxUser?.shop?._id);
            }
        } catch (err) {
            console.log(err);
            Alert.alert("Something went wrong");
        }
    };

    const updateBranch = async () => {
        try {
            setSaving(true);

            const { data: sessionData } = await supabase.auth.getSession();
            const token = sessionData?.session?.access_token;

            const payload = {
                branch_id: selectedBranch?._id,
                branch_name: branchName,
                mobile_no: mobileNo,
                email: email,
                address: address,
            };
            console.log(payload, "UPDATE PAYLOAD");

            const res = await fetch(`${APIURL}/api/branches`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();
            console.log(data, "UPDATE RESPONSE");

            if (data.success) {
                Alert.alert("Branch updated successfully");
                setEditMode(false);
                fetchBranches(reduxUser?.shop?._id);
            } else {
                Alert.alert("Error", data.message || "Update failed");
            }
        } catch (err) {
            console.log(err);
            Alert.alert("Something went wrong");
        } finally {
            setSaving(false);
        }
    };

    return (

        <View style={styles.container}>

            <View style={styles.header}>

                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <MaterialIcons name="arrow-back" size={28} color="#000" />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate("Profile", { userId: reduxUser?._id })}>
                    <Image
                        source={{ uri: reduxUser?.image_name || "https://i.pravatar.cc/100" }}
                        style={styles.profile}
                    />
                </TouchableOpacity>

            </View>

            {!showCreateBranch && !selectedBranch && (
                <View style={styles.branchTopBar}>
                    <Text style={styles.branchTitle}>
                        Branches
                    </Text>

                    <TouchableOpacity style={styles.addBtn}
                        onPress={() => {
                            setBranchName("");
                            setMobileNo("");
                            setEmail("");
                            setAddress("");
                            setShowCreateBranch(true);
                        }}>
                        <MaterialIcons name="add" size={28} color="#fff" />
                    </TouchableOpacity>
                </View>
            )}

            {showCreateBranch ? (
                <View style={styles.formContainer}>
                    <View style={styles.formHeader}>
                        <Text style={styles.formTitle}>Create Branch</Text>
                        <View style={styles.formHeaderRight}>
                            <TouchableOpacity onPress={createBranch}>
                                <MaterialIcons name="save" size={28} color="#111" />
                            </TouchableOpacity>

                            <TouchableOpacity onPress={() => setShowCreateBranch(false)} style={{ marginLeft: 15 }}>
                                <MaterialIcons name="close" size={26} color="red" />
                            </TouchableOpacity>
                        </View>
                    </View>
                    <TextInput
                        placeholder="Branch Name"
                        placeholderTextColor="#9ca3af"
                        value={branchName}
                        onChangeText={setBranchName}
                        style={styles.input}
                    />
                    <TextInput
                        placeholder="Mobile Number"
                        placeholderTextColor="#9ca3af"
                        value={mobileNo}
                        onChangeText={setMobileNo}
                        keyboardType="phone-pad"
                        style={styles.input}
                    />
                    <TextInput
                        placeholder="Email"
                        placeholderTextColor="#9ca3af"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        style={styles.input}
                    />
                    <TextInput
                        placeholder="Address"
                        placeholderTextColor="#9ca3af"
                        value={address}
                        onChangeText={setAddress}
                        multiline
                        style={styles.addressInput}
                    />
                </View>
            ) : loading ? (
                <View style={styles.loaderContainer}>
                    <ActivityIndicator size="large" color="#000" />
                </View>
            ) : selectedBranch ? (
                <View style={styles.detailsContainer}>
                    <View style={styles.detailsHeader}>
                        <TouchableOpacity onPress={() => {
                            if (editMode) {
                                setEditMode(false);
                            } else {
                                setSelectedBranch(null);
                            }
                        }}>
                            <MaterialIcons name="arrow-back" size={28} color="#000" />
                        </TouchableOpacity>

                        {editMode ? (
                            <TouchableOpacity onPress={updateBranch} disabled={saving}>
                                {saving ? (
                                    <ActivityIndicator size="small" color="#111" />
                                ) : (
                                    <MaterialIcons name="save" size={26} color="#111" />
                                )}
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity onPress={() => setEditMode(true)}>
                                <MaterialIcons name="edit" size={26} color="#111" />
                            </TouchableOpacity>
                        )}
                    </View>

                    <View style={styles.detailsCard}>
                        {editMode ? (
                            <>
                                <Text style={styles.label}>Branch Name</Text>
                                <TextInput
                                    value={branchName}
                                    onChangeText={setBranchName}
                                    style={styles.input}
                                />
                                <Text style={styles.label}>Mobile Number</Text>

                                <TextInput
                                    value={mobileNo}
                                    onChangeText={setMobileNo}
                                    keyboardType="phone-pad"
                                    style={styles.input}
                                />
                                <Text style={styles.label}>Email</Text>

                                <TextInput
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    style={styles.input}
                                />
                                <Text style={styles.label}>Address</Text>

                                <TextInput
                                    value={address}
                                    onChangeText={setAddress}
                                    multiline
                                    style={styles.addressInput}
                                />
                            </>
                        ) : (

                            <>
                                <Text style={styles.detailsBranchName}>
                                    {branchName}
                                </Text>

                                <Text style={styles.detailsText}>
                                    {address}
                                </Text>

                                <Text style={styles.detailsText}>
                                    {mobileNo}
                                </Text>

                                <Text style={styles.detailsText}>
                                    {email}
                                </Text>
                            </>
                        )}
                    </View>
                </View>
            ) : (
                <ScrollView contentContainerStyle={{ padding: 5 }}>
                    {branches.map((item) => (
                        <TouchableOpacity
                            key={item._id}
                            style={styles.branchCard}
                            onPress={() => {
                                setSelectedBranch(item);
                                setBranchName(item.branch_name || "");
                                setMobileNo(item.mobile_no || "");
                                setEmail(item.email || "");
                                setAddress(item.address_txt || "");
                                setEditMode(false);
                            }}>
                            <Text style={styles.branchName}>
                                {item.branch_name}
                            </Text>

                        </TouchableOpacity>
                    ))}
                </ScrollView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#fff",
    },

    header: {
        height: 65,
        backgroundColor: "#fff",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#d1d5db",
    },

    branchTopBar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        marginTop: 10,
        marginBottom: 10,
    },

    branchTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#000",
    },

    addBtn: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: "#000",
        justifyContent: "center",
        alignItems: "center",
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#000",
    },

    profile: {
        width: 42,
        height: 42,
        borderRadius: 25,
    },

    loaderContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    formContainer: {
        margin: 15,
        backgroundColor: "#fff",
        borderRadius: 20,
        padding: 10,
    },

    formHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
    },

    formHeaderRight: {
        flexDirection: "row",
        alignItems: "center",
    },

    formTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#111827",
    },

    input: {
        height: 55,
        borderWidth: 1,
        borderColor: "#9ca3af",
        borderRadius: 12,
        paddingHorizontal: 15,
        fontSize: 16,
        color: "#111827",
        marginBottom: 5,
    },

    addressInput: {
        height: 100,
        borderWidth: 1,
        borderColor: "#9ca3af",
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingTop: 15,
        fontSize: 16,
        color: "#111827",
        textAlignVertical: "top",
    },

    branchCard: {
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#d1d5db",
        marginHorizontal: 15,
    },

    branchName: {
        fontSize: 16,
        fontWeight: "500",
        color: "#111827",
    },
    detailsContainer: {
        flex: 1,
    },

    detailsHeader: {
        height: 55,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 15,
    },

    detailsTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#111827",
    },

    detailsCard: {
        margin: 10,
        padding: 10,
    },

    detailsBranchName: {
        fontSize: 18,
        fontWeight: "700",
        color: "#000",
        marginBottom: 10,
    },

    detailsText: {
        fontSize: 16,
        color: "#111827",
        marginBottom: 10,
    },

    label: {
        fontSize: 16,
        color: "#111827",
        marginBottom: 10,
    },
});