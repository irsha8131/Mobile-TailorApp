// import React, { useState, useEffect } from "react";
// import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, TextInput, Alert } from "react-native";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import { APIURL } from "../config/config";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { setUser } from "../redux/userSlice";
// import { useDispatch } from "react-redux";

// export default function Register({ navigation }) {
//   const [step, setStep] = useState(1);

//   const [selected, setSelected] = useState("");
//   const [selectedCode, setSelectedCode] = useState(null);
//   const [open, setOpen] = useState(false);
//   const [options, setOptions] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const dispatch = useDispatch();

//   const [form, setForm] = useState({
//     fullName: "",
//     phone: "",
//     email: "",
//     storeName: "",
//     storePhone: "",
//     storeAddress: "",
//     branch_email: "",
//     username: "",
//     password: "",
//   });

//   useEffect(() => {
//     fetchUserTypes();
//   }, []);

//   const fetchUserTypes = async () => {
//     try {
//       setLoading(true);
//       const res = await fetch(`${APIURL}/api/user-types?lang=ar`);
//       const json = await res.json();

//       if (json.success) {
//         setOptions(json.data);
//       }
//     } catch (err) {
//       console.log(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleChange = (key, value) => {
//     setForm({ ...form, [key]: value });
//   };

//   const handleRegister = async () => {
//     if (!form.username || !form.password) {
//       Alert.alert("Fill username and password");
//       return;
//     }

//     try {
//       setLoading(true);

//       const payload = {
//         login_name: form.username,
//         password_id: form.password,
//         user_type_cd: selectedCode,
//         full_name: form.fullName,
//         email: form.email,
//         mobile_no: form.phone,
//       };

//       if (selectedCode === 2) {
//         payload.shop_name = form.storeName;
//         payload.mobile = form.storePhone;
//         payload.address = form.storeAddress;
//         payload.branch_email = form.branch_email;
//       }

//       console.log(payload, "--------payload");

//       const res = await fetch(`${APIURL}/api/register`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(payload),
//       });

//       const json = await res.json();

//       if (json.success) {
//         const user = json.user || json.data;
//         await AsyncStorage.setItem("user", JSON.stringify(user));
//         dispatch(setUser(user));
//         navigation.replace("Home", { user });
//       } else {
//         Alert.alert("Error", json.message || "Registration failed");
//       }

//     } catch (err) {
//       console.log(err);
//       Alert.alert("Error", "Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };



//   return (
//     <View style={styles.container}>
//       <View style={styles.card}>
//         <Text style={styles.title}>Create an account</Text>

//         {/* ================= STEP 1 ================= */}
//         {step === 1 && (
//           <>
//             <Text style={styles.label}>User Type</Text>

//             <TouchableOpacity
//               style={styles.dropdown}
//               onPress={() => setOpen(!open)}
//             >
//               <Text style={{ color: selected ? "#000" : "#777" }}>
//                 {selected || "Select Type"}
//               </Text>

//               <Icon
//                 name="keyboard-arrow-down"
//                 size={24}
//                 color="#333"
//                 style={{
//                   transform: [{ rotate: open ? "180deg" : "0deg" }],
//                 }}
//               />
//             </TouchableOpacity>

//             {open && (
//               <View style={styles.dropdownList}>
//                 <View style={styles.placeholderOption}>
//                   <Text style={{ padding: 12, color: "#777" }}>
//                     Select Type
//                   </Text>
//                 </View>

//                 {loading ? (
//                   <ActivityIndicator style={{ padding: 10 }} />
//                 ) : (
//                   options.map((item) => (
//                     <TouchableOpacity
//                       key={item.code}
//                       style={styles.option}
//                       onPress={() => {
//                         setSelected(item.description);
//                         setSelectedCode(item.code);
//                         setOpen(false);
//                       }}
//                     >
//                       <Text>{item.description}</Text>
//                     </TouchableOpacity>
//                   ))
//                 )}
//               </View>
//             )}

//             <View style={styles.row}>
//               <TouchableOpacity
//                 style={styles.backBtn}
//                 onPress={() => navigation.goBack()}
//               >
//                 <Text style={styles.backText}>Back</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={styles.nextBtn}
//                 onPress={() => {
//                   if (!selectedCode) return;
//                   setStep(2);
//                 }}
//               >
//                 <Text style={styles.nextText}>Next</Text>
//               </TouchableOpacity>
//             </View>
//           </>
//         )}

//         {/* ================= STEP 2 ================= */}
//         {step === 2 && (
//           <>
//             {selectedCode === 1 && (
//               <>
//                 <Text style={styles.label}>Full Name</Text>
//                 <TextInput
//                   placeholder="Enter Full Name"
//                   style={styles.input}
//                   onChangeText={(v) => handleChange("fullName", v)}
//                 />

//                 <Text style={styles.label}>Phone Number</Text>
//                 <TextInput
//                   placeholder="Enter the phone number"
//                   style={styles.input}
//                   onChangeText={(v) => handleChange("phone", v)}
//                 />

