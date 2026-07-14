import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";

const STEPS = [
  { key: 1, label: "Order Summary", icon: "receipt-outline" },
  { key: 2, label: "Shipping Info", icon: "location-outline" },
  { key: 3, label: "Payment Method", icon: "card-outline" },
  { key: 4, label: "Order Placed", icon: "checkmark-done-outline" },
];

export default function CheckoutSteps({ currentStep = 1 }) {
  return (
    <View style={styles.row}>
      {STEPS.map((step, idx) => {
        const isDone = step.key < currentStep;
        const isActive = step.key === currentStep;

        return (
          <React.Fragment key={step.key}>
            <View style={styles.stepItem}>
              <View
                style={[
                  styles.iconWrap,
                  isDone && styles.iconWrapDone,
                  isActive && styles.iconWrapActive,
                ]}
              >
                {isDone ? (
                  <Icon name="checkmark" size={14} color="#fff" />
                ) : (
                  <Icon
                    name={step.icon}
                    size={14}
                    color={isActive ? "#2563eb" : "#9ca3af"}
                  />
                )}
              </View>
              <Text
                style={[
                  styles.label,
                  isActive && styles.labelActive,
                  isDone && styles.labelDone,
                ]}
                numberOfLines={1}
              >
                {step.label}
              </Text>
            </View>

            {idx < STEPS.length - 1 && (
              <View
                style={[
                  styles.connector,
                  step.key < currentStep && styles.connectorDone,
                ]}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#ececec",
  },
  stepItem: {
    alignItems: "center",
    width: 74,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: "#e5e7eb",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  iconWrapActive: {
    borderColor: "#2563eb",
  },
  iconWrapDone: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a",
  },
  label: {
    fontSize: 10,
    color: "#9ca3af",
    marginTop: 6,
    textAlign: "center",
  },
  labelActive: {
    color: "#2563eb",
    fontWeight: "700",
  },
  labelDone: {
    color: "#16a34a",
    fontWeight: "600",
  },
  connector: {
    flex: 1,
    height: 1,
    backgroundColor: "#e5e7eb",
    marginBottom: 16,
  },
  connectorDone: {
    backgroundColor: "#16a34a",
  },
});