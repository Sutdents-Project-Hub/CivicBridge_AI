import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { MobileDemo, MobileLocale, MobileMatch } from "../../web/lib/domain/mobile";
import type { Opportunity } from "../../web/lib/domain/types";
import type { Copy } from "./copy";
import { Button, Group, color, styles } from "./ui";

export type Selection = { id: string; match?: MobileMatch };
export const matchStates = ["eligible", "needs_info", "blocked"] as const;
const matchColor = { eligible: color.green, needs_info: color.pale, blocked: color.red };
const checkColor = { pass: color.green, unknown: color.pale, fail: color.red };

function Tag({ label, background }: { label: string; background: string }) {
  return <Text style={[activityStyles.tag, { backgroundColor: background }]}>{label}</Text>;
}

function schedule(activity: Opportunity) {
  return activity.startAt.slice(0, 10) + " · " + activity.startAt.slice(11, 16) +
    "–" + activity.endAt.slice(11, 16) + " (UTC+8)";
}

export function ActivityCard({ activity, match, select, t }: {
  activity: Opportunity;
  match?: MobileMatch;
  select: (item: Selection) => void;
  t: Copy;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Tag label={match ? t[match.eligibility] : t[activity.status]} background={match ? matchColor[match.eligibility] : color.background} />
        <Text style={styles.muted}>{t[activity.venueType]}</Text>
      </View>
      <Text style={styles.heading} accessibilityRole="header">{activity.title}</Text>
      <Text style={styles.muted}>{schedule(activity)} · {activity.locationText}</Text>
      {match?.score !== undefined ? <Text style={styles.label}>{t.strength} · {match.score}/100</Text> : null}
      <Button label={match ? t.reasons : t.detail}
        accessibilityLabel={(match ? t.reasons : t.detail) + " · " + activity.title}
        onPress={() => select({ id: activity.id, match })} />
    </View>
  );
}

export function ActivityDetail({ selected, activity, dismiss, credentials, locale, t }: {
  selected: Selection;
  activity: Opportunity;
  dismiss: () => void;
  credentials: MobileDemo["credentials"];
  locale: MobileLocale;
  t: Copy;
}) {
  const names = activity.requiredCredentials.map((code) => credentials.find((item) => item.code === code)?.name[locale] ?? code);
  return (
    <Modal visible onRequestClose={dismiss} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={activityStyles.sheet} accessibilityViewIsModal>
        <View style={activityStyles.sheetHeader}>
          <Text style={styles.label}>{t.detail}</Text>
          <Button label={t.close} onPress={dismiss} />
        </View>
        <ScrollView contentContainerStyle={activityStyles.content}>
          <Text accessibilityRole="header" style={styles.title}>{activity.title}</Text>
          <Text style={styles.body}>{activity.description}</Text>
          <View style={styles.row}>
            <Tag label={t[activity.status]} background={color.background} />
            <Text style={styles.muted}>{t[activity.venueType]}</Text>
          </View>
          <Text style={styles.muted}>{schedule(activity)} · {activity.locationText}</Text>
          <Text style={styles.body}>{t.minimumAge} · {activity.minimumAge ?? t.noMinimum}</Text>
          {names.length > 0 ? <Text style={styles.body}>{t.required} · {names.join(", ")}</Text> : null}
          {activity.guardianConsentRequired ? <Text style={styles.body}>{t.guardianRequired}</Text> : null}
          {activity.supervisionRequired ? <Text style={styles.body}>{t.supervisionRequired}</Text> : null}
          {selected.match ? (
            <Group title={t.reasons}>
              {selected.match.checks.map((check) => (
                <View key={check.ruleId} style={styles.field}>
                  <View style={styles.row}>
                    <Tag label={check.status === "unknown" ? t.unknownCheck : t[check.status]} background={checkColor[check.status]} />
                  </View>
                  <Text style={styles.body}>{check.displayReason[locale]}</Text>
                </View>
              ))}
            </Group>
          ) : null}
          <Text style={styles.muted}>{t.source} · {activity.source.evidenceRef}</Text>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const activityStyles = StyleSheet.create({
  tag: { color: color.ink, fontWeight: "700", paddingVertical: 5, paddingHorizontal: 9, borderRadius: 6, overflow: "hidden" },
  sheet: { flex: 1, backgroundColor: color.background },
  sheetHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingVertical: 8 },
  content: { padding: 18, gap: 14, width: "100%", maxWidth: 620, alignSelf: "center" },
});
