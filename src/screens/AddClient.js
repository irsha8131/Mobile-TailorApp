import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { APIURL } from "../config/config";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

export default function AddClient({ navigation, route }) {
  const [clientName, setClientName] = useState("");
  const [mobile, setMobile] = useState("");
  const [notes, setNotes] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [loading, setLoading] = useState(false);


  // const handleSave = async () => {
  //   if (!clientName || !mobile) {
  //     setMobileError("Mobile number required");
  //     return;
  //   }

  //   try {
  //     const res = await fetch(`${APIURL}/api/client`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({
  //         client_name: clientName,
  //         mobile: mobile,
  //         notes: notes,
  //       }),
  //     });

  //     const data = await res.json();
  //     console.log(data, "data-----------")
  //     if (data.success) {
  //       setMobileError("");

  //       navigation.replace("Measurements", {
  //         clientData: data.client,
  //       });
  //     } else {
  //       if (data.message?.toLowerCase().includes("mobile")) {
  //         setMobileError("Mobile number already exists");
  //       } else {
  //         Alert.alert("Error", data.message);
  //       }
  //     }
  //   } catch (err) {
  //     console.log(err);
  //     Alert.alert("Error", "API Failed");
  //   }
  // };


  const handleSave = async () => {
    if (!clientName || !mobile) {
      setMobileError("Mobile number required");
      return;
    }

    setLoading(true); // 🔥 START

    try {
      const res = await fetch(`${APIURL}/api/client`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_name: clientName,
          mobile: mobile,
          notes: notes,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setMobileError("");

        navigation.replace("Measurements", {
          clientData: data.client,
        });
      } else {
        if (data.message?.toLowerCase().includes("mobile")) {
          setMobileError("Mobile number already exists");
        } else {
          Alert.alert("Error", data.message);
        }
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "API Failed");
    } finally {
      setLoading(false); // 🔥 STOP
    }
  };

  return (
    <View style={styles.container}>
      {loading && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color="#000" />
        </View>
      )}
      {/* 🔥 HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleSave}>
          <MaterialIcons name="save" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      {/* 🔥 INPUTS */}
      <TextInput
        placeholder="Enter client name"
        style={styles.input}
        value={clientName}
        onChangeText={setClientName}
      />

      <TextInput
        placeholder="Enter mobile number"
        style={[
          styles.input,
          mobileError ? { borderColor: "red" } : null,
        ]}
        value={mobile}
        onChangeText={(text) => {
          setMobile(text);
          setMobileError("");
        }}
        keyboardType="numeric"
      />
      {mobileError ? (
        <Text style={styles.errorText}>{mobileError}</Text>
      ) : null}

      <TextInput
        placeholder="Enter notes"
        style={[styles.input, { height: 80 }]}
        value={notes}
        onChangeText={setNotes}
        multiline
      />

    </View>
  );

}




const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    padding: 20,
  },

  loaderOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.2)",
    zIndex: 999,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  back: {
    fontSize: 24,
    color: "#000",
  },

  saveIcon: {
    fontSize: 22,
    color: "#000",
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },

  input: {
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    fontSize: 14,
  },

  textarea: {
    height: 90,
    textAlignVertical: "top",
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },

  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: -10,
    marginBottom: 10,
    marginLeft: 5,
  },
});