import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { supabase } from "../config/supabase";
import { APIURL } from "../config/config";

const AddressContext = createContext(null);

export function AddressProvider({ children, userId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const getToken = async () => {
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token;
  };

  const loadAddresses = useCallback(async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const token = await getToken();
      if (!token) return;

      const res = await fetch(
        `${APIURL}/api/delivery-address?user_id=${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await res.json();

      if (data.success) {
        const formatted = (data.addresses || []).map((item) => ({
          ...item,
          title: item.address_name,
          addressName: item.address_name,
          name: item.first_name,
          lastName: item.last_name,
          apartment: item.address_line_2,
          postalCode: item.zip_code,
          country: item.country_id,
          default: item.is_default,
        }));
        setItems(formatted);
      }
    } catch (err) {
      console.log("loadAddresses error:", err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) loadAddresses();
  }, [userId, loadAddresses]);

  const createAddress = async (form) => {
    const token = await getToken();
    const res = await fetch(`${APIURL}/api/delivery-address`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        user_id: userId,
        address_name: form.addressName,
        first_name: form.name,
        last_name: form.lastName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        address_line_2: form.apartment,
        city: form.city,
        country_id: form.country,
        zip_code: form.postalCode,
        is_default: items.length === 0,
      }),
    });
    const result = await res.json();
    if (!result.success) throw new Error(result.message || "Failed to add address");
    await loadAddresses();
  };

  const editAddress = async (id, form, isDefault) => {
    const token = await getToken();
    const res = await fetch(`${APIURL}/api/delivery-address`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        _id: id,
        address_name: form.addressName,
        first_name: form.name,
        last_name: form.lastName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        address_line_2: form.apartment,
        city: form.city,
        country_id: form.country,
        zip_code: form.postalCode,
        is_default: isDefault,
      }),
    });
    const result = await res.json();
    if (!result.success) throw new Error(result.message || "Failed to update address");
    await loadAddresses();
  };

  const removeAddress = async (id) => {
    const token = await getToken();
    const res = await fetch(`${APIURL}/api/delivery-address?_id=${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const result = await res.json();
    if (!result.success) throw new Error(result.message || "Failed to remove address");
    await loadAddresses();
  };

  const selectAddress = async (id) => {
    const token = await getToken();
    const res = await fetch(`${APIURL}/api/delivery-address/update`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ user_id: userId, id, is_default: true }),
    });
    const result = await res.json();
    if (!result.success) throw new Error(result.message || "Failed to select address");
    await loadAddresses();
  };

  const defaultAddress = items.find((i) => i.default) || items[0] || null;

  return (
    <AddressContext.Provider
      value={{
        items,
        loading,
        defaultAddress,
        loadAddresses,
        createAddress,
        editAddress,
        removeAddress,
        selectAddress,
      }}
    >
      {children}
    </AddressContext.Provider>
  );
}

export function useAddresses() {
  const ctx = useContext(AddressContext);
  if (!ctx) throw new Error("useAddresses must be used within an AddressProvider");
  return ctx;
}

// small helper so screens don't need try/catch boilerplate for the mutation calls
export function withAlertOnError(fn) {
  return async (...args) => {
    try {
      await fn(...args);
    } catch (err) {
      Alert.alert("Error", err.message || "Something went wrong");
    }
  };
}