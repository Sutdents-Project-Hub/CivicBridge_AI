import { Text, TextInput, View, type TextInputProps } from "react-native";
import type { MobileDemo, MobileLocale } from "../../web/lib/domain/mobile";
import type { VolunteerProfile } from "../../web/lib/domain/types";
import type { Copy } from "./copy";
import { Button, Group, styles, color } from "./ui";

const listFields = ["skills", "interests", "serviceTypes", "travelLocations"] as const;

export type Editor = Omit<VolunteerProfile, "age" | typeof listFields[number]> & {
  age: string;
  skills: string;
  interests: string;
  serviceTypes: string;
  travelLocations: string;
};

export function editProfile(profile: VolunteerProfile): Editor {
  return {
    ...profile,
    age: profile.age === null ? "" : String(profile.age),
    skills: profile.skills.join(", "),
    interests: profile.interests.join(", "),
    serviceTypes: profile.serviceTypes.join(", "),
    travelLocations: profile.travelLocations.join(", "),
  };
}

function entries(text: string) {
  return text.split(/[,，、]/).map((item) => item.trim()).filter(Boolean);
}

export function toProfile(draft: Editor): VolunteerProfile | null {
  const value = draft.age.trim();
  const age = value === "" ? null : Number(value);
  if (age !== null && (!/^\d+$/.test(value) || age < 1 || age > 120)) return null;
  return {
    ...draft,
    age,
    location: draft.location?.trim() || null,
    skills: entries(draft.skills),
    interests: entries(draft.interests),
    serviceTypes: entries(draft.serviceTypes),
    travelLocations: entries(draft.travelLocations),
  };
}

function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={color.muted} style={styles.input} {...props} />
    </View>
  );
}

function Choice<T extends string | boolean | null>({ label, value, options, disabled, select }: {
  label: string;
  value: T;
  options: [T, string][];
  disabled: boolean;
  select: (value: T) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {options.map(([key, option]) => (
          <Button key={String(key)} label={option} selected={key === value} disabled={disabled} onPress={() => select(key)} />
        ))}
      </View>
    </View>
  );
}

const blankSlot = { date: "", startLocal: "", endLocal: "", timezone: "Asia/Taipei" } as const;

export function ProfileForm({ draft, set, disabled, credentials, locale, t }: {
  draft: Editor;
  set: (patch: Partial<Editor>) => void;
  disabled: boolean;
  credentials: MobileDemo["credentials"];
  locale: MobileLocale;
  t: Copy;
}) {
  function editSlot(index: number, change: Partial<typeof draft.availability[number]>) {
    set({ availability: draft.availability.map((slot, i) => i === index ? { ...slot, ...change } : slot) });
  }
  const fields = listFields.slice(0, 3);
  const existingCodes = new Set(credentials.map(({ code }) => code));
  const credentialOptions = [
    ...credentials,
    ...draft.qualifications.filter(({ code }) => !existingCodes.has(code))
      .map(({ code }) => ({ code, name: { en: code, zh: code } })),
  ];

  return (
    <>
      <Group title={t.profileDetails}>
        <Field label={t.age} value={draft.age} maxLength={3} keyboardType="number-pad" editable={!disabled} onChangeText={(age) => set({ age })} />
        {fields.map((field) => (
          <Field key={field} label={t[field]} value={draft[field]} editable={!disabled} placeholder={t.comma}
            onChangeText={(value) => set({ [field]: value })} />
        ))}
        <Field label={t.location} value={draft.location ?? ""} editable={!disabled} maxLength={80} onChangeText={(location) => set({ location })} />
        <Choice<boolean | null> label={t.travel} value={draft.travelConfirmed} disabled={disabled}
          options={[[null, t.unknown], [true, t.yes], [false, t.no]]} select={(travelConfirmed) => set({ travelConfirmed })} />
        {draft.travelConfirmed === true ? (
          <Field label={t.travelLocations} value={draft.travelLocations} editable={!disabled} placeholder={t.comma}
            onChangeText={(travelLocations) => set({ travelLocations })} />
        ) : null}
      </Group>
      <Group title={t.availability}>
        {draft.availability.map((slot, i) => (
          <View key={i} style={styles.field}>
            <Field label={t.date + " " + (i + 1)} value={slot.date} editable={!disabled} placeholder="YYYY-MM-DD"
              maxLength={10} onChangeText={(date) => editSlot(i, { date })} />
            <Field label={t.start + " " + (i + 1)} value={slot.startLocal} editable={!disabled} placeholder="HH:mm"
              maxLength={5} onChangeText={(startLocal) => editSlot(i, { startLocal })} />
            <Field label={t.end + " " + (i + 1)} value={slot.endLocal} editable={!disabled} placeholder="HH:mm"
              maxLength={5} onChangeText={(endLocal) => editSlot(i, { endLocal })} />
            <Button label={t.removeSlot + " " + (i + 1)} disabled={disabled}
              onPress={() => set({ availability: draft.availability.filter((_, j) => i !== j) })} />
          </View>
        ))}
        <Button label={t.addSlot} disabled={disabled || draft.availability.length >= 20}
          onPress={() => set({ availability: [...draft.availability, blankSlot] })} />
      </Group>
      <Group title={t.credentials}>
        <Text style={styles.muted}>{t.credentialNote}</Text>
        {credentialOptions.map(({ code, name }) => {
          const status = draft.qualifications.find((item) => item.code === code)?.status;
          return (
            <Choice<"unknown" | "self_reported" | "absent"> key={code} label={name[locale]}
              value={status === "verified" ? "self_reported" : status ?? "unknown"} disabled={disabled}
              options={[["unknown", t.unknown], ["self_reported", t.hold], ["absent", t.absent]]}
              select={(option) => set({
                qualifications: [
                  ...draft.qualifications.filter((item) => item.code !== code),
                  ...(option === "unknown" ? [] : [{ code, status: option }]),
                ],
              })} />
          );
        })}
        <Choice<VolunteerProfile["guardianConsent"]> label={t.guardian} value={draft.guardianConsent} disabled={disabled}
          options={[["unknown", t.unknown], ["confirmed", t.yes], ["declined", t.no]]}
          select={(guardianConsent) => set({ guardianConsent })} />
        <Choice<VolunteerProfile["supervision"]> label={t.supervision} value={draft.supervision} disabled={disabled}
          options={[["unknown", t.unknown], ["confirmed", t.yes], ["unavailable", t.no]]}
          select={(supervision) => set({ supervision })} />
      </Group>
    </>
  );
}
