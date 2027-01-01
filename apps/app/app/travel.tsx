import React, { useState } from "react";
import {
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { HW_COLORS, type TripDTO } from "@dayspace/shared";
import {
  HwKeycap,
  HwModule,
  HwTicket,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

export default function TravelScreen() {
  const router = useRouter();
  const { client, snapshot, loading, refresh, notify } = useAppData();

  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");

  const [openTripId, setOpenTripId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDest, setEditDest] = useState("");
  const [editNotes, setEditNotes] = useState("");

  const [stopDay, setStopDay] = useState("1");
  const [stopTitle, setStopTitle] = useState("");
  const [stopLoc, setStopLoc] = useState("");
  const [stopCost, setStopCost] = useState("");

  const [pinName, setPinName] = useState("");
  const [pinCountry, setPinCountry] = useState("");

  const trips = snapshot?.trips ?? [];
  const pins = snapshot?.savedPlaces ?? [];

  const createTrip = async () => {
    if (!title.trim() || !destination.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const res = await client.createTrip({
      title: title.trim(),
      destination: destination.trim(),
      startDate: startDate.trim() || today,
      endDate: endDate.trim() || startDate.trim() || today,
      notes: notes.trim() || "Field itinerary logged in Travel & Places.",
    });
    setTitle("");
    setDestination("");
    setStartDate("");
    setEndDate("");
    setNotes("");
    await refresh();
    if (res.trip?.id) setOpenTripId(res.trip.id);
    notify("ROUTE LOGGED");
  };

  const beginEdit = (t: TripDTO) => {
    setEditingId(t.id);
    setOpenTripId(t.id);
    setEditTitle(t.title);
    setEditDest(t.destination);
    setEditNotes(t.notes);
  };

  const saveEdit = async (tripId: string) => {
    await client.updateTrip(tripId, {
      title: editTitle.trim(),
      destination: editDest.trim(),
      notes: editNotes.trim(),
    });
    setEditingId(null);
    await refresh();
    notify("ROUTE UPDATED");
  };

  const removeTrip = async (tripId: string) => {
    await client.deleteTrip(tripId);
    if (openTripId === tripId) setOpenTripId(null);
    await refresh();
    notify("ROUTE DELETED");
  };

  const addStop = async (tripId: string) => {
    if (!stopTitle.trim()) return;
    const cost = stopCost.trim() ? Number(stopCost) : undefined;
    await client.addTripStop(tripId, {
      dayNumber: Math.max(1, Number(stopDay) || 1),
      title: stopTitle.trim(),
      location: stopLoc.trim(),
      notes: "",
      ...(typeof cost === "number" && !Number.isNaN(cost) ? { expense: cost } : {}),
    });
    setStopTitle("");
    setStopLoc("");
    setStopCost("");
    await refresh();
    notify("STOP ADDED");
  };

  const addPin = async () => {
    if (!pinName.trim()) return;
    await client.createPlace({
      name: pinName.trim(),
      country: pinCountry.trim() || "India",
      category: "Landmark",
      notes: "",
      visited: false,
    });
    setPinName("");
    setPinCountry("");
    await refresh();
    notify("PIN SAVED");
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="GPS-11"
            label="TRAVEL & PLACES"
            ledColor="#2D6485"
            right={
              <HwKeycap
                label="Back"
                onPress={() => router.back()}
                style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                textStyle={{ fontSize: 9 }}
              />
            }
          />
          <Text style={styles.heading}>Travel Atlas</Text>

          <HwWell style={{ gap: 8 }}>
            <HwTicket style={styles.inpBox}>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Trip title (e.g. Banaras Trip)"
                placeholderTextColor={HW_COLORS.subtle}
                style={styles.input}
              />
            </HwTicket>
            <HwTicket style={styles.inpBox}>
              <TextInput
                value={destination}
                onChangeText={setDestination}
                placeholder="Destination"
                placeholderTextColor={HW_COLORS.subtle}
                style={styles.input}
              />
            </HwTicket>
            <View style={styles.row}>
              <HwTicket style={[styles.inpBox, { flex: 1 }]}>
                <Text style={styles.mini}>START</Text>
                <TextInput
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={HW_COLORS.subtle}
                  style={styles.monoInput}
                />
              </HwTicket>
              <HwTicket style={[styles.inpBox, { flex: 1 }]}>
                <Text style={styles.mini}>END</Text>
                <TextInput
                  value={endDate}
                  onChangeText={setEndDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={HW_COLORS.subtle}
                  style={styles.monoInput}
                />
              </HwTicket>
            </View>
            <HwTicket style={styles.inpBox}>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Notes (optional)"
                placeholderTextColor={HW_COLORS.subtle}
                style={styles.input}
              />
            </HwTicket>
            <HwKeycap
              variant="orange"
              label="+ LOG ROUTE"
              disabled={!title.trim() || !destination.trim()}
              onPress={() => void createTrip()}
            />
          </HwWell>
        </HwModule>

        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="ROUTES" label={`${trips.length} LOGGED`} ledColor="#2D6485" />
          <HwWell style={{ gap: 8 }}>
            {trips.length === 0 ? (
              <HwTicket style={{ alignItems: "center", paddingVertical: 20 }}>
                <Text style={styles.empty}>{"//"} NO ROUTES YET</Text>
              </HwTicket>
            ) : (
              trips.map((trip) => {
                const isOpen = openTripId === trip.id;
                const isEditing = editingId === trip.id;
                const total = trip.items.reduce(
                  (s, i) => s + (typeof i.expense === "number" ? i.expense : 0),
                  0
                );
                return (
                  <HwTicket key={trip.id} style={{ gap: 10 }}>
                    <Text style={styles.meta}>
                      {trip.destination.toUpperCase()} {"//"} {trip.startDate} → {trip.endDate}
                      {total > 0 ? ` · COST ${total}` : ""}
                    </Text>
                    <Text style={styles.tripTitle}>{trip.title}</Text>
                    <Text style={styles.tripNotes}>{trip.notes}</Text>

                    <View style={styles.row}>
                      <HwKeycap
                        label={isOpen ? "Close" : "Open"}
                        variant={isOpen ? "dark" : "light"}
                        onPress={() => setOpenTripId(isOpen ? null : trip.id)}
                        style={{ flex: 1, paddingVertical: 7 }}
                        textStyle={{ fontSize: 9.5 }}
                      />
                      <HwKeycap
                        label={isEditing ? "Cancel" : "Edit"}
                        onPress={() => (isEditing ? setEditingId(null) : beginEdit(trip))}
                        style={{ flex: 1, paddingVertical: 7 }}
                        textStyle={{ fontSize: 9.5 }}
                      />
                      <HwKeycap
                        label="Del"
                        onPress={() => void removeTrip(trip.id)}
                        style={{ paddingVertical: 7, paddingHorizontal: 14 }}
                        textStyle={{ fontSize: 9.5, color: HW_COLORS.orange }}
                      />
                    </View>

                    {isEditing && (
                      <HwWell style={{ gap: 6 }}>
                        <TextInput
                          value={editTitle}
                          onChangeText={setEditTitle}
                          style={styles.wellInput}
                          placeholder="Title"
                        />
                        <TextInput
                          value={editDest}
                          onChangeText={setEditDest}
                          style={styles.wellInput}
                          placeholder="Destination"
                        />
                        <TextInput
                          value={editNotes}
                          onChangeText={setEditNotes}
                          style={styles.wellInput}
                          placeholder="Notes"
                        />
                        <HwKeycap
                          variant="orange"
                          label="Save Changes"
                          onPress={() => void saveEdit(trip.id)}
                          style={{ paddingVertical: 7 }}
                        />
                      </HwWell>
                    )}

                    {isOpen && (
                      <View style={{ gap: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: "rgba(24,25,27,0.12)" }}>
                        {trip.items.map((item) => (
                          <View key={item.id} style={styles.stopRow}>
                            <Text style={styles.stopDay}>D{String(item.dayNumber).padStart(2, "0")}</Text>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.stopTitle}>{item.title}</Text>
                              {item.location ? <Text style={styles.stopLoc}>{item.location}</Text> : null}
                            </View>
                            {typeof item.expense === "number" ? (
                              <Text style={styles.stopCost}>{item.expense}</Text>
                            ) : null}
                            <HwKeycap
                              label="X"
                              onPress={async () => {
                                await client.deleteTripStop(trip.id, item.id);
                                await refresh();
                              }}
                              style={{ paddingVertical: 4, paddingHorizontal: 8 }}
                              textStyle={{ fontSize: 9, color: HW_COLORS.orange }}
                            />
                          </View>
                        ))}

                        <HwWell style={{ gap: 6 }}>
                          <Text style={styles.mini}>+ ADD STOP</Text>
                          <View style={styles.row}>
                            <TextInput
                              value={stopDay}
                              onChangeText={setStopDay}
                              keyboardType="number-pad"
                              placeholder="Day"
                              style={[styles.wellInput, { width: 52 }]}
                            />
                            <TextInput
                              value={stopTitle}
                              onChangeText={setStopTitle}
                              placeholder="Stop title..."
                              style={[styles.wellInput, { flex: 1 }]}
                            />
                          </View>
                          <View style={styles.row}>
                            <TextInput
                              value={stopLoc}
                              onChangeText={setStopLoc}
                              placeholder="Location"
                              style={[styles.wellInput, { flex: 1 }]}
                            />
                            <TextInput
                              value={stopCost}
                              onChangeText={setStopCost}
                              keyboardType="numeric"
                              placeholder="Cost"
                              style={[styles.wellInput, { width: 84 }]}
                            />
                          </View>
                          <HwKeycap
                            variant="dark"
                            label="Add Stop"
                            onPress={() => void addStop(trip.id)}
                            style={{ paddingVertical: 7 }}
                          />
                        </HwWell>
                      </View>
                    )}
                  </HwTicket>
                );
              })
            )}
          </HwWell>
        </HwModule>

        {/* Saved Pins */}
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader code="PINS" label={`${pins.length} SAVED`} ledColor="#2D6485" />
          <View style={styles.row}>
            <HwWell style={{ flex: 1, paddingVertical: 6, paddingHorizontal: 8 }}>
              <TextInput
                value={pinName}
                onChangeText={setPinName}
                placeholder="Place name..."
                placeholderTextColor={HW_COLORS.subtle}
                style={styles.input}
              />
            </HwWell>
            <HwWell style={{ width: 100, paddingVertical: 6, paddingHorizontal: 8 }}>
              <TextInput
                value={pinCountry}
                onChangeText={setPinCountry}
                placeholder="City"
                placeholderTextColor={HW_COLORS.subtle}
                style={styles.input}
              />
            </HwWell>
            <HwKeycap
              variant="orange"
              label="+ Pin"
              onPress={() => void addPin()}
              style={{ paddingHorizontal: 12, paddingVertical: 10 }}
            />
          </View>

          <HwWell style={{ gap: 6 }}>
            {pins.length === 0 ? (
              <HwTicket style={{ alignItems: "center", paddingVertical: 16 }}>
                <Text style={styles.empty}>{"//"} NO PINS SAVED</Text>
              </HwTicket>
            ) : (
              pins.map((pl) => (
                <HwTicket key={pl.id} style={styles.stopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.stopTitle}>{pl.name}</Text>
                    <Text style={styles.stopLoc}>
                      {pl.country} · {pl.category}
                    </Text>
                  </View>
                  <HwKeycap
                    label={pl.visited ? "Visited" : "Saved"}
                    variant={pl.visited ? "dark" : "light"}
                    onPress={async () => {
                      await client.togglePlace(pl.id);
                      await refresh();
                    }}
                    style={{ paddingVertical: 5, paddingHorizontal: 9 }}
                    textStyle={{ fontSize: 9 }}
                  />
                  <HwKeycap
                    label="Del"
                    onPress={async () => {
                      await client.deletePlace(pl.id);
                      await refresh();
                    }}
                    style={{ paddingVertical: 5, paddingHorizontal: 9 }}
                    textStyle={{ fontSize: 9, color: HW_COLORS.orange }}
                  />
                </HwTicket>
              ))
            )}
          </HwWell>
        </HwModule>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "transparent" },
  scroll: { padding: 14, gap: 14, maxWidth: 1440, width: "100%", alignSelf: "center" },
  heading: { fontSize: 26, fontWeight: "800", letterSpacing: -0.5, color: HW_COLORS.ink },
  inpBox: { paddingVertical: 8, paddingHorizontal: 10 },
  input: { fontSize: 14, fontWeight: "600", color: HW_COLORS.ink },
  monoInput: { fontFamily: MONO_FONT, fontSize: 12, color: HW_COLORS.ink, marginTop: 2 },
  wellInput: {
    backgroundColor: HW_COLORS.ticket,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "rgba(24,25,27,0.16)",
    paddingHorizontal: 9,
    paddingVertical: 6,
    fontSize: 13,
    color: HW_COLORS.ink,
  },
  mini: { fontFamily: MONO_FONT, fontSize: 8.5, fontWeight: "700", letterSpacing: 1.2, color: HW_COLORS.muted },
  row: { flexDirection: "row", gap: 6, alignItems: "center" },
  meta: { fontFamily: MONO_FONT, fontSize: 9, fontWeight: "700", color: "#2D6485" },
  tripTitle: { fontSize: 19, fontWeight: "800", color: HW_COLORS.ink },
  tripNotes: { fontSize: 12.5, color: HW_COLORS.muted },
  empty: { fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 1.5, color: HW_COLORS.subtle },
  stopRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  stopDay: { fontFamily: MONO_FONT, fontSize: 10, fontWeight: "700", color: "#2D6485", width: 32 },
  stopTitle: { fontSize: 13.5, fontWeight: "700", color: HW_COLORS.ink },
  stopLoc: { fontSize: 11.5, color: HW_COLORS.muted },
  stopCost: { fontFamily: MONO_FONT, fontSize: 11, fontWeight: "700", color: HW_COLORS.olive },
});