//                 <Text style={styles.label}>Email</Text>
//                 <TextInput
//                   placeholder="Enter Email"
//                   style={styles.input}
//                   onChangeText={(v) => handleChange("email", v)}
//                 />
//               </>
//             )}

//             {selectedCode === 2 && (
//               <>
//                 <Text style={styles.label}>Store Name</Text>
//                 <TextInput
//                   placeholder="Enter Store Name"
//                   style={styles.input}
//                   onChangeText={(v) => handleChange("storeName", v)}
//                 />

//                 <Text style={styles.label}>Store Phone Number</Text>
//                 <TextInput
//                   placeholder="Enter the phone number"
//                   style={styles.input}
//                   onChangeText={(v) => handleChange("storePhone", v)}
//                 />

//                 <Text style={styles.label}>Store Address</Text>
//                 <TextInput
//                   placeholder="Enter Store Address"
//                   style={styles.input}
//                   onChangeText={(v) => handleChange("storeAddress", v)}
//                 />

//                 <Text style={styles.label}>Store Email</Text>
//                 <TextInput
//                   placeholder="Enter Store Email"
//                   style={styles.input}
//                   keyboardType="email-address"
//                   onChangeText={(v) => handleChange("branch_email", v)}
//                 />
//               </>
//             )}

//             <View style={styles.row}>
//               <TouchableOpacity
//                 style={styles.backBtn}
//                 onPress={() => setStep(1)}
//               >
//                 <Text style={styles.backText}>Back</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={styles.nextBtn}
//                 onPress={() => {
//                   if (selectedCode === 2) {
//                     setStep(3); // go to personal form
//                   } else {
//                     setStep(3); // code 1 → account directly
//                   }
//                 }}
//               >
//                 <Text style={styles.nextText}>Next</Text>
//               </TouchableOpacity>
//             </View>
//           </>
//         )}

//         {/* ================= STEP 3 ================= */}
//         {step === 3 && (
//           <>
//             {selectedCode === 2 ? (
//               <>
//                 <Text style={styles.label}>Full Name</Text>
//                 <TextInput
//                   placeholder="Enter Full Name"
//                   style={styles.input}
//                   onChangeText={(v) => handleChange("fullName", v)}
//                 />

//                 <Text style={styles.label}>Phone Number</Text>
//                 <TextInput
//                   placeholder="Enter the phone number"
//                   style={styles.input}
//                   onChangeText={(v) => handleChange("phone", v)}
//                 />

//                 <Text style={styles.label}>Email</Text>
//                 <TextInput
//                   placeholder="Enter Email"
//                   style={styles.input}
//                   onChangeText={(v) => handleChange("email", v)}
//                 />
//               </>
//             ) : (
//               <>
//                 <Text style={styles.label}>Username</Text>
//                 <TextInput
//                   placeholder="Choose a username"
//                   style={styles.input}
//                   onChangeText={(v) => handleChange("username", v)}
//                 />

//                 <Text style={styles.label}>Password</Text>
//                 <TextInput
//                   placeholder="Create Password"
//                   style={styles.input}
//                   secureTextEntry
//                   onChangeText={(v) => handleChange("password", v)}
//                 />
//               </>
//             )}

//             <View style={styles.row}>
//               <TouchableOpacity
//                 style={styles.backBtn}
//                 onPress={() => setStep(2)}
//               >
//                 <Text style={styles.backText}>Back</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={
//                   selectedCode === 2 ? styles.nextBtn : styles.submitBtn
//                 }
//                 onPress={() => {
//                   if (selectedCode === 2) {
//                     setStep(4);
//                   } else {
//                     handleRegister();
//                   }
//                 }}
//                 disabled={loading}
//               >
//                 <Text style={styles.nextText}>
//                   {selectedCode === 2 ? "Next" : loading ? "Please wait..." : "Create Account"}
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </>
//         )}

//         {/* ================= STEP 4 (ONLY STORE) ================= */}
//         {step === 4 && selectedCode === 2 && (
//           <>
//             <Text style={styles.label}>Username</Text>
//             <TextInput
//               placeholder="Choose a username"
//               style={styles.input}
//               onChangeText={(v) => handleChange("username", v)}
//             />

//             <Text style={styles.label}>Password</Text>
//             <TextInput
//               placeholder="Create Password"
//               style={styles.input}
//               secureTextEntry
//               onChangeText={(v) => handleChange("password", v)}
//             />

