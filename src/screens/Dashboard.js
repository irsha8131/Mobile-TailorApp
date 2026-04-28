import React, { act, useEffect, useState } from "react";
import { View, Text, TextInput, StyleSheet, Image, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { useMeasurement } from "../hooks/useMeasurement";
import { APIURL } from "../config/config";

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

export default function Dashboard({ navigation, route }) {
  const clientData = route.params?.clientData;


  console.log(clientData, "clientdat======");

  if (!route.params?.clientData) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 20, marginBottom: 10 }}>←</Text>
        </TouchableOpacity>

        <Text style={{ fontSize: 18, textAlign: "center", marginBottom: 10 }}>
          No measurement found for your search.
        </Text>

        <Text style={{ textAlign: "center", color: "#555" }}>
          Please go back and try a new search or add client.
        </Text>

      </View>
    );
  }

  const measurementData = route.params?.measurementData;

  const { childName, setChildName } = useMeasurement(clientData, navigation, fields);
  const [showDetails, setShowDetails] = useState(false);
  const [showChildForm, setShowChildForm] = useState(false);
  const [selectedChild, setSelectedChild] = useState(null);
  const [loading, setLoading] = useState(false);

  const [newValues, setNewValues] = useState(
    Object.fromEntries(fields.map((f) => [f.key, ""]))
  );

  const handleNewChange = (key, value) => {
    setNewValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };


  const [childValues, setChildValues] = useState(
    Object.fromEntries(fields.map((f) => [f.key, ""]))
  );

  const handleChildChange = (key, value) => {
    setChildValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };


  const handleSubmit = async () => {
    if (!clientData?.client_id) {
      Alert.alert("Error", "Client ID missing");
      return;
    }

    setLoading(true); // 🔥 START

    try {
      const res = await fetch(`${APIURL}/api/measurement`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action_code: "INSERT",
          client_id: clientData.client_id,
          parent_id: 0,
          is_default: 0,
          customer_measured_name: clientData?.client_name,
          ...newValues,
        }),
      });

      const data = await res.json();

      if (data.success) {
        const res2 = await fetch(
          `${APIURL}/api/measurement?search_value=${clientData.client_id}`
        );

        const updated = await res2.json();

        if (updated.success && updated.data.length > 0) {
          navigation.replace("Dashboard", {
            clientData: updated.data[0],
            measurementData: updated.data,
          });
        }
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "API Failed");
    } finally {
      setLoading(false);  
    }
  };

  const handleChildSubmit = async () => {
    if (!childName) {
      Alert.alert("Error", "Enter child name");
      return;
    }

    setLoading(true);  

    try {
      const res = await fetch(`${APIURL}/api/measurement`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action_code: "INSERT",
          client_id: clientData?.client_id,
          parent_id: clientData?.client_id,
          customer_measured_name: childName,
          ...childValues,
        }),
      });

      const data = await res.json();

      if (data.success) {
        const res2 = await fetch(
          `${APIURL}/api/measurement?search_value=${clientData.client_id}`
        );

        const updated = await res2.json();

        if (updated.success && updated.data.length > 0) {
          navigation.replace("Dashboard", {
            clientData: updated.data[0],
            measurementData: updated.data,
          });
        }
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "API Failed");
    } finally {
      setLoading(false); 
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.inner}>

        {/* 🔥 HEADER */}
        <View style={styles.headerContainer}>
          <View style={styles.iconRow}>
            <TouchableOpacity
              onPress={() => {
                if (selectedChild) {
                  setSelectedChild(null);
                } else if (showDetails) {
                  setShowDetails(false);
                  setShowChildForm(false);
                  setChildName("");
                  setChildValues(
                    Object.fromEntries(fields.map((f) => [f.key, ""]))
                  );
                } else {
                  setShowChildForm(false);
                  setChildName("");
                  setChildValues(
                    Object.fromEntries(fields.map((f) => [f.key, ""]))
                  );
                  navigation.goBack();
                }
              }}
              style={styles.iconBtn}
            >
              <MaterialIcons name="arrow-back" size={24} color="#000" />
            </TouchableOpacity>

            {measurementData && measurementData[0]?.measurement_id && !showDetails && !selectedChild && (
              <TouchableOpacity
                onPress={() => setShowDetails(true)}
                style={styles.iconBtn}
              >
                <MaterialIcons
                  name="keyboard-arrow-down"
                  size={26}
                  color="#000"
                />
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.clientName}>
            {selectedChild
              ? selectedChild?.customer_measured_name
              : clientData?.customer_measured_name || clientData?.client_name}
          </Text>
        </View>

        {measurementData && !measurementData[0]?.measurement_id && (
          <View style={styles.saveContainer}>
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={loading}
              style={{ opacity: loading ? 0.6 : 1 }}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#000" />
              ) : (
                <MaterialIcons name="save" size={24} color="#000" />
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* 🔥 CHILD FULL VIEW */}
        {selectedChild && (
          <>
            {fields.map(({ key, label, icon }) => (
              <View key={key} style={styles.fieldWrapper}>
                <Text style={styles.floatingLabel}>{label}</Text>

                <View style={styles.row}>
                  <Image source={icon} style={styles.icon} />

                  <View style={styles.inputBox}>
                    <TextInput
                      style={styles.input}
                      value={selectedChild?.[key]?.toString() || ""}
                      editable={false}
                    />
                  </View>
                </View>
              </View>
            ))}
          </>
        )}

        {/* 🔥 EXPAND SECTION (ONLY WHEN NO CHILD SELECTED) */}
        {!selectedChild && showDetails && (
          <>
            <View style={styles.expandBox}>
              <View style={styles.addChildContainer}>
                <TouchableOpacity
                  onPress={() => {
                    setShowChildForm(true);
                    setChildName("");
                    setChildValues(
                      Object.fromEntries(fields.map((f) => [f.key, ""]))
                    );
                  }}
                  style={styles.addBtn}
                >
                  <MaterialIcons name="person-add" size={26} color="#000" />
                </TouchableOpacity>
              </View>

              <Text style={styles.detail}>ID: {clientData?.client_id}</Text>
              <Text style={styles.detail}>📞 {clientData?.mobile}</Text>

              {clientData?.notes && (
                <Text style={styles.detail}>📝 {clientData?.notes}</Text>
              )}

              <View style={styles.line} />
            </View>

            {/* 🔥 CHILD LIST */}
            {measurementData
              ?.filter((m) => Number(m.parent_id) !== 0)
              .map((m, index) => (
                <TouchableOpacity
                  key={m.measurement_id}
                  onPress={() => setSelectedChild(m)}
                  style={styles.childCard}
                >
                  <View style={styles.childRow}>

                    {/* LEFT - ID */}
                    <Text style={styles.childId}>
                      #{m.measurement_id}
                    </Text>

                    {/* CENTER - NAME */}
                    <Text style={styles.childName}>
                      {m.customer_measured_name || `Child ${index + 1}`}
                    </Text>

                    {/* RIGHT - ICON */}
                    <MaterialIcons
                      name="chevron-right"
                      size={22}
                      color="#999"
                    />

                  </View>
                </TouchableOpacity>
              ))}
          </>
        )}

        {/* 🔥 CHILD FORM */}
        {!selectedChild && showChildForm && (
          <>
            <View style={styles.headerContainer}>
              <TouchableOpacity onPress={() => setShowChildForm(false)}>
                <MaterialIcons name="arrow-back" size={26} color="#000" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleChildSubmit}
                disabled={loading}
                style={{ opacity: loading ? 0.6 : 1 }}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#000" />
                ) : (
                  <MaterialIcons name="save" size={22} color="#000" />
                )}
              </TouchableOpacity>

            </View>

            <View style={{ marginTop: 15 }}>
              <View style={styles.fieldWrapper}>
                <Text style={styles.floatingLabelchild}>Child Name</Text>

                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.input}
                    value={childName}
                    onChangeText={setChildName}
                  />
                </View>
              </View>

              {fields.map(({ key, label, icon }) => (
                <View key={key} style={styles.fieldWrapper}>
                  <Text style={styles.floatingLabel}>{label}</Text>

                  <View style={styles.row}>
                    <Image source={icon} style={styles.icon} />

                    <View style={styles.inputBox}>
                      <TextInput
                        style={styles.input}
                        keyboardType="numeric"
                        value={childValues[key]}
                        onChangeText={(v) => handleChildChange(key, v)}
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}

        {/* 🔥 PARENT VIEW */}
        {measurementData && measurementData[0].measurement_id && !showDetails && !selectedChild &&
          fields.map(({ key, label, icon }) => (
            <View key={key} style={styles.fieldWrapper}>
              <Text style={styles.floatingLabel}>{label}</Text>

              <View style={styles.row}>
                <Image source={icon} style={styles.icon} />

                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.input}
                    value={clientData?.[key]?.toString() || ""}
                    editable={false}
                  />
                </View>
              </View>
            </View>
          ))}


        {measurementData && !measurementData[0].measurement_id &&
          fields.map(({ key, label, icon }) => (
            <View key={key} style={styles.fieldWrapper}>
              <Text style={styles.floatingLabel}>{label}</Text>

              <View style={styles.row}>
                <Image source={icon} style={styles.icon} />

                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.input}
                    value={newValues[key]}
                    onChangeText={(v) => handleNewChange(key, v)}
                    editable={true}
                    keyboardType="numeric"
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
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  childCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,

    // shadow (iOS)
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,

    // shadow (Android)
    elevation: 2,
  },

  childRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  childId: {
    fontSize: 13,
    color: "#6b7280",
  },

  childName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
  },

  leftIcons: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  clientName: {
    fontSize: 16,
  },

  expandBox: {
    padding: 15,
  },

  detail: {
    fontSize: 14,
    marginBottom: 5,
    color: "#333",
  },

  childLabel: {
    fontSize: 13,
    color: "#374151",
    marginBottom: 5,
    fontWeight: "600",
  },

  childInput: {
    height: 45,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
  },

  saveContainer: {
    alignItems: "flex-end",
    marginBottom: 10,
  },
  loaderOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  line: {
    height: 1,
    backgroundColor: "#ccc",
    marginVertical: 10,
  },

  childText: {
    textAlign: "center",
    fontWeight: "600",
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
  floatingLabelchild: {
    position: "absolute",
    top: -8,
    left: 10,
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
    backgroundColor: "#fff",
  },

  input: {
    fontSize: 14,
  },
  addChildContainer: {
    alignItems: "flex-end",
  },
});