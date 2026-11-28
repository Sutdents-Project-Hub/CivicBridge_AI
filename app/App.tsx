import { useCallback, useEffect, useRef, useState, type ComponentProps } from "react";
import {
  ActivityIndicator, Alert, BackHandler, Image, Keyboard, KeyboardAvoidingView,
  Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import type { MobileDemo, MobileLocale, MobileMatches } from "../web/lib/domain/mobile";
import { ActivityCard, ActivityDetail, matchStates, type Selection } from "./src/activities";
import { api, readableError } from "./src/api";
import { sessionHistory, type Message } from "./src/history";
import { copy } from "./src/copy";
import { ProfileForm, editProfile, toProfile, type Editor } from "./src/profile";
import { Button, Group, Heading, color, styles } from "./src/ui";

type Tab = "advisor" | "profile" | "activities" | "results";
type Action = "chat" | "match";
type Eligibility = typeof matchStates[number];

const bridge = require("./assets/icon.png");
const tabs: { id: Tab; icon: ComponentProps<typeof Ionicons>["name"] }[] = [
  { id: "advisor", icon: "chatbubble-outline" },
  { id: "profile", icon: "person-outline" },
  { id: "activities", icon: "calendar-outline" },
  { id: "results", icon: "checkmark-circle-outline" },
];

function CivicBridge() {
  const [locale, setLocale] = useState<MobileLocale>("en");
  const [tab, setTab] = useState<Tab>("advisor");
  const [demo, setDemo] = useState<MobileDemo | null>(null);
  const [draft, setDraft] = useState<Editor | null>(null);
  const [checkingService, setCheckingService] = useState(true);
  const [serviceFailed, setServiceFailed] = useState(false);
  const [aiReady, setAiReady] = useState(false);
  const [sample, setSample] = useState<string | null>(null);
  const [edited, setEdited] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [consent, setConsent] = useState(false);
  const [action, setAction] = useState<Action | null>(null);
  const [error, setError] = useState<{ tab: Tab; message: string } | null>(null);
  const [result, setResult] = useState<MobileMatches | null>(null);
  const [filter, setFilter] = useState<Eligibility>("eligible");
  const [selection, setSelection] = useState<Selection | null>(null);
  const actionLock = useRef(false);
  const t = copy[locale];
  const activities = demo?.opportunities[locale] ?? [];
  const selectedActivity = selection && activities.find((activity) => activity.id === selection.id);

  const refresh = useCallback(async () => {
    setCheckingService(true);
    const [data, status] = await Promise.allSettled([api.demo(), api.status()]);
    if (data.status === "fulfilled") {
      setDemo(data.value);
      setDraft((current) => current ?? editProfile(data.value.emptyProfile));
      setResult((current) => current?.fixtureVersion === data.value.fixtureVersion ? current : null);
    }
    setServiceFailed(data.status === "rejected" || status.status === "rejected");
    setAiReady(status.status === "fulfilled" && status.value.aiConfigured && status.value.publicAiEnabled);
    setCheckingService(false);
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      if (tab === "advisor") return false;
      setTab("advisor");
      return true;
    });
    return () => back.remove();
  }, [tab]);

  function reset() {
    if (!demo) return;
    Alert.alert(t.clear, t.clearBody, [
      { text: t.cancel, style: "cancel" },
      {
        text: t.clear, style: "destructive", onPress: () => {
          setDraft(editProfile(demo.emptyProfile));
          setMessages([]);
          setInput("");
          setEdited(false);
          setSample(null);
          setResult(null);
          setError(null);
          setConsent(false);
          setTab("advisor");
        },
      },
    ]);
  }

  function loadPersona(persona: MobileDemo["personas"][number]) {
    const load = () => {
      setDraft(editProfile(persona.profile[locale]));
      setInput("");
      setMessages([]);
      setResult(null);
      setSample(persona.id);
      setEdited(false);
      setError(null);
      setTab("profile");
    };
    if (edited || messages.length || input.trim() || result) {
      Alert.alert(t.replace, t.replaceBody, [
        { text: t.cancel, style: "cancel" },
        { text: persona.name[locale], onPress: load },
      ]);
    } else {
      load();
    }
  }

  function updateDraft(patch: Partial<Editor>) {
    setDraft((current) => current && { ...current, ...patch, confirmed: false });
    setResult(null);
    setError(null);
    setEdited(true);
  }

  async function checkMatches() {
    if (!draft || !demo || actionLock.current) return;
    const profile = toProfile(draft);
    if (!profile) {
      setError({ tab: "profile", message: t.validate });
      return;
    }
    actionLock.current = true;
    setError(null);
    setAction("match");
    Keyboard.dismiss();
    try {
      const next = await api.match(locale, { ...profile, confirmed: true });
      if (next.fixtureVersion !== demo.fixtureVersion) {
        await refresh();
        setError({ tab: "profile", message: t.actionError });
        return;
      }
      setDraft(editProfile({ ...profile, confirmed: true }));
      setResult(next);
      setFilter(matchStates.find((state) => next.matches.some((match) => match.eligibility === state)) ?? "eligible");
      setTab("results");
    } catch (reason) {
      setError({ tab: "profile", message: readableError(reason, t.actionError, t.rateLimit) });
    } finally {
      actionLock.current = false;
      setAction(null);
    }
  }

  function send() {
    const content = input.trim();
    if (!content || !draft || !aiReady || actionLock.current) return;
    const profile = toProfile(draft);
    if (!profile) {
      setError({ tab: "profile", message: t.validate });
      setTab("profile");
      return;
    }
    async function transmit() {
      if (!profile || actionLock.current) return;
      actionLock.current = true;
      setError(null);
      setAction("chat");
      Keyboard.dismiss();
      try {
        const reply = await api.chat(locale, profile, sessionHistory(messages, content, profile, locale));
        setDraft(editProfile(reply.profile));
        if (!reply.profile.confirmed) setResult(null);
        setMessages([...messages, { role: "user", content }, {
          role: "assistant", content: reply.assistantMessage,
          evidence: reply.evidence.map(({ quote }) => quote),
        }]);
        setInput("");
      } catch (reason) {
        setError({ tab: "advisor", message: readableError(reason, t.actionError, t.rateLimit) });
      } finally {
        actionLock.current = false;
        setAction(null);
      }
    }
    if (consent) {
      void transmit();
    } else {
      Alert.alert(t.consentTitle, t.consentBody, [
        { text: t.cancel, style: "cancel" },
        { text: t.consentSend, onPress: () => { setConsent(true); void transmit(); } },
      ]);
    }
  }

  return (
    <SafeAreaView style={layout.safe} edges={["top", "bottom", "left", "right"]}>
      <StatusBar style="dark" />
      <View style={layout.header}>
        <View style={layout.brand}>
          <Image source={bridge} style={layout.mark} accessible={false} />
          <Text style={layout.brandName}>CivicBridge AI</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={t.changeLanguage} disabled={action !== null}
          onPress={() => { setLocale(locale === "en" ? "zh" : "en"); setError(null); }} style={layout.language}>
          <Text style={styles.label}>{locale === "en" ? "繁中" : "EN"}</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView style={layout.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView key={tab} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={layout.content}>
          {checkingService && !demo ? (
            <View style={layout.notice}><ActivityIndicator color={color.ink} /><Text style={styles.body}>{t.loading}</Text></View>
          ) : null}
          {serviceFailed ? (
            <View style={styles.card}>
              <Text accessibilityRole="alert" style={styles.body}>{t.serviceError}</Text>
              <Button label={t.retry} disabled={checkingService || action !== null} onPress={() => { void refresh(); }} />
            </View>
          ) : null}

          {demo && draft && tab === "advisor" ? (
            <>
              <View style={layout.hero}>
                <Heading title={t.intro} description={t.introBody} />
                <Text style={styles.muted}>{t.synthetic}</Text>
              </View>
              <Group title={t.sample}>
                {demo.personas.map((persona) => (
                  <Button key={persona.id} label={persona.name[locale]} selected={persona.id === sample}
                    disabled={action !== null} onPress={() => loadPersona(persona)} />
                ))}
              </Group>
              <Group title={t.chat}>
                {messages.map((message, i) => (
                  <View key={i} style={[layout.message, message.role === "user" && layout.user]}>
                    <Text style={styles.label}>{message.role === "user" ? t.you : t.ai}</Text>
                    <Text selectable style={styles.body}>{message.content}</Text>
                    {message.evidence?.length ? (
                      <Text selectable style={styles.muted}>{t.evidence + " · " + message.evidence.join(" · ")}</Text>
                    ) : null}
                  </View>
                ))}
                {error?.tab === tab ? <Text accessibilityRole="alert" style={styles.error}>{error.message}</Text> : null}
                {aiReady ? (
                  <>
                    <TextInput
                      accessibilityLabel={t.prompt} placeholder={t.prompt} placeholderTextColor={color.muted}
                      value={input} onChangeText={setInput} multiline maxLength={2500} editable={action === null}
                      style={[styles.input, layout.messageInput]}
                    />
                    <Button label={action === "chat" ? t.sending : t.send} onPress={send} primary disabled={!input.trim() || action !== null} />
                  </>
                ) : (
                  <>
                    <Text style={styles.body}>{t.noAi}</Text>
                    <Button label={t.refresh} disabled={checkingService || action !== null} onPress={() => { void refresh(); }} />
                  </>
                )}
                <Button label={t.review} disabled={action !== null} onPress={() => setTab("profile")} />
              </Group>
              <Button label={t.clear} disabled={action !== null} onPress={reset} />
            </>
          ) : null}

          {demo && draft && tab === "profile" ? (
            <>
              <Heading title={t.profile} description={draft.confirmed ? t.confirmed : t.draft} />
              {sample ? <Text style={styles.label}>{t.loaded} · {demo.personas.find((persona) => persona.id === sample)?.name[locale]}</Text> : null}
              <ProfileForm draft={draft} set={updateDraft} disabled={action !== null}
                credentials={demo.credentials} locale={locale} t={t} />
            </>
          ) : null}

          {demo && tab === "activities" ? (
            <>
              <Heading title={t.activities} description={t.catalogBody} />
              {activities.map((activity) => <ActivityCard key={activity.id} activity={activity} select={setSelection} t={t} />)}
            </>
          ) : null}

          {demo && tab === "results" ? (
            <>
              <Heading title={t.results} description={result ? t.resultsBody : t.noMatches} />
              {result ? (
                <>
                  <View style={styles.row}>
                    {matchStates.map((state) => (
                      <Button key={state} label={t[state] + " · " + result.matches.filter((match) => match.eligibility === state).length}
                        selected={filter === state} onPress={() => setFilter(state)} />
                    ))}
                  </View>
                  {filter === "eligible" ? <Text style={styles.muted}>{t.scoreNote}</Text> : null}
                  {result.matches.some((match) => match.eligibility === filter) ? result.matches
                    .filter((match) => match.eligibility === filter)
                    .map((match) => {
                      const activity = activities.find((item) => item.id === match.opportunityId);
                      return activity ? <ActivityCard key={activity.id} activity={activity} match={match} select={setSelection} t={t} /> : null;
                    }) : <Text style={styles.body}>{t.empty}</Text>}
                </>
              ) : <Button label={t.review} primary disabled={action !== null} onPress={() => setTab("profile")} />}
            </>
          ) : null}
        </ScrollView>
        {demo && draft && tab === "profile" ? (
          <View style={layout.profileActions}>
            {error?.tab === tab ? <Text accessibilityRole="alert" style={styles.error}>{error.message}</Text> : null}
            <Button label={action === "match" ? t.checking : t.confirm} onPress={checkMatches}
              primary disabled={action !== null || checkingService} />
          </View>
        ) : null}
      </KeyboardAvoidingView>

      <View style={layout.tabs} accessibilityRole="tablist">
        {tabs.map(({ id, icon }) => (
          <Pressable key={id} accessibilityRole="tab" accessibilityLabel={t[id]} accessibilityState={{ selected: tab === id, disabled: action !== null }}
            disabled={action !== null} onPress={() => { Keyboard.dismiss(); setTab(id); }}
            style={({ pressed }) => [layout.tab, tab === id && layout.selectedTab, pressed && styles.pressed]}>
            <Ionicons name={icon} size={21} color={color.ink} accessible={false} />
            <Text style={[layout.tabText, tab === id && styles.label]}>{t[id]}</Text>
          </Pressable>
        ))}
      </View>

      {selection && selectedActivity && demo ? (
        <ActivityDetail selected={selection} activity={selectedActivity} dismiss={() => setSelection(null)}
          credentials={demo.credentials} locale={locale} t={t} />
      ) : null}
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><CivicBridge /></SafeAreaProvider>;
}

const layout = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color.background },
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingBottom: 8 },
  brand: { flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 },
  brandName: { fontSize: 20, fontWeight: "700", color: color.ink, flexShrink: 1 },
  mark: { width: 34, height: 34, borderRadius: 9 },
  language: { minHeight: 44, minWidth: 52, alignItems: "center", justifyContent: "center" },
  content: { width: "100%", maxWidth: 650, alignSelf: "center", paddingHorizontal: 18, paddingVertical: 12, gap: 14 },
  hero: { backgroundColor: color.pale, padding: 22, borderRadius: 22, gap: 12 },
  notice: { flexDirection: "row", alignItems: "center", gap: 8, padding: 16 },
  message: { padding: 12, borderRadius: 12, backgroundColor: color.background, gap: 6 },
  user: { backgroundColor: color.pale },
  messageInput: { minHeight: 85, maxHeight: 180, textAlignVertical: "top" },
  profileActions: { width: "100%", maxWidth: 650, alignSelf: "center", paddingHorizontal: 18, paddingVertical: 8, gap: 8 },
  tabs: { flexDirection: "row", borderTopWidth: 1, borderColor: color.line, paddingHorizontal: 8, paddingTop: 5, gap: 4, backgroundColor: color.background },
  tab: { flex: 1, minHeight: 54, alignItems: "center", justifyContent: "center", gap: 3, borderRadius: 10 },
  selectedTab: { backgroundColor: color.pale },
  tabText: { color: color.muted, fontSize: 13, fontWeight: "600" },
});
