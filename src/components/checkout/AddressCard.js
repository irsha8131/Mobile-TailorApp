import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { getCountryById } from "../../utils/countryData";
import AddressFormModal from "./AddressFormModal";
import { useAddresses, withAlertOnError } from "../../context/AddressContext";

export default function AddressCard({ item }) {
  const { editAddress, removeAddress, selectAddress } = useAddresses();
  const [editOpen, setEditOpen] = useState(false);

  const country = item.country ? getCountryById(item.country) : null;

  const handleEditSubmit = withAlertOnError(async (form) => {
    await editAddress(item._id, form, item.default);
  });

  const confirmRemove = () => {
    Alert.alert(
      "Remove Shipping Address",
      "Are you sure you want to remove this shipping address? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Remove",
          style: "destructive",
          onPress: withAlertOnError(async () => {
            await removeAddress(item._id);
          }),
        },
      ]
    );
  };

  const handleSelect = withAlertOnError(async () => {
    await selectAddress(item._id);
  });

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        {item.default && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Ship here</Text>
          </View>
        )}
      </View>

      <Text style={styles.name}>
        {item.name} {item.lastName}
      </Text>

      <View style={styles.details}>
        <Text style={styles.detailText}>
          {item.postalCode} {item.address}
        </Text>
        <Text style={styles.detailText}>{item.city}</Text>
        {country && <Text style={styles.detailText}>{country.name}</Text>}
        <Text style={styles.detailText}>Phone Number: {item.phone}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.linkRow}>
          <TouchableOpacity onPress={() => setEditOpen(true)}>
            <Text style={styles.link}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={confirmRemove}>
            <Text style={[styles.link, { color: "#dc2626" }]}>Remove</Text>
          </TouchableOpacity>
        </View>

        {!item.default && (
          <TouchableOpacity style={styles.selectBtn} onPress={handleSelect}>
            <Text style={styles.selectBtnText}>Select Address</Text>
          </TouchableOpacity>
        )}
      </View>

      <AddressFormModal
        visible={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
        initialValues={item}
        title="Edit Address"
        submitLabel="Update Address"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#000", flexShrink: 1 },
  badge: {
    backgroundColor: "#dcfce7",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: { color: "#16a34a", fontSize: 11, fontWeight: "700" },
  name: { fontSize: 14, fontWeight: "600", color: "#000", marginBottom: 6 },
  details: { gap: 2, marginBottom: 12 },
  detailText: { fontSize: 13, color: "#6b7280" },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  linkRow: { flexDirection: "row", gap: 18 },
  link: { color: "#2563eb", fontSize: 13, fontWeight: "600" },
  selectBtn: {
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  selectBtnText: { fontSize: 12, fontWeight: "700", color: "#000" },
});