import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import CheckoutSteps from "../../components/checkout/CheckoutSteps";
import AddressCard from "../../components/checkout/AddressCard";
import AddressFormModal from "../../components/checkout/AddressFormModal";
import OrderSummaryCard from "../../components/checkout/OrderSummaryCard";
import { AddressProvider, useAddresses, withAlertOnError } from "../../context/AddressContext";

export default function ShippingInfoScreen({ navigation, route }) {
  const { user, cart = [], totalAmount = 0 } = route?.params || {};

  return (
    <AddressProvider userId={user?._id}>
      <ShippingInfoBody
        navigation={navigation}
        cart={cart}
        totalAmount={totalAmount}
        user={user}
      />
    </AddressProvider>
  );
}

function ShippingInfoBody({ navigation, cart, totalAmount, user }) {
  const { items, loading, defaultAddress, createAddress } = useAddresses();
  const [addOpen, setAddOpen] = useState(false);

  const handleCreate = withAlertOnError(async (form) => {
    await createAddress(form);
  });

  const handleNext = () => {
    if (!defaultAddress) {
      Alert.alert("Select an address", "Please add or select a shipping address to continue.");
      return;
    }
    navigation.navigate("PaymentMethod", {
      user,
      cart,
      totalAmount,
      shippingAddress: defaultAddress,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 24 }} />
      </View>

      <CheckoutSteps currentStep={2} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Enter and confirm your delivery address</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => setAddOpen(true)}>
            <Icon name="add" size={16} color="#000" />
            <Text style={styles.addBtnText}>Add Address</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <Text style={styles.muted}>Loading addresses...</Text>
        ) : items.length === 0 ? (
          <Text style={styles.muted}>No saved addresses yet. Add one to continue.</Text>
        ) : (
          items.map((item) => <AddressCard key={item._id} item={item} />)
        )}

        <View style={{ marginTop: 20 }}>
          <OrderSummaryCard
            defaultAddress={defaultAddress}
            addressLoading={loading}
            subtotal={totalAmount}
            shipping={0}
            vat={0}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Order Summary</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
          <Text style={styles.nextBtnText}>Payment Method</Text>
          <Icon name="arrow-forward" size={16} color="#fff" />
        </TouchableOpacity>
      </View>

      <AddressFormModal
        visible={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleCreate}
        title="Add Address"
        submitLabel="Save Address"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#ececec",
  },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#000" },
  scrollContent: { padding: 18, paddingBottom: 40 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    gap: 10,
  },
  sectionTitle: { fontSize: 14, color: "#6b7280", flex: 1 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addBtnText: { fontSize: 12, fontWeight: "700", color: "#000" },
  muted: { color: "#9ca3af", fontSize: 14 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 18,
    borderTopWidth: 1,
    borderTopColor: "#ececec",
    gap: 12,
  },
  backBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    justifyContent: "center",
    alignItems: "center",
  },
  backBtnText: { fontSize: 15, fontWeight: "700", color: "#000" },
  nextBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#000",
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  nextBtnText: { fontSize: 15, fontWeight: "700", color: "#fff" },
});