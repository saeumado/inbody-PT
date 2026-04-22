import { useState } from "react";
import { Pressable, SafeAreaView, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { supabase } from "../../lib/supabase";
import { colors, spacing } from "../../constants/theme";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    router.replace("/(tabs)/dashboard");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, padding: spacing.lg, justifyContent: "center" }}>
      <Text style={{ color: colors.text, fontSize: 34, fontWeight: "800" }}>FitCore</Text>
      <Text style={{ color: colors.muted, marginTop: 8, marginBottom: spacing.lg }}>
        Sign in with Supabase email auth to start the scan-to-plan flow.
      </Text>
      <View style={{ gap: spacing.sm }}>
        <TextInput value={email} onChangeText={setEmail} placeholder="Email" placeholderTextColor={colors.muted} autoCapitalize="none" style={inputStyle} />
        <TextInput value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor={colors.muted} secureTextEntry style={inputStyle} />
      </View>
      {error ? <Text style={{ color: colors.danger, marginTop: spacing.sm }}>{error}</Text> : null}
      <Pressable onPress={submit} style={buttonStyle}>
        <Text style={{ color: "#081217", fontWeight: "800" }}>{isLoading ? "Signing in..." : "Sign In"}</Text>
      </Pressable>
      <Pressable onPress={() => router.push("/(auth)/register")} style={{ marginTop: spacing.md }}>
        <Text style={{ color: colors.accentAlt }}>Need an account? Create one</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const inputStyle = {
  backgroundColor: colors.card,
  color: colors.text,
  borderRadius: 14,
  paddingHorizontal: 14,
  paddingVertical: 14
} as const;

const buttonStyle = {
  backgroundColor: colors.accent,
  borderRadius: 14,
  paddingVertical: 16,
  alignItems: "center",
  marginTop: spacing.lg
} as const;
