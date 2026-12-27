import React, {useEffect, useState} from "react";
import {SafeAreaView, View, Text, TextInput, Button, StyleSheet, Alert, ScrollView} from "react-native";

const API_URL = "http://10.0.2.2:8000";
const WS_URL = "ws://10.0.2.2:8000";

export default function App() {
  const [tracking, setTracking] = useState("");
  const [status, setStatus] = useState("OUT_FOR_DELIVERY");
  const [location, setLocation] = useState("Chennai Delivery Hub");
  const [note, setNote] = useState("Agent updated shipment");

  async function updatePackage() {
    if (!tracking.trim()) {
      Alert.alert("Enter tracking number");
      return;
    }
    const response = await fetch(`${API_URL}/packages/${tracking}/status`, {
      method: "PATCH",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        status,
        location,
        latitude: 13.0827,
        longitude: 80.2707,
        note
      })
    });
    if (response.ok) Alert.alert("Success", "Package status updated");
    else Alert.alert("Error", "Package not found or server unavailable");
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>🚚 PackageTrack Agent</Text>
        <Text style={styles.subtitle}>Delivery status control panel</Text>

        <Text style={styles.label}>Tracking number</Text>
        <TextInput style={styles.input} value={tracking} onChangeText={setTracking} placeholder="PKG-XXXXXXXX" />

        <Text style={styles.label}>Status</Text>
        <TextInput style={styles.input} value={status} onChangeText={setStatus} />

        <Text style={styles.label}>Location</Text>
        <TextInput style={styles.input} value={location} onChangeText={setLocation} />

        <Text style={styles.label}>Note</Text>
        <TextInput style={styles.input} value={note} onChangeText={setNote} />

        <Button title="Update Delivery Status" onPress={updatePackage} />

        <View style={styles.info}>
          <Text>Suggested statuses:</Text>
          <Text>• PICKED_UP</Text>
          <Text>• IN_TRANSIT</Text>
          <Text>• OUT_FOR_DELIVERY</Text>
          <Text>• DELIVERED</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:"#f4f7fb"},
  container:{padding:24},
  title:{fontSize:28,fontWeight:"700",marginBottom:6},
  subtitle:{color:"#667085",marginBottom:28},
  label:{fontWeight:"600",marginTop:12,marginBottom:5},
  input:{backgroundColor:"#fff",borderWidth:1,borderColor:"#ccd5e1",borderRadius:8,padding:12},
  info:{backgroundColor:"#fff",padding:16,borderRadius:10,marginTop:24,gap:5}
});
