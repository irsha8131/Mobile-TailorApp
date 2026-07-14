import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Provider, useDispatch } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { I18nManager } from "react-native";
import RNRestart from "react-native-restart";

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
import CreateProductScreen from "./src/components/CreateProductScreen";
import BranchesScreen from "./src/components/BranchesScreen";
import ProductDetailsScreen from "./src/components/ProductDetailsScreen"
import ViewProductScreen from "./src/components/ViewProductScreen"
import ColorsScreen from "./src/components/ColorsScreen";
import CartScreen from "./src/components/CartScreen";
import WishlistScreen from "./src/components/WishlistScreen";
import ShopScreen from "./src/components/ShopScreen";
import UserHomePage from "./src/screens/UserHomePage";
import { APIURL } from "./src/config/config";
import ShippingInfoScreen from "./src/components/checkout/ShippingInfoScreen";
import PaymentMethodScreen from "./src/components/checkout/PaymentMethodScreen";
import OrderPlacedScreen from "./src/components/checkout/OrderPlacedScreen";

const Stack = createNativeStackNavigator();

function AppNavigator() {
    const dispatch = useDispatch();
    const [initialRoute, setInitialRoute] = useState(null);

    // useEffect(() => {
    //     const loadUser = async () => {
    //         try {
    //             const stored = await AsyncStorage.getItem("user");
    //             if (stored) {
    //                 const user = JSON.parse(stored);
    //                 dispatch(setUser(user));
    //                 // setInitialRoute("Home");
    //                 setInitialRoute("VideoScreen");
    //             } else {
    //                 setInitialRoute("Login");
    //             }
    //         } catch {
    //             setInitialRoute("Login");
    //         }
    //     };
    //     loadUser();
    // }, []);

    useEffect(() => {

        const enableRTL = async () => {

            if (!I18nManager.isRTL) {

                I18nManager.allowRTL(true);
                I18nManager.forceRTL(true);

                RNRestart.restart();

                return;
            }

            loadUser();
        };

        // const loadUser = async () => {

        //     try {
        //         const stored = await AsyncStorage.getItem("user");
        //         if (stored) {
        //             const user = JSON.parse(stored);
        //             dispatch(setUser(user));
        //             setInitialRoute("Home");
        //         } else {
        //             setInitialRoute("VideoScreen");
        //         }
        //     } catch {
        //         setInitialRoute("Login");
        //     }
        // };

        const loadUser = async () => {
            try {
                const stored = await AsyncStorage.getItem("user");

                if (stored) {

                    const savedUser = JSON.parse(stored);

                    const res = await fetch(
                        `${APIURL}/api/me?user_id=${savedUser._id}`
                    );

                    const data = await res.json();

                    if (data.success) {
                        dispatch(setUser(data.user));
                        await AsyncStorage.setItem(
                            "user",
                            JSON.stringify(data.user)
                        );
                    } else {
                        dispatch(setUser(savedUser));
                    }
                    setInitialRoute("Home");
                } else {
                    setInitialRoute("VideoScreen");
                }

            } catch (err) {

                console.log("loadUser error:", err);

                const stored = await AsyncStorage.getItem("user");

                if (stored) {
                    const savedUser = JSON.parse(stored);
                    dispatch(setUser(savedUser));
                    setInitialRoute("Home");
                } else {
                    setInitialRoute("VideoScreen");
                }
            }
        };

        enableRTL();



    }, []);


    if (!initialRoute) return null;
    return (
        <Stack.Navigator initialRouteName={initialRoute}>
            <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={Register} options={{ headerShown: false }} />
            <Stack.Screen name="Home" component={Home} options={{ headerShown: false }} />
            <Stack.Screen name="AddClient" component={AddClient} options={{ headerShown: false }} />
            <Stack.Screen name="Profile" component={Profile} />
            <Stack.Screen name="Dashboard" component={Dashboard} options={{ headerShown: false }} />
            <Stack.Screen name="Measurements" component={Measurements} options={{ headerShown: false }} />
            <Stack.Screen name="VideoScreen" component={VideoScreen} options={{ headerShown: false }} />
            <Stack.Screen name="CreateProductScreen" component={CreateProductScreen} options={{ headerShown: false }} />
            <Stack.Screen name="BranchesScreen" component={BranchesScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ProductDetailsScreen" component={ProductDetailsScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ViewProductScreen" component={ViewProductScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ColorsScreen" component={ColorsScreen} options={{ headerShown: false }} />
            <Stack.Screen name="CartScreen" component={CartScreen} options={{ headerShown: false }} />
            <Stack.Screen name="WishlistScreen" component={WishlistScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ShopScreen" component={ShopScreen} options={{ headerShown: false }} />
            <Stack.Screen name="UserHomePage" component={UserHomePage} options={{ headerShown: false }} />
            <Stack.Screen name="ShippingInfo" component={ShippingInfoScreen} options={{ headerShown: false }} />
            <Stack.Screen name="PaymentMethod" component={PaymentMethodScreen} options={{ headerShown: false }} />
            <Stack.Screen name="OrderPlaced" component={OrderPlacedScreen} options={{ headerShown: false }} />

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