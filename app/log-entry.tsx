import { MyButton } from "@/components/ui/MyButton";
import { MyInput } from "@/components/ui/MyInput";
import { ScreenLayout } from "@/components/ui/ScreenLayout";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { TouchableOpacity } from "react-native";
import { Text, XStack, YStack, useTheme } from "tamagui";

import { useSetStore } from "@/src/sets/sets.store";
import { Alert } from "react-native";

export default function LogEntryScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const theme = useTheme();

    const categoryName = params.categoryName as string || "Activity";
    const unit = params.unit as string || "units";
    const crewName = params.crewName as string || "Crew";
    const crewExerciseId = params.crewExerciseId as string;

    const { createSet, loading, error } = useSetStore();

    const [amount, setAmount] = useState("");
    const [setsCount, setSetsCount] = useState("1");
    const [note, setNote] = useState("");

    const handleSave = async () => {
        if (!crewExerciseId) {
            Alert.alert("Error", "Missing exercise information");
            return;
        }

        const numericAmount = parseFloat(amount);
        const numericSets = parseInt(setsCount);

        if (isNaN(numericAmount)) {
            Alert.alert("Invalid Input", "Please enter a valid number for amount");
            return;
        }

        if (isNaN(numericSets) || numericSets < 1) {
            Alert.alert("Invalid Input", "Please enter a valid number of sets (min 1)");
            return;
        }

        try {
            await createSet({
                crewExerciseId,
                date: new Date().toISOString(),
                amount: numericAmount,
                sets: numericSets,
                notes: note.trim() || undefined
            });

            router.back();
        } catch (e: any) {
            Alert.alert("Failed", e.message || "Could not log workout");
        }
    };

    return (
        <ScreenLayout>
            <YStack f={1} bg="$background" p="$4" pt="$8">
                <XStack mb="$6" ai="center" gap="$3">
                    <TouchableOpacity onPress={() => router.back()}>
                        <IconSymbol name="chevron.left" size={24} color={theme.color.get()} />
                    </TouchableOpacity>
                    <Text fontSize="$6" fontWeight="900" color="$color">Log {categoryName}</Text>
                </XStack>

                <YStack gap="$4">
                    <YStack gap="$2">
                        <Text color="$color" fontWeight="700">Amount</Text>
                        <MyInput
                            placeholder="0"
                            keyboardType="numeric"
                            value={amount}
                            onChangeText={setAmount}
                            autoFocus
                        />
                        <Text color="$gray10" fontSize="$3" ml="$1">{unit}</Text>
                    </YStack>
                    <YStack gap="$2">
                        <Text color="$color" fontWeight="700">Sets</Text>
                        <MyInput
                            placeholder="1"
                            keyboardType="numeric"
                            value={setsCount}
                            onChangeText={setSetsCount}
                        />
                    </YStack>
                    <YStack gap="$2">
                        <Text color="$color" fontWeight="700">Note (Optional)</Text>
                        <MyInput
                            placeholder="Exercise notes..."
                            value={note}
                            onChangeText={setNote}
                        />
                    </YStack>

                    {error && (
                        <Text color="$error" fontSize="$3" mb="$2" textAlign="center">
                            {error}
                        </Text>
                    )}

                    <MyButton
                        variant="primary"
                        onPress={handleSave}
                        mt="$4"
                        disabled={!amount || loading}
                        opacity={(!amount || loading) ? 0.5 : 1}
                    >
                        <Text color="$accentColor" fontWeight="bold">
                            {loading ? "Saving..." : "Save Entry"}
                        </Text>
                    </MyButton>
                </YStack>
            </YStack>
        </ScreenLayout>
    );
}
