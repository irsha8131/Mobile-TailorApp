import React, { useState, useEffect } from "react";
import { View, Text, TextInput, StyleSheet, Image, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { useMeasurement } from "../hooks/useMeasurement";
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


export default function Dashboard({ navigation, route }) {
  const clientData = route.params?.clientData;


  if (!route.params?.clientData) {
    return (

      <View style={styles.emptyContainer}>

        <TouchableOpacity style={styles.emptyBackBtn} onPress={() => navigation.navigate("Home")}>
          <MaterialIcons name="arrow-back" size={24} color="#111" />
        </TouchableOpacity>

        <View style={styles.emptyCard}>
          <View style={styles.emptyIconBox}>
            <MaterialIcons name="straighten" size={55} color="#9ca3af" />
          </View>

          <Text style={styles.emptyTitle}>
            Measurement Not Found
          </Text>

          <Text style={styles.emptySubTitle}>
            We couldn't find any measurement
            data for your search.
          </Text>

          <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.navigate("Home")}>

            <MaterialIcons name="search" size={20} color="#fff" />

            <Text style={styles.emptyBtnText}>
              Back To Home
            </Text>

          </TouchableOpacity>

        </View>

      </View>
    );
  }

  const measurementData = route.params?.measurementData;

  const [localData, setLocalData] = useState(measurementData);
  const [selectedChild, setSelectedChild] = useState(null);
  const [childDressTemplates, setChildDressTemplates] = useState([]);
  const [selectedChildTemplate, setSelectedChildTemplate] = useState("");
  const [selectedChildTemplateCode, setSelectedChildTemplateCode] = useState("");
  const [showChildTemplateDropdown, setShowChildTemplateDropdown] = useState(false);
  const [newChild, setNewChild] = useState(false);
  const [notes, setNotes] = useState("");
  const [childNotes, setChildNotes] = useState("");
  const [showParentUserName, setShowParentUserName] = useState(null);
  const [showChildUserName, setShowChildUserName] = useState(null);
  const reduxUser = useSelector((state) => state.user.user);

  const parentData = localData?.filter(
    (m) => m.parent_id === null
  );

  const childData = localData?.filter(
    (m) =>
      m.parent_id !== null &&
      m.parent_id === selectedChild?.parent_id
  );

  const latestRecord = parentData?.reduce((latest, current) => {
    if (!latest) return current;

    return new Date(current.measurement_created_at) >
      new Date(latest.measurement_created_at)
      ? current
      : latest;
  }, null);

  const groupedValues = {};
  fields.forEach(({ key }) => {
    groupedValues[key] = [...new Set(
      parentData
        ?.map((item) => item[key])
        .filter((v) => v !== undefined && v !== null && v !== "")
    )];
  });

  const groupedChildValues = {};
  fields.forEach(({ key }) => {
    groupedChildValues[key] = [...new Set(
      childData
        ?.map((item) => item[key])
        .filter((v) => v !== undefined && v !== null && v !== "")
    )];
  });

  const { childName, setChildName } = useMeasurement(clientData, navigation, fields);
  const [showDetails, setShowDetails] = useState(false);
  const [showChildForm, setShowChildForm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState({});
  const [childEditValues, setChildEditValues] = useState({});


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

  const handleEditChange = (key, value) => {
    setEditValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleChildEditChange = (key, value) => {
    setChildEditValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };


  const handleSubmit = async () => {
    if (!clientData?._id) {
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
          client_id: clientData?.client_id || clientData?._id,
          parent_id: null,
          is_default: 0,
          customer_measured_name: clientData?.client_name,
          ...newValues,
        }),
      });

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const data = await res.json();
      const clientId = clientData?.client_id || clientData?._id;

      if (data.success) {
        const res2 = await fetch(
          `${APIURL}/api/measurement?search_value=${clientId}`
        );

        const updated = await res2.json();

        if (updated.success && updated.data.length > 0) {
          setLocalData(updated.data);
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
          client_id: clientData?.client_id || clientData?._id,
          parent_id: measurementData?.find(
            (m) => m.parent_id === 0 || m.parent_id === null
          )?.measurement_id,
          customer_measured_name: childName,
          templet_id: selectedChildTemplateCode,
          measurement_id: selectedChild?.measurement_id ?? null,
          newChild: newChild,
          ...childValues,
        }),
      });

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const data = await res.json();
      const clientId = clientData?.client_id || clientData?._id;

      if (data.success) {
        const res2 = await fetch(
          `${APIURL}/api/measurement?search_value=${clientId}`
        );

        const updated = await res2.json();

        if (updated.success && updated.data.length > 0) {
          setLocalData(updated.data);
          setShowChildForm(false);
          setNewChild(null);
          setShowDetails(true);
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

  const handleEditSubmit = async () => {
    try {
      setLoading(true);
      console.log(latestRecord, "latestRecord")
      const payload = {
        action_code: "INSERT",
        measurement_id: latestRecord?.measurement_id || null,
        client_id: clientData?.client_id || clientData?._id,
        parent_id: null,
        customer_measured_name: clientData?.customer_measured_name || clientData?.client_name,
        templet_id: latestRecord?.template?._id,
        notes: {
          user_id: reduxUser?._id,
          user_image: reduxUser?.image_name,
          user_login_name: reduxUser?.login_name,
          text: notes?.trim(),
        },
      };

      // 🔥 add only edited values
      fields.forEach(({ key }) => {
        if (editValues[key] !== undefined) {
          payload[key] = Number(editValues[key]);
        }
      });


      const res = await fetch(`${APIURL}/api/measurement`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const data = await res.json();
      const clientId = clientData?.client_id || clientData?._id;

      if (data.success) {
        setNotes("");
        const res2 = await fetch(
          `${APIURL}/api/measurement?search_value=${clientId}`
        );

        const updated = await res2.json();
        setLocalData(updated.data);
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleChildEditSubmit = async () => {
    try {
      setLoading(true);

      const payload = {
        action_code: "INSERT",
        measurement_id: selectedChild?.measurement_id,
        client_id: clientData?.client_id || clientData?._id,
        parent_id: selectedChild?.parent_id,
        customer_measured_name: selectedChild?.customer_measured_name,
        templet_id: selectedChild?.template?._id,
        notes: {
          user_id: reduxUser?._id,
          user_image: reduxUser?.image_name,
          user_login_name: reduxUser?.login_name,
          text: childNotes?.trim(),
        }
      };

      fields.forEach(({ key }) => {
        if (childEditValues[key] !== undefined) {
          payload[key] = Number(childEditValues[key]);
        }
      });

      const res = await fetch(`${APIURL}/api/measurement`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const data = await res.json();

      if (data.success) {

        setChildNotes("");

        const clientId = clientData?.client_id || clientData?._id;

        const res2 = await fetch(
          `${APIURL}/api/measurement?search_value=${clientId}`
        );

        if (!res2.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }

        const updated = await res2.json();

        setLocalData(updated.data);   // 🔥 instant update

        // 🔥 keep same child open
        const updatedChild = updated.data
          .filter((m) => m.parent_id !== null)
          .sort(
            (a, b) =>
              new Date(b.measurement_created_at) -
              new Date(a.measurement_created_at)
          )[0];
        setSelectedChild(updatedChild);
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Child update failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getChildDressTemplates();
  }, []);

  const getChildDressTemplates = async () => {
    try {

      const res = await fetch(
        `${APIURL}/api/dress-templets?lang=ar`
      );

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const data = await res.json();

      if (data.success) {

        setChildDressTemplates(data.data || []);

        if (data.data?.length > 0) {

          setSelectedChildTemplate(
            data.data[0].description
          );

          setSelectedChildTemplateCode(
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

        {loading && (
          <View style={styles.loaderOverlay}>
            <ActivityIndicator size="large" color="#2563eb" />
            <Text style={{ marginTop: 10 }}>Saving...</Text>
          </View>
        )}

        {/* 🔥 HEADER */}
        {!showChildForm && (
          <View style={[styles.headerContainer, { marginBottom: 10, direction: 'ltr' }]}>

            <View style={styles.iconRow}>
              <TouchableOpacity
                onPress={() => {
                  if (isEditing) {
                    setIsEditing(false);
                    setEditValues({});
                    return;
                  }
                  if (selectedChild) {
                    setSelectedChild(null);
                    return;
                  }
                  if (showDetails) {
                    setShowDetails(false);
                    setShowChildForm(false);
                    setNewChild(null);
                    setChildName("");
                    setChildValues(
                      Object.fromEntries(fields.map((f) => [f.key, ""]))
                    );
                    return;
                  }
                  navigation.navigate("Home");
                }}
                style={styles.iconBtn}
              >
                <MaterialIcons name="arrow-back" size={24} color="#000" />
              </TouchableOpacity>

              {(!showDetails || selectedChild) && (
                <TouchableOpacity
                  onPress={async () => {
                    if (isEditing) {
                      if (selectedChild) {
                        await handleChildEditSubmit();   // 🔥 child save
                      } else {
                        await handleEditSubmit();        // 🔥 parent save
                      }

                      setIsEditing(false);
                      setEditValues({});
                      setChildEditValues({});
                    } else {
                      if (selectedChild) {
                        const initialValues = {};

                        fields.forEach(({ key }) => {
                          if (selectedChild[key] !== undefined) {
                            initialValues[key] = selectedChild[key].toString();
                          }
                        });

                        setChildEditValues(initialValues);
                      } else {
                        const initialValues = {};

                        fields.forEach(({ key }) => {
                          if (latestRecord && latestRecord[key] !== undefined) {
                            initialValues[key] = latestRecord[key].toString();
                          }
                        });

                        setEditValues(initialValues);
                      }

                      setIsEditing(true);
                    }
                  }}
                  style={styles.iconBtn}
                >
                  <MaterialIcons name={isEditing ? "save" : "edit"} size={22} color="#000" />
                </TouchableOpacity>
              )}
            </View>

            <View style={{ flexDirection: "row", alignItems: "center" }}>

              <Text style={styles.clientName}>
                {clientData?.client_name}
              </Text>

              {localData && localData[0]?.measurement_id && !showDetails && !selectedChild && (
                <TouchableOpacity onPress={() => setShowDetails(true)}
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
          </View>
        )}

        {localData && !localData[0]?.measurement_id && (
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
            <View style={styles.templateContainer}>
              <Text style={styles.templateText}>
                {selectedChild?.template?.ar}
              </Text>
            </View>
            {fields.map(({ key, label, icon }) => (
              <View key={key} style={styles.fieldWrapper}>
                <Text style={styles.floatingLabel}>{label}</Text>

                <View style={styles.row}>
                  <Image source={icon} style={styles.icon} />

                  <View style={styles.inputBox}>
                    <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: 6 }}>

                      {isEditing ? (
                        <View style={styles.valueBoxeditingfield}>
                          <TextInput
                            value={
                              childEditValues[key] ??
                              groupedChildValues[key]?.[groupedChildValues[key].length - 1]?.toString() ??
                              ""
                            }
                            onChangeText={(v) => handleChildEditChange(key, v)}
                            keyboardType="numeric"
                          />
                        </View>
                      ) : (
                        groupedChildValues[key]?.map((val, index) => (
                          <View
                            key={index}
                            style={index > 0 ? styles.valueBox : styles.valueBoxcurrentvalue}
                          >
                            <Text style={index > 0 ? styles.valueText : styles.ValueTextbold}>
                              {val}
                            </Text>
                          </View>
                        ))
                      )}

                    </View>
                  </View>
                </View>
              </View>
            ))}
            <View style={styles.notesContainer}>

              {!isEditing && (
                <Text style={styles.floatingnotesLabel}>
                  ملاحظات
                </Text>
              )}

              <View style={styles.notesBox}>

                {isEditing ? (
                  <TextInput
                    value={childNotes}
                    onChangeText={setChildNotes}
                    multiline
                    placeholder="دوّن الملاحظات"
                    placeholderTextColor="#999"
                    textAlign="right"
                    textAlignVertical="top"
                    style={styles.notesInput}
                  />
                ) : (
                  // <View>
                  //   {[...new Set(
                  //     childData
                  //       ?.filter(item => item.notes?.trim())
                  //       .map(item => item.notes.trim())
                  //   )].map((note, index) => (
                  //     <View key={index}>
                  //       <Text style={styles.notesText}>
                  //         {note}
                  //       </Text>

                  //       <View
                  //         style={{
                  //           height: 1,
                  //           backgroundColor: "#ddd",
                  //           marginVertical: 8,
                  //         }}
                  //       />
                  //     </View>
                  //   ))}
                  // </View>
                  <View>
                    {childData
                      ?.filter(
                        (item) =>
                          item?.notes?.user_id &&
                          item?.notes?.text?.trim()
                      )
                      .map((item, index) => (
                        <View key={index}>

                          <View
                            style={{
                              flexDirection: "row-reverse",
                              alignItems: "center",
                              marginBottom: 8,
                            }}
                          >
                            <TouchableOpacity
                              onPress={() =>
                                setShowChildUserName(
                                  showChildUserName === index ? null : index
                                )
                              }
                            >
                              {item?.notes?.user_image ? (
                                <Image
                                  source={{
                                    uri: item?.notes?.user_image,
                                  }}
                                  style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: 18,
                                    backgroundColor: "#e5e7eb",
                                  }}
                                />
                              ) : (
                                <View
                                  style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: 18,
                                    backgroundColor: "#e5e7eb",
                                    justifyContent: "center",
                                    alignItems: "center",
                                  }}
                                >
                                  <Text
                                    style={{
                                      fontWeight: "700",
                                      color: "#111",
                                    }}
                                  >
                                    {item?.notes?.user_login_name?.[0]?.toUpperCase()}
                                  </Text>
                                </View>
                              )}
                            </TouchableOpacity>

                            {showChildUserName === index && (
                              <Text
                                style={{
                                  marginRight: 10,
                                  fontWeight: "700",
                                  color: "#111",
                                }}
                              >
                                {item?.notes?.user_login_name}
                              </Text>
                            )}
                          </View>

                          <Text style={styles.notesText}>
                            {item?.notes?.text}
                          </Text>

                          <View
                            style={{
                              height: 1,
                              backgroundColor: "#ddd",
                              marginVertical: 8,
                            }}
                          />
                        </View>
                      ))}
                  </View>
                )}

              </View>

            </View>
          </>
        )}

        {/* 🔥 EXPAND SECTION (ONLY WHEN NO CHILD SELECTED) */}
        {!selectedChild && showDetails && !showChildForm && (
          <>
            <View style={styles.expandBox}>
              <View style={styles.addChildContainer}>
                <TouchableOpacity
                  onPress={() => {
                    setShowChildForm(true);
                    setChildName("");
                    setNewChild(true);
                    setChildValues(
                      Object.fromEntries(fields.map((f) => [f.key, ""]))
                    );
                  }}
                  style={styles.addBtn}
                >
                  <MaterialIcons name="person-add" size={26} color="#000" />
                </TouchableOpacity>
              </View>
              <Text style={styles.detail}>{clientData?.client_name}</Text>
              <Text style={styles.detail}>MobileNo: {clientData?.mobile}</Text>

              <View style={styles.line} />
            </View>

            {/* 🔥 CHILD LIST */}
            {localData
              .filter((m) => m.parent_id && m.is_default)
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

              <TouchableOpacity onPress={() => {
                setShowChildForm(false);
                setNewChild(null);
              }}>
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
              <View style={styles.templateContainer}>

                <TouchableOpacity
                  style={styles.dropdownBtn}
                  onPress={() =>
                    setShowChildTemplateDropdown(
                      !showChildTemplateDropdown
                    )
                  }
                >

                  <Text style={styles.dropdownText}>
                    {selectedChildTemplate}
                  </Text>

                  <MaterialIcons
                    name={
                      showChildTemplateDropdown
                        ? "keyboard-arrow-up"
                        : "keyboard-arrow-down"
                    }
                    size={24}
                    color="#000"
                  />

                </TouchableOpacity>

                {showChildTemplateDropdown && (
                  <View style={styles.dropdownOverlay}>
                    <ScrollView
                      nestedScrollEnabled={true}
                      style={styles.dropdownList}
                      showsVerticalScrollIndicator={true}
                    >

                      {childDressTemplates.map((item) => (

                        <TouchableOpacity
                          key={item.code}
                          style={styles.dropdownItem}
                          onPress={() => {

                            setSelectedChildTemplate(
                              item.description
                            );

                            setSelectedChildTemplateCode(
                              item.code
                            );

                            setShowChildTemplateDropdown(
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
              <View style={styles.fieldWrapper}>
                <Text style={styles.floatingLabel}>اسم الطفل</Text>

                <View style={styles.row}>

                  <View style={{ width: 45, height: 45, justifyContent: "center", alignItems: "center" }}>
                    <MaterialIcons name="person" size={26} color="#999" />
                  </View>

                  <View style={styles.inputBox}>
                    <TextInput
                      style={[styles.input, { textAlign: "right" }]}
                      value={childName}
                      onChangeText={setChildName}
                    />
                  </View>

                </View>
              </View>

              {fields.map(({ key, label, icon }) => (
                <View key={key} style={styles.fieldWrapper}>
                  <Text style={styles.floatingLabel}>{label}</Text>

                  <View style={styles.row}>
                    <Image source={icon} style={styles.icon} />

                    <View style={styles.inputBox}>
                      <TextInput
                        style={[styles.input, { textAlign: "right" }]}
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
        <View>
          <View style={styles.templateContainer}>
            {!showDetails && !selectedChild && (
              <Text style={styles.templateText}>
                {latestRecord?.template?.ar}
              </Text>
            )}
          </View>

          {parentData && parentData.length > 0 && !showDetails && !selectedChild &&
            fields.map(({ key, label, icon }) => (
              <View key={key} style={styles.fieldWrapper}>
                <Text style={styles.floatingLabel}>{label}</Text>

                <View style={[styles.row, { flexDirection: "row-reverse" }]}>
                  <Image source={icon} style={styles.icon} />

                  <View style={styles.inputBox}>
                    <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: 6 }}>

                      {isEditing ? (
                        <View style={styles.valueBoxeditingfield}>
                          <TextInput
                            value={
                              editValues[key] ??
                              groupedValues[key]?.[groupedValues[key].length - 1]?.toString() ??
                              ""
                            }
                            onChangeText={(v) => handleEditChange(key, v)}
                            style={{
                              fontSize: 12,
                              fontWeight: "500",
                              textAlign: "center",
                              padding: 0,
                              margin: 0,
                              height: 20,
                            }}
                            keyboardType="numeric"
                          />
                        </View>
                      ) : (
                        // 🔥 NORMAL MODE → ALL VALUES
                        groupedValues[key]?.map((val, index) => (
                          <View key={index} style={index > 0 ? [styles.valueBox] : [styles.valueBoxcurrentvalue]}>
                            <Text style={index > 0 ? [styles.valueText] : [styles.ValueTextbold]}>{val}</Text>
                          </View>
                        ))
                      )}

                    </View>
                  </View>
                </View>
              </View>
            ))}

          {parentData && parentData.length > 0 && !showDetails && !selectedChild && (
            <View style={styles.notesContainer}>
              {!isEditing && (
                <Text style={styles.floatingnotesLabel}>
                  ملاحظات
                </Text>
              )}

              <View style={styles.notesBox}>
                {isEditing ? (
                  <TextInput
                    value={notes}
                    onChangeText={setNotes}
                    multiline
                    placeholder="دوّن الملاحظات"
                    placeholderTextColor="#999"
                    textAlign="right"
                    textAlignVertical="top"
                    style={styles.notesInput}
                  />
                ) : (
                  <View>
                    {parentData
                      ?.filter(
                        (item) =>
                          item?.notes?.user_id &&
                          item?.notes?.text?.trim()
                      )
                      .map((item, index) => (
                        <View key={index}>
                          <View
                            style={{
                              flexDirection: "row-reverse",
                              alignItems: "center",
                              marginBottom: 8,
                            }}
                          >
                            <TouchableOpacity
                              onPress={() =>
                                setShowParentUserName(
                                  showParentUserName === index ? null : index
                                )
                              }
                            >
                              {item?.notes?.user_image ? (
                                <Image
                                  source={{
                                    uri: item?.notes?.user_image,
                                  }}
                                  style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: 18,
                                    backgroundColor: "#e5e7eb",
                                  }}
                                />
                              ) : (
                                <View
                                  style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: 18,
                                    backgroundColor: "#e5e7eb",
                                    justifyContent: "center",
                                    alignItems: "center",
                                  }}
                                >
                                  <Text
                                    style={{
                                      fontWeight: "700",
                                      color: "#111",
                                    }}
                                  >
                                    {item?.notes?.user_login_name?.[0]?.toUpperCase()}
                                  </Text>
                                </View>
                              )}
                            </TouchableOpacity>

                            {showParentUserName === index && (
                              <Text
                                style={{
                                  marginRight: 10,
                                  fontWeight: "700",
                                  color: "#111",
                                }}
                              >
                                {item?.notes?.user_login_name}
                              </Text>
                            )}
                          </View>

                          <Text style={styles.notesText}>
                            {item?.notes?.text}
                          </Text>

                          <View
                            style={{
                              height: 1,
                              backgroundColor: "#ddd",
                              marginVertical: 8,
                            }}
                          />
                        </View>
                      ))}
                  </View>
                )}
              </View>
            </View>
          )}
        </View>


        {localData && !localData[0]?.measurement_id &&
          fields.map(({ key, label, icon }) => (
            <View key={key} style={styles.fieldWrapper}>
              <Text style={styles.floatingLabel}>{label}</Text>

              <View style={styles.row}>
                <Image source={icon} style={styles.icon} />

                <View style={styles.inputBox}>
                  <TextInput
                    style={[styles.input, { textAlign: "right" }]}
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
    </ScrollView >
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
  },

  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  iconBtn: {
    padding: 5,
  },

  childCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    direction: 'ltr',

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
    paddingHorizontal: 15,
    paddingBottom: 5,
  },

  detail: {
    fontSize: 14,
    marginBottom: 5,
    color: "#333",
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
    direction: 'ltr'
  },

  floatingLabel: {
    position: "absolute",
    top: -8,
    right: 70,
    backgroundColor: "#fff",
    paddingHorizontal: 5,
    fontSize: 11,
    color: "#666",
    fontWeight: "600",
    zIndex: 10,
  },

  row: {
    flexDirection: "row-reverse",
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

  valueBox: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    backgroundColor: "#f3f4f6",
  },

  valueBoxeditingfield: {
    paddingHorizontal: 8,
    borderColor: "#ddd",
    borderRadius: 6,
  },

  valueBoxcurrentvalue: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  valueText: {
    fontSize: 12,
    fontWeight: "500",
  },

  ValueTextbold: {
    fontSize: 12,
    fontWeight: "700",
  },

  addChildContainer: {
    alignItems: "flex-end",
    marginBottom: 5,
    direction: 'ltr'
  },

  emptyContainer: {
    flex: 1,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  emptyBackBtn: {
    position: "absolute",
    top: 50,
    left: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 5,

    elevation: 4,
  },

  emptyCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 28,
    paddingVertical: 40,
    paddingHorizontal: 25,
    alignItems: "center",

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,

    elevation: 5,
  },

  emptyIconBox: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 25,
  },

  emptyTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10,
  },

  emptySubTitle: {
    fontSize: 15,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 24,
  },

  emptyBtn: {
    marginTop: 30,
    backgroundColor: "#111827",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 14,
  },

  emptyBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 8,
  },

  templateContainer: {
    alignItems: "flex-end",
    marginBottom: 15,
    paddingHorizontal: 10,
    direction: 'ltr'
  },

  templateText: {
    fontSize: 20,
    fontWeight: "500",
    color: "#000",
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
    minWidth: 180,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    maxHeight: 250,
    borderRadius: 20,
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

  notesContainer: {
    marginBottom: 25,
    position: "relative",
    direction: 'ltr'
  },

  floatingnotesLabel: {
    position: "absolute",
    top: -8,
    right: 30,
    backgroundColor: "#fff",
    paddingHorizontal: 5,
    fontSize: 11,
    color: "#666",
    fontWeight: "600",
    zIndex: 10,
  },

  notesBox: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#fff",
    justifyContent: "flex-end",
    direction: "ltr",
  },

  notesInput: {
    minHeight: 100,
    fontSize: 16,
    textAlign: "right",
    textAlignVertical: "top",
    padding: 0,
  },

  notesText: {
    fontSize: 16,
    textAlign: "right",
    writingDirection: "rtl",
    color: "#000",
  },
});
