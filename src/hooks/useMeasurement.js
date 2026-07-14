import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { APIURL } from "../config/config";

export const useMeasurement = (clientData, navigation, fields, selectedTemplateCode) => {
    const clientId = clientData?._id;
    const [childName, setChildName] = useState("");
    const [values, setValues] = useState({});


    useEffect(() => {
        if (clientData) {
            setValues(
                Object.fromEntries(
                    fields.map((f) => [
                        f.key,
                        clientData?.[f.key]?.toString() || "",
                    ])
                )
            );
        }
    }, [clientData]);

    const handleChange = (key, value) => {
        setValues({ ...values, [key]: value });
    };

    const handleSubmit = async (Id, customer_measured_name, notes) => {
        if (!clientId) {
            Alert.alert("Error", "Client ID missing");
            return;
        }

        try {
            const res = await fetch(
                `${APIURL}/api/measurement`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        action_code: "INSERT",
                        client_id: clientId,
                        is_default: 0,
                        parent_id: Id,
                        customer_measured_name: customer_measured_name,
                        templet_id: selectedTemplateCode,
                        notes: notes,
                        ...values,

                    }),
                }
            );

            const data = await res.json();

            if (data.success) {
                Alert.alert("Success", "Measurement Saved");

                // 🔥 GET API
                const res2 = await fetch(
                    `${APIURL}/api/measurement?search_value=${clientId}`
                );

                const updatedData = await res2.json();

                if (updatedData.success && updatedData.data.length > 0) {
                    navigation.replace("Dashboard", {
                        clientData: updatedData.data[0],
                        measurementData: updatedData.data, // 🔥 VERY IMPORTANT
                    });
                } else {
                    navigation.replace("Home");
                }
            } else {
                Alert.alert("Error", data.message);
            }
        } catch (err) {
            console.log(err);
            Alert.alert("Error", "API Failed");
        }
    };

    return {
        values,
        handleChange,
        handleSubmit,
        childName,
        setChildName,
    };
};