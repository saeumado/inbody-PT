import { useState } from "react";
import { Pressable, SafeAreaView, Text, TextInput } from "react-native";
import { router } from "expo-router";
import { supabase } from "../../lib/supabase";
import { colors, spacing } from "../../constants/theme";

export default function RegisterScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const submit = async () => {
    const { error } = await supabase.auth.signUp({ email, password });
    setMessage(error ? error.message : "Check your email to confirm your account.");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, padding: spacing.lg, justifyContent: "center", gap: spacing.sm }}>
      <Text style={{ color: colors.text, fontSize: 30, fontWeight: "800" }}>Create Account</Text>
      <TextInput value={email} onChangeText={setEmail} placeholder="Email" placeholderTextColor={colors.muted} autoCapitalize="none" style={inputStyle} />
      <TextInput value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor={colors.muted} secureTextEntry style={inputStyle} />
      <Pressable onPress={submit} style={buttonStyle}>
        <Text style={{ color: "#081217", fontWeight: "800" }}>Register</Text>
      </Pressable>
      {message ? <Text style={{ color: colors.muted }}>{message}</Text> : null}
      <Pressable onPress={() => router.back()}>
        <Text style={{ color: colors.accentAlt }}>Back to login</Text>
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
  marginTop: spacing.md
} as const;
