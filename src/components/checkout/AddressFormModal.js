import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import CountryPickerModal from "./CountryPickerModal";
import { getCountryById } from "../../utils/countryData";

const EMPTY_FORM = {
  addressName: "",
  name: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  apartment: "",
  city: "",
  country: null,
  postalCode: "",
};

function validate(form) {
  if (form.addressName.trim().length < 2) return "Address Name is required";
  if (form.name.trim().length < 2) return "First Name is required";
  if (form.lastName.trim().length < 2) return "Last Name is required";
  if (!/^\S+@\S+\.\S+$/.test(form.email)) return "Valid email is required";
  if (form.phone.trim().length < 6) return "Phone number is required";
  if (form.address.trim().length < 2) return "Address is required";
  if (form.city.trim().length < 2) return "City is required";
  if (!form.country) return "Country is required";
  if (form.postalCode.trim().length < 2) return "Zip/Postal Code is required";
  return null;
}

export default function AddressFormModal({
  visible,
  onClose,
  onSubmit,
  initialValues = null,
  title = "Add Address",
  submitLabel = "Save Address",
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setForm({ ...EMPTY_FORM, ...(initialValues || {}) });
    }
  }, [visible, initialValues]);

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const selectedCountry = form.country ? getCountryById(form.country) : null;

  const handleSubmit = async () => {
    const error = validate(form);
    if (error) {
      Alert.alert("Missing info", error);
      return;
    }
    try {
      setSaving(true);
      await onSubmit(form);
      onClose();
    } catch (err) {
      Alert.alert("Error", err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 460 }}>
            <Field label="Address Name" value={form.addressName} onChangeText={(v) => setField("addressName", v)} />

            <Row>
              <Field label="First Name" value={form.name} onChangeText={(v) => setField("name", v)} half />
              <Field label="Last Name" value={form.lastName} onChangeText={(v) => setField("lastName", v)} half />
            </Row>

            <Row>
              <Field label="Email" value={form.email} onChangeText={(v) => setField("email", v)} keyboardType="email-address" half />
              <Field label="Phone" value={form.phone} onChangeText={(v) => setField("phone", v)} keyboardType="phone-pad" half />
            </Row>

            <Field label="Address" value={form.address} onChangeText={(v) => setField("address", v)} />
            <Field label="Address Line 2 (optional)" value={form.apartment} onChangeText={(v) => setField("apartment", v)} />

            <Row>
              <Field label="City" value={form.city} onChangeText={(v) => setField("city", v)} half />
              <View style={styles.half}>
                <Text style={styles.label}>Country</Text>
                <TouchableOpacity
                  style={styles.countryBtn}
                  onPress={() => setCountryPickerOpen(true)}
                >
                  <Text style={selectedCountry ? styles.countryText : styles.countryPlaceholder}>
                    {selectedCountry ? selectedCountry.name : "Select country..."}
                  </Text>
                </TouchableOpacity>
              </View>
            </Row>

            <Field label="Zip/Postal Code" value={form.postalCode} onChangeText={(v) => setField("postalCode", v)} />
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit} disabled={saving}>
              <Text style={styles.saveBtnText}>{saving ? "Saving..." : submitLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <CountryPickerModal
        visible={countryPickerOpen}
        value={form.country}
        onSelect={(c) => setField("country", c.id)}
        onClose={() => setCountryPickerOpen(false)}
      />
    </Modal>
  );
}

function Row({ children }) {
  return <View style={styles.row}>{children}</View>;
}

function Field({ label, half, ...props }) {
  return (
    <View style={half ? styles.half : styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    paddingBottom: 28,
  },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 14, color: "#000" },
  row: { flexDirection: "row", gap: 10 },
  half: { flex: 1, marginBottom: 14 },
  field: { marginBottom: 14 },
  label: { fontSize: 13, color: "#374151", marginBottom: 6, fontWeight: "600" },
  input: {
    height: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 12,
  },
  countryBtn: {
    height: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  countryText: { color: "#000" },
  countryPlaceholder: { color: "#9ca3af" },
  actions: { marginTop: 8, gap: 10 },
  saveBtn: {
    height: 50,
    borderRadius: 14,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  saveBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  cancelBtn: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    justifyContent: "center",
    alignItems: "center",
  },
  cancelBtnText: { color: "#000", fontWeight: "600", fontSize: 15 },
});