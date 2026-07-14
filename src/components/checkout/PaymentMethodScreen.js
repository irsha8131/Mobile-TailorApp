import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import CheckoutSteps from "../../components/checkout/CheckoutSteps";
import OrderSummaryCard from "../../components/checkout/OrderSummaryCard";
import { supabase } from "../../config/supabase";
import { APIURL } from "../../config/config";

const METHODS = [
  { key: "card", label: "Credit / Debit Card", icon: "card-outline" },
  { key: "cod", label: "Cash on Delivery", icon: "cash-outline" },
];

export default function PaymentMethodScreen({ navigation, route }) {
  const { user, cart = [], totalAmount = 0, shippingAddress } = route?.params || {};
  const [selected, setSelected] = useState("card");
  const [placing, setPlacing] = useState(false);

  const placeOrder = async () => {
    try {
      setPlacing(true);

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (!token) {
        Alert.alert("Error", "Access token not found");
        return;
      }

      const res = await fetch(`${APIURL}/api/order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: user?._id,
          items: cart,
          shipping_address_id: shippingAddress?._id,
          payment_method: selected,
          total: totalAmount,
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        Alert.alert("Error", result?.message || "Failed to place order");
        return;
      }

      navigation.navigate("OrderPlaced", { order: result.order });
    } catch (err) {
      Alert.alert("Error", "Something went wrong");
    } finally {
      setPlacing(false);
    }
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

      <CheckoutSteps currentStep={3} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Choose a payment method</Text>

        {METHODS.map((m) => (
          <TouchableOpacity
            key={m.key}
            style={[styles.methodCard, selected === m.key && styles.methodCardActive]}
            onPress={() => setSelected(m.key)}
          >
            <Icon name={m.icon} size={20} color={selected === m.key ? "#2563eb" : "#000"} />
            <Text style={styles.methodLabel}>{m.label}</Text>
            <View style={[styles.radio, selected === m.key && styles.radioActive]} />
          </TouchableOpacity>
        ))}

        <View style={{ marginTop: 20 }}>
          <OrderSummaryCard
            defaultAddress={shippingAddress}
            subtotal={totalAmount}
            shipping={0}
            vat={0}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Shipping Info</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextBtn} onPress={placeOrder} disabled={placing}>
          {placing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.nextBtnText}>Place Order</Text>
          )}
        </TouchableOpacity>
      </View>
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
  sectionTitle: { fontSize: 14, color: "#6b7280", marginBottom: 16 },
  methodCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  methodCardActive: { borderColor: "#2563eb", backgroundColor: "#eff6ff" },
  methodLabel: { flex: 1, fontSize: 15, fontWeight: "600", color: "#000" },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#d1d5db",
  },
  radioActive: { borderColor: "#2563eb", backgroundColor: "#2563eb" },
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
    justifyContent: "center",
    alignItems: "center",
  },
  nextBtnText: { fontSize: 15, fontWeight: "700", color: "#fff" },
});