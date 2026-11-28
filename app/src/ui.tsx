import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export const color = {
  background: "#F5F5EF",
  paper: "#FFFFFF",
  ink: "#222321",
  muted: "#575B54",
  line: "#DCDDD4",
  yellow: "#FFB800",
  pale: "#FFF0B5",
  green: "#E0EFE4",
  red: "#FBE5E1",
  error: "#8A291D",
};

export const styles = StyleSheet.create({
  card: { backgroundColor: color.paper, borderColor: color.line, borderWidth: 1, borderRadius: 20, padding: 16, gap: 12 },
  title: { fontSize: 30, fontWeight: "700", letterSpacing: -0.8, color: color.ink },
  heading: { fontSize: 20, fontWeight: "700", color: color.ink },
  label: { fontSize: 15, fontWeight: "600", color: color.ink },
  body: { fontSize: 16, lineHeight: 23, color: color.ink },
  muted: { fontSize: 14, lineHeight: 20, color: color.muted },
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  field: { gap: 6 },
  input: { minHeight: 46, borderRadius: 12, borderWidth: 1, borderColor: color.line, backgroundColor: color.paper, paddingHorizontal: 12, paddingVertical: 10, color: color.ink, fontSize: 16 },
  button: { minHeight: 46, justifyContent: "center", alignItems: "center", borderRadius: 12, borderWidth: 1, borderColor: color.line, backgroundColor: color.paper, paddingVertical: 10, paddingHorizontal: 12 },
  primary: { backgroundColor: color.yellow, borderColor: color.yellow },
  selected: { backgroundColor: color.pale, borderColor: color.ink },
  disabled: { opacity: 0.48 },
  pressed: { opacity: 0.72 },
  buttonText: { color: color.ink, fontSize: 14, fontWeight: "700", textAlign: "center" },
  error: { backgroundColor: color.red, padding: 12, borderRadius: 12, color: color.error, fontSize: 15, lineHeight: 21 },
});

export function Button({ label, accessibilityLabel, onPress, primary, selected, disabled }: {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  primary?: boolean;
  selected?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, selected }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button, primary && styles.primary, selected && styles.selected,
        disabled && styles.disabled, pressed && styles.pressed,
      ]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function Heading({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.field}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      <Text style={styles.muted}>{description}</Text>
    </View>
  );
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.heading}>{title}</Text>
      {children}
    </View>
  );
}
