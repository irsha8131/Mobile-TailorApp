import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import CheckoutSteps from "../../components/checkout/CheckoutSteps";

export default function OrderPlacedScreen({ navigation, route }) {
  const { order } = route?.params || {};

  return (
    <View style={styles.container}>
      <CheckoutSteps currentStep={4} />

      <View style={styles.body}>
        <View style={styles.iconWrap}>
          <Icon name="checkmark-circle" size={72} color="#16a34a" />
        </View>

        <Text style={styles.title}>Order Placed Successfully!</Text>
        <Text style={styles.subtitle}>
          {order?._id
            ? `Your order #${order._id} has been confirmed.`
            : "Your order has been confirmed."}
        </Text>

        <TouchableOpacity
          style={styles.btn}
          onPress={() => navigation.popToTop()}
        >
          <Text style={styles.btnText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  body: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  iconWrap: { marginBottom: 20 },
  title: { fontSize: 20, fontWeight: "800", color: "#000", marginBottom: 8, textAlign: "center" },
  subtitle: { fontSize: 14, color: "#6b7280", textAlign: "center", marginBottom: 30 },
  btn: {
    height: 52,
    paddingHorizontal: 32,
    borderRadius: 14,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});