import { useEffect, useState, useCallback } from "react";
import {
  SafeAreaView,
  Text,
  View,
  TextInput,
  Button,
  FlatList,
  ActivityIndicator,
} from "react-native";
import Constants from "expo-constants";

const WEB_BASE_URL =
  process.env.EXPO_PUBLIC_WEB_BASE_URL || "http://localhost:3000";

export default function App() {
  const [habits, setHabits] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState(null);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${WEB_BASE_URL}/api/habits`);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setHabits(data);
      if (data && data.length > 0) setUserId(data[0]?.userId ?? "");
      setError(null);
    } catch (e) {
      setError(String(e?.message ?? e));
    } finally {
      setLoading(false);
    }
  }, []);

  const add = useCallback(async () => {
    const t = title.trim();
    if (!t) return;
    setLoading(true);
    const optimistic = [
      ...habits,
      { id: "tmp-" + Date.now(), title: t, doneToday: false, userId },
    ];
    setHabits(optimistic);
    setTitle("");
    try {
      const res = await fetch(`${WEB_BASE_URL}/api/habits`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: t, userId }),
      });
      if (!res.ok) {
        setError("Failed to add habit");
        await load();
        return;
      }
    } catch (err) {
      setError(String(err));
    } finally {
      await load();
    }
  }, [title, habits, userId, load]);

  const toggle = useCallback(
    async (id) => {
      const idx = habits.findIndex((h) => h.id === id);
      if (idx >= 0) {
        const copy = [...habits];
        copy[idx] = { ...copy[idx], doneToday: !copy[idx].doneToday };
        setHabits(copy);
      }
      try {
        const res = await fetch(`${WEB_BASE_URL}/api/habits/${id}/toggle`, {
          method: "PATCH",
        });
        if (!res.ok) {
          setError("Toggle failed");
          await load();
        }
      } catch (err) {
        setError(String(err));
        await load();
      }
    },
    [habits, load]
  );

  useEffect(() => {
    load();
  }, []);

  return (
    <SafeAreaView
      style={{ flex: 1, paddingTop: Constants.statusBarHeight, padding: 16 }}
    >
      <Text style={{ fontSize: 22, fontWeight: "600", marginBottom: 8 }}>
        Mini Habits (Mobile)
      </Text>
      {error && <Text style={{ color: "tomato" }}>{error}</Text>}
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Add a habit…"
          style={{ borderWidth: 1, padding: 10, flex: 1, borderRadius: 8 }}
        />
        <Button title="Add" onPress={add} />
        <Button title="Refresh" onPress={load} />
      </View>
      {loading && <ActivityIndicator style={{ marginTop: 16 }} />}
      <FlatList
        style={{ marginTop: 16 }}
        data={habits}
        keyExtractor={(item) => item.id}
        refreshing={loading}
        onRefresh={load}
        renderItem={({ item }) => (
          <View
            style={{
              paddingVertical: 8,
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Text>{item.title}</Text>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <Text>{item.doneToday ? "✅ Done today" : "❌ Not yet"}</Text>
              <Button title="Toggle" onPress={() => toggle(item.id)} />
            </View>
          </View>
        )}
      />
      <Text style={{ marginTop: 16, color: "#666" }}>
        WEB_BASE_URL: {WEB_BASE_URL}
      </Text>
    </SafeAreaView>
  );
}
