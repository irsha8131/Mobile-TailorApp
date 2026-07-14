import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { getCountryById } from "../../utils/countryData";

export default function OrderSummaryCard({
  defaultAddress,
  addressLoading,
  subtotal = 0,
  shipping = 0,
  vat = 0,
  currency = "KWD",
}) {
  const total = subtotal + shipping + vat;
  const country = defaultAddress?.country ? getCountryById(defaultAddress.country) : null;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Order Summary</Text>

      <View style={styles.section}>
        {addressLoading ? (
          <Text style={styles.muted}>Loading address...</Text>
        ) : defaultAddress ? (
          <>
            <Text style={styles.shipTo}>Shipping to {defaultAddress.title}</Text>
            <Text style={styles.muted}>
              {defaultAddress.name} {defaultAddress.lastName}
            </Text>
            <Text style={styles.muted}>{defaultAddress.address}</Text>
            <Text style={styles.muted}>
              {defaultAddress.postalCode}, {defaultAddress.city}
            </Text>
            {country && <Text style={styles.muted}>{country.name}</Text>}
          </>
        ) : (
          <Text style={styles.muted}>No address selected</Text>
        )}
      </View>

      <View style={styles.divider} />

      <Text style={styles.sectionLabel}>Price Details</Text>

      <PriceRow label="Subtotal" value={subtotal} currency={currency} />
      <PriceRow label="Shipping" value={shipping} currency={currency} />
      <PriceRow label="VAT" value={vat} currency={currency} />

      <View style={styles.divider} />

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>
          {currency} {total.toFixed(2)}
        </Text>
      </View>
    </View>
  );
}

function PriceRow({ label, value, currency }) {
  return (
    <View style={styles.priceRow}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.priceValue}>
        {currency} {Number(value).toFixed(2)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#f8f8f8",
    borderRadius: 16,
    padding: 18,
  },
  title: { fontSize: 16, fontWeight: "700", color: "#000", marginBottom: 12 },
  section: { marginBottom: 8 },
  shipTo: { fontSize: 14, fontWeight: "700", color: "#000", marginBottom: 4 },
  muted: { fontSize: 13, color: "#6b7280", marginBottom: 2 },
  divider: { height: 1, backgroundColor: "#e5e7eb", marginVertical: 12 },
  sectionLabel: { fontSize: 14, fontWeight: "700", color: "#000", marginBottom: 8 },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  priceValue: { fontSize: 13, fontWeight: "600", color: "#000" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: { fontSize: 14, color: "#6b7280" },
  totalValue: { fontSize: 18, fontWeight: "800", color: "#000" },
});