//             <View style={styles.row}>
//               <TouchableOpacity
//                 style={styles.backBtn}
//                 onPress={() => setStep(3)}
//               >
//                 <Text style={styles.backText}>Back</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={styles.submitBtn}
//                 onPress={handleRegister}
//                 disabled={loading}
//               >
//                 <Text style={styles.submitText}>
//                   {loading ? "Please wait..." : "Create Account"}
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </>
//         )}
//       </View>
//     </View>
//   );
// }
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#e5e7eb",
//     justifyContent: "center",
//     padding: 20,
//   },
//   card: {
//     backgroundColor: "#f3f4f6",
//     padding: 20,
//     borderRadius: 20,
//     elevation: 5,
//   },
//   title: {
//     fontSize: 28,
//     fontWeight: "bold",
//     textAlign: "center",
//     marginBottom: 20,
//     color: "#1f2937",
//   },
//   label: {
//     fontSize: 16,
//     fontWeight: "600",
//     marginBottom: 5,
//   },
//   dropdown: {
//     borderWidth: 1,
//     borderColor: "#999",
//     borderRadius: 8,
//     paddingHorizontal: 14,
//     paddingVertical: 12,
//     marginBottom: 10,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   dropdownList: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     backgroundColor: "#fff",
//   },
//   placeholderOption: {
//     backgroundColor: "#f9fafb",
//   },
//   option: {
//     padding: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#eee",
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: "#999",
//     borderRadius: 8,
//     padding: 12,
//     marginBottom: 15,
//   },
//   row: {
//     flexDirection: "row",
//     marginTop: 20,
//   },
//   backBtn: {
//     flex: 1,
//     backgroundColor: "#9ca3af",
//     padding: 15,
//     borderRadius: 10,
//     marginRight: 10,
//   },
//   nextBtn: {
//     flex: 1,
//     backgroundColor: "#2563eb",
//     padding: 15,
//     borderRadius: 10,
//   },
//   submitBtn: {
//     flex: 1,
//     backgroundColor: "#16a34a",
//     padding: 15,
//     borderRadius: 10,
//   },
//   backText: {
//     textAlign: "center",
//     fontWeight: "bold",
//     color: "#000",
//   },
//   nextText: {
//     textAlign: "center",
//     fontWeight: "bold",
//     color: "#fff",
//   },
//   submitText: {
//     textAlign: "center",
//     fontWeight: "bold",
//     color: "#fff",
//   },
// });





import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";
import { setUser } from "../redux/userSlice";
import { APIURL } from "../config/config";

export default function Register({ navigation }) {
  const dispatch = useDispatch();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    username: "",
    password: "",
  });

  const handleChange = (key, value) => {
    setForm({
      ...form,
      [key]: value,
    });
  };

  const handleCreateAccount = async () => {
    if (
      !form.fullName ||
      !form.phone ||
      !form.email ||
      !form.username ||
      !form.password
    ) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        address: "",
        branch_email: "",
        country_cd: 414,
        email: form.email,
        full_name: form.fullName,
        login_name: form.username,
        mobile: "",
        mobile_no: form.phone,
        notes: null,
        password_id: form.password,
        shop_name: "",
        user_type_cd: 1,
      };

      console.log("PAYLOAD =>", payload);

      const response = await fetch(`${APIURL}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const json = await response.json();

      console.log("REGISTER RESPONSE =>", json);

      if (json.success) {
        const user = json.user || json.data;

        await AsyncStorage.setItem(
          "user",
          JSON.stringify(user)
        );

        dispatch(setUser(user));

        Alert.alert("Success", "Account Created Successfully");

        navigation.replace("Home", {
          user,
        });
      } else {
        Alert.alert(
          "Error",
          json.message || "Registration Failed"
        );
      }
    } catch (error) {
      console.log(error);

      Alert.alert(
        "Error",
        "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Create an Account</Text>

        {step === 1 && (
          <>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              placeholder="Enter Full Name"
              style={styles.input}
              value={form.fullName}
              onChangeText={(v) =>
                handleChange("fullName", v)
              }
            />

            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              placeholder="Enter Phone Number"
              keyboardType="phone-pad"
              style={styles.input}
              value={form.phone}
              onChangeText={(v) =>
                handleChange("phone", v)
              }
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
              placeholder="Enter Email"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
              value={form.email}
              onChangeText={(v) =>
                handleChange("email", v)
              }
            />

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <Text style={styles.buttonText}>
                  Back
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.nextButton}
                onPress={() => setStep(2)}
              >
                <Text style={styles.buttonText}>
                  Next
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {step === 2 && (
          <>
            <Text style={styles.label}>Username</Text>
            <TextInput
              placeholder="Enter Username"
              style={styles.input}
              value={form.username}
              onChangeText={(v) =>
                handleChange("username", v)
              }
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              placeholder="Enter Password"
              secureTextEntry
              style={styles.input}
              value={form.password}
              onChangeText={(v) =>
                handleChange("password", v)
              }
            />

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => setStep(1)}
              >
                <Text style={styles.buttonText}>
                  Back
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.createButton}
                onPress={handleCreateAccount}
                disabled={loading}
              >
                <Text style={styles.buttonText}>
                  {loading
                    ? "Please Wait..."
                    : "Create Account"}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#e5e7eb",
    justifyContent: "center",
    padding: 20,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    elevation: 5,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 25,
    color: "#111827",
  },

  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
    color: "#374151",
  },

  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
    backgroundColor: "#fff",
  },

  buttonRow: {
    flexDirection: "row",
    marginTop: 10,
  },

  backButton: {
    flex: 1,
    backgroundColor: "#9ca3af",
    padding: 15,
    borderRadius: 10,
    marginRight: 10,
  },

  nextButton: {
    flex: 1,
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 10,
  },

  createButton: {
    flex: 1,
    backgroundColor: "#16a34a",
    padding: 15,
    borderRadius: 10,
  },

  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
});