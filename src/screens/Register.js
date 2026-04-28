import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";

export default function Register({ navigation }) {
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    shopName: "",
    shopPhone: "",
    shopEmail: "",
    shopAddress: "",
    fullName: "",
    phone: "",
    email: "",
    username: "",
    password: "",
  });

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const handleSubmit = () => {
    if (!form.username || !form.password) {
      Alert.alert("Error", "Fill all fields");
      return;
    }

    Alert.alert("Success", "Registered!");
    navigation.navigate("Login");
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Create Account</Text>

        {/* STEP 1 */}
        {step === 1 && (
          <>
            <TextInput placeholder="Shop Name" style={styles.input}
              onChangeText={(v) => handleChange("shopName", v)} />
            <TextInput placeholder="Shop Phone" style={styles.input}
              onChangeText={(v) => handleChange("shopPhone", v)} />
            <TextInput placeholder="Shop Email" style={styles.input}
              onChangeText={(v) => handleChange("shopEmail", v)} />
            <TextInput placeholder="Shop Address" style={styles.input}
              onChangeText={(v) => handleChange("shopAddress", v)} />

            <TouchableOpacity style={styles.button} onPress={nextStep}>
              <Text style={styles.btnText}>Next</Text>
            </TouchableOpacity>
          </>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <>
            <TextInput placeholder="Full Name" style={styles.input}
              onChangeText={(v) => handleChange("fullName", v)} />
            <TextInput placeholder="Phone" style={styles.input}
              onChangeText={(v) => handleChange("phone", v)} />
            <TextInput placeholder="Email" style={styles.input}
              onChangeText={(v) => handleChange("email", v)} />

            <TouchableOpacity style={styles.button} onPress={nextStep}>
              <Text style={styles.btnText}>Next</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={prevStep}>
              <Text style={styles.link}>Back</Text>
            </TouchableOpacity>
          </>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <>
            <TextInput placeholder="Username" style={styles.input}
              onChangeText={(v) => handleChange("username", v)} />
            <TextInput placeholder="Password" style={styles.input}
              secureTextEntry
              onChangeText={(v) => handleChange("password", v)} />

            <TouchableOpacity style={styles.submit} onPress={handleSubmit}>
              <Text style={styles.btnText}>Register</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={prevStep}>
              <Text style={styles.link}>Back</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.link}>Already have account? Login</Text>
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
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 10,
  },
  submit: {
    backgroundColor: "green",
    padding: 15,
    borderRadius: 10,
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