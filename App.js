import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Provider, useDispatch } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { store } from "./src/redux/store";
import { setUser } from "./src/redux/userSlice";

import Login from "./src/screens/Login";
import Register from "./src/screens/Register";
import Home from "./src/screens/Home";
import AddClient from "./src/screens/AddClient";
import Profile from "./src/screens/Profile";
import Dashboard from "./src/screens/Dashboard";
import Measurements from "./src/screens/Measurements";
import VideoScreen from "./src/screens/VideoScreen";
import NewVideoFile from "./src/components/NewVideoFile";

const Stack = createNativeStackNavigator();

function AppNavigator() {
    const dispatch = useDispatch();
    const [initialRoute, setInitialRoute] = useState(null);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const stored = await AsyncStorage.getItem("user");
                if (stored) {
                    const user = JSON.parse(stored);
                    dispatch(setUser(user));
                    // setInitialRoute("Home");
                    setInitialRoute("VideoScreen");
                } else {
                    setInitialRoute("Login");
                }
            } catch {
                setInitialRoute("Login");
            }
        };
        loadUser();
    }, []);

    if (!initialRoute) return null;
    return (
        <Stack.Navigator initialRouteName={initialRoute}>
            <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={Register} />
            <Stack.Screen name="Home" component={Home} options={{ headerShown: false }} />
            <Stack.Screen name="AddClient" component={AddClient} options={{ headerShown: false }} />
            <Stack.Screen name="Profile" component={Profile} />
            <Stack.Screen name="Dashboard" component={Dashboard} options={{ headerShown: false }} />
            <Stack.Screen name="Measurements" component={Measurements} options={{ headerShown: false }} />
            <Stack.Screen name="NewVideoFile" component={NewVideoFile} options={{ headerShown: false }} />
            <Stack.Screen name="VideoScreen" component={VideoScreen} options={{ headerShown: false }} />

        </Stack.Navigator>
    );
}

export default function App() {
    return (
        <Provider store={store}>
            <NavigationContainer>
                <AppNavigator />
            </NavigationContainer>
        </Provider>
    );
}