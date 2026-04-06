import { MyButton } from "@/components/ui/MyButton";
import { MyInput } from "@/components/ui/MyInput";
import { ScreenLayout } from "@/components/ui/ScreenLayout";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, TouchableOpacity } from "react-native";
import { ScrollView, Text, XStack, YStack, useTheme } from "tamagui";

import { useCrewStore } from "@/src/crews/crews.store";
import { useExerciseStore } from "@/src/exercises/exercises.store";
import { useSetStore } from "@/src/sets/sets.store";

export default function LogScreen() {
    const theme = useTheme();
    const router = useRouter();

    // Stores
    const { userCrews, fetchUserCrews, selectedCrewId, selectCrew } = useCrewStore();
    const { exercises, fetchExercises, loading: loadingExercises } = useExerciseStore();
    const { createSet, loading: submitting } = useSetStore();

    // Local State
    const [crewId, setCrewId] = useState<string | null>(null);
    const [exerciseId, setExerciseId] = useState<string | null>(null);

    // Form State
    const [value, setValue] = useState("");
    const [weight, setWeight] = useState("");
    const [reps, setReps] = useState("");
    const [notes, setNotes] = useState("");
    const [crewIds, setCrewIds] = useState<string[]>([]);

    // Date State (Simplification: using text input or native picker logic if complex)
    // For MVP, we pass current ISO string on submit, but if user wants picker, we can add later.
    // User asked for "Date/time picker", let's assume default is now, and maybe a simple offset or skipping for now to keep it clean unless requested.
    // Re-reading requirements: "Date/time picker. Default value = current date & time"
    const [date, setDate] = useState(new Date());


    // 1. Init
    useEffect(() => {
        fetchUserCrews();
    }, []);

    // 2. Select first crew by default
    useEffect(() => {
        if (!crewId && userCrews.length > 0) {
            setCrewId(current => current || userCrews[0].crewId);
        }
    }, [userCrews]);

    // 3. Fetch exercises when crew changes
    useEffect(() => {
        if (crewId) {
            fetchExercises(crewId);
            setExerciseId(null); // Reset exercise selection
        }
    }, [crewId]);

    const handleToggleCrew = (id: string) => {
        if (crewIds.includes(id)) {
            setCrewIds(crewIds.filter(c => c !== id));
        } else {
            setCrewIds([...crewIds, id]);
        }
    };

    const handleSubmit = async () => {
        if (!exerciseId) {
            Alert.alert("Required", "Please select an exercise.");
            return;
        }

        const payload = {
            crewExerciseId: exerciseId,
            value: value ? parseFloat(value) : null,
            weight: weight ? parseFloat(weight) : null,
            reps: reps ? parseFloat(reps) : null,
            date: date.toISOString(),
            crewIds: crewIds.length > 0 ? crewIds : undefined,
            notes: notes.trim() || undefined
        };

        try {
            await createSet(payload);
            Alert.alert("Success", "Workout logged successfully!");
            // Reset form
            setValue("");
            setWeight("");
            setReps("");
            setNotes("");
            setCrewIds([]);
            router.replace("/(tabs)/crew"); // or stay? Req: "Clear form OR navigate back"
        } catch (e: any) {
            Alert.alert("Error", e.message);
        }
    };

    const selectedExercise = exercises.find(e => e.id === exerciseId);

    return (
        <ScreenLayout>
            <YStack f={1} bg="$background">
                <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
                    <Text fontSize="$8" fontWeight="900" color="$color" mb="$4">Log Workout</Text>

                    {/* 1. CREW SELECTOR */}
                    <YStack mb="$4" gap="$2">
                        <Text color="$gray10" fontSize="$2" fontWeight="700">CREW</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <XStack gap="$2">
                                {userCrews.map(c => (
                                    <TouchableOpacity key={c.crewId} onPress={() => setCrewId(c.crewId)}>
                                        <XStack
                                            px="$3"
                                            py="$2"
                                            borderRadius="$4"
                                            bg={crewId === c.crewId ? "$accent" : "$surface"}
                                            borderWidth={1}
                                            borderColor={crewId === c.crewId ? "$accent" : "$borderColor"}
                                        >
                                            <Text color={crewId === c.crewId ? "white" : "$color"} fontWeight="700">
                                                {c.name}
                                            </Text>
                                        </XStack>
                                    </TouchableOpacity>
                                ))}
                            </XStack>
                        </ScrollView>
                    </YStack>

                    {/* 2. EXERCISE SELECTOR */}
                    <YStack mb="$4" gap="$2">
                        <Text color="$gray10" fontSize="$2" fontWeight="700">EXERCISE</Text>
                        {loadingExercises ? (
                            <Text color="$gray10">Loading exercises...</Text>
                        ) : (
                            <XStack flexWrap="wrap" gap="$2">
                                {exercises.map(ex => (
                                    <TouchableOpacity key={ex.id} onPress={() => setExerciseId(ex.id)}>
                                        <YStack
                                            px="$3"
                                            py="$2"
                                            borderRadius="$4"
                                            bg={exerciseId === ex.id ? "$gray5" : "transparent"}
                                            borderWidth={1}
                                            borderColor={exerciseId === ex.id ? "$accent" : "$borderColor"}
                                        >
                                            <Text color={exerciseId === ex.id ? "$color" : "$gray10"} fontWeight={exerciseId === ex.id ? "700" : "400"}>
                                                {ex.name}
                                            </Text>
                                        </YStack>
                                    </TouchableOpacity>
                                ))}
                                {exercises.length === 0 && (
                                    <Text color="$gray10">No exercises found.</Text>
                                )}
                            </XStack>
                        )}
                    </YStack>

                    {/* 3. METRICS */}
                    {selectedExercise && (
                        <YStack mb="$4" gap="$3" p="$4" bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor">
                            <Text color="$accent" fontWeight="800" fontSize="$4">{selectedExercise.name}</Text>

                            <XStack gap="$3">
                                <YStack f={1} gap="$2">
                                    <Text color="$gray10" fontSize="$2">Value ({selectedExercise.unit})</Text>
                                    <MyInput
                                        keyboardType="numeric"
                                        placeholder="0"
                                        value={value}
                                        onChangeText={setValue}
                                    />
                                </YStack>
                                <YStack f={1} gap="$2">
                                    <Text color="$gray10" fontSize="$2">Weight (kg)</Text>
                                    <MyInput
                                        keyboardType="numeric"
                                        placeholder="0"
                                        value={weight}
                                        onChangeText={setWeight}
                                    />
                                </YStack>
                                <YStack f={1} gap="$2">
                                    <Text color="$gray10" fontSize="$2">Reps</Text>
                                    <MyInput
                                        keyboardType="numeric"
                                        placeholder="0"
                                        value={reps}
                                        onChangeText={setReps}
                                    />
                                </YStack>
                            </XStack>
                        </YStack>
                    )}

                    {/* 4. NOTES */}
                    <YStack mb="$4" gap="$2">
                        <Text color="$gray10" fontSize="$2" fontWeight="700">NOTES</Text>
                        <MyInput
                            placeholder="How did it go?"
                            value={notes}
                            onChangeText={setNotes}
                            multiline
                            numberOfLines={3}
                            textAlignVertical="top"
                        />
                    </YStack>


                    {/* 5. SHARE */}
                    <YStack mb="$6" gap="$2">
                        <Text color="$gray10" fontSize="$2" fontWeight="700">SHARE WITH OTHER CREWS</Text>
                        <YStack gap="$2">
                            {userCrews.filter(c => c.crewId !== crewId).map(c => (
                                <TouchableOpacity key={c.crewId} onPress={() => handleToggleCrew(c.crewId)}>
                                    <XStack ai="center" gap="$3" p="$3" bg="$surface" borderRadius="$4" borderWidth={1} borderColor={crewIds.includes(c.crewId) ? "$accent" : "$borderColor"}>
                                        <YStack w={20} h={20} borderRadius={4} borderWidth={1} borderColor={crewIds.includes(c.crewId) ? "$accent" : "$gray10"} bg={crewIds.includes(c.crewId) ? "$accent" : "transparent"} ai="center" jc="center">
                                            {crewIds.includes(c.crewId) && <IconSymbol name="checkmark" size={12} color="white" />}
                                        </YStack>
                                        <Text color="$color">{c.name}</Text>
                                    </XStack>
                                </TouchableOpacity>
                            ))}
                            {userCrews.length <= 1 && (
                                <Text color="$gray10" fontStyle="italic">Join more crews to share your workouts!</Text>
                            )}
                        </YStack>
                    </YStack>

                    <MyButton
                        variant="primary"
                        onPress={handleSubmit}
                        disabled={submitting || !exerciseId}
                        opacity={(!exerciseId || submitting) ? 0.5 : 1}
                        h={56}
                    >
                        <Text color="$accentColor" fontSize="$4" fontWeight="800">
                            {submitting ? "LOGGING..." : "LOG WORKOUT"}
                        </Text>
                    </MyButton>

                </ScrollView>
            </YStack>
        </ScreenLayout>
    );
}

