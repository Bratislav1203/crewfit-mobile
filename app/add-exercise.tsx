import { IconSymbol } from "@/components/ui/icon-symbol";
import { MyButton } from "@/components/ui/MyButton";
import { MyInput } from "@/components/ui/MyInput";
import { ScreenLayout } from "@/components/ui/ScreenLayout";
import { useCrewStore } from "@/src/crews/crews.store";
import { useExerciseStore } from "@/src/exercises/exercises.store";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, TouchableOpacity } from "react-native";
import { ScrollView, Switch, Text, XStack, YStack, useTheme } from "tamagui";

export default function AddExerciseScreen() {
    const router = useRouter();
    const theme = useTheme();
    const { createExercise, loading, error } = useExerciseStore();
    const selectedCrewId = useCrewStore(s => s.selectedCrewId);

    // Form State
    const [name, setName] = useState("");
    const [unit, setUnit] = useState("reps");
    const [isCustomInput, setIsCustomInput] = useState(false);
    const [isCumulative, setIsCumulative] = useState(false);
    const [isHigherBetter, setIsHigherBetter] = useState(true);

    const units = ["reps", "seconds", "minutes", "meters", "kilograms"];

    const isValid = name.trim().length > 0 && unit.trim().length > 0;

    const handleSubmit = async () => {
        if (!isValid || !selectedCrewId) return;

        try {
            await createExercise(selectedCrewId, {
                name,
                unit,
                isCumulative,
                isHigherBetter
            });

            // Success feedback - skip alert, just go back
            router.back();
        } catch (e: any) {
            // e.message should now be the clean message from backend (e.g. "Exercise ... already exists")
            Alert.alert("Cannot Create Exercise", e.message || "Something went wrong");
        }
    };

    return (
        <ScreenLayout>
            <YStack f={1} bg="$background">
                {/* HEADER */}
                <XStack p="$4" pt="$5" ai="center" jc="space-between" borderBottomWidth={1} borderColor="$borderColor">
                    <YStack>
                        <Text fontSize="$6" fontWeight="900" color="$color">Add Exercise</Text>
                        <Text fontSize="$3" color="$gray10">Create a new challenge for your crew</Text>
                    </YStack>
                    <TouchableOpacity onPress={() => router.back()}>
                        <YStack bg="$gray4" p="$2" borderRadius="$10">
                            <IconSymbol name="xmark" size={20} color={theme.color.get()} />
                        </YStack>
                    </TouchableOpacity>
                </XStack>

                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                    <ScrollView f={1} contentContainerStyle={{ paddingBottom: 100 }}>
                        <YStack p="$4" gap="$5">

                            {/* NAME */}
                            <YStack gap="$2">
                                <Text fontSize="$3" fontWeight="700" color="$color">Exercise Name <Text color="$error">*</Text></Text>
                                <MyInput
                                    placeholder="e.g. Push-ups"
                                    value={name}
                                    onChangeText={setName}
                                    autoFocus
                                />
                            </YStack>

                            {/* UNIT */}
                            <YStack gap="$2">
                                <Text fontSize="$3" fontWeight="700" color="$color">Unit</Text>
                                <XStack flexWrap="wrap" gap="$2">
                                    {units.map((u) => (
                                        <MyButton
                                            key={u}
                                            h={36}
                                            bg={!isCustomInput && unit === u ? "$accent" : "$surface"}
                                            onPress={() => {
                                                setUnit(u);
                                                setIsCustomInput(false);
                                            }}
                                            borderWidth={1}
                                            borderColor={!isCustomInput && unit === u ? "$accent" : "$borderColor"}
                                        >
                                            <Text color={!isCustomInput && unit === u ? "$accentColor" : "$gray10"} fontWeight={!isCustomInput && unit === u ? "800" : "400"}>
                                                {u}
                                            </Text>
                                        </MyButton>
                                    ))}
                                    {/* Custom Unit Button */}
                                    <MyButton
                                        h={36}
                                        bg={isCustomInput ? "$accent" : "$surface"}
                                        onPress={() => {
                                            setIsCustomInput(true);
                                            setUnit("");
                                        }}
                                        borderWidth={1}
                                        borderColor={isCustomInput ? "$accent" : "$borderColor"}
                                    >
                                        <Text color={isCustomInput ? "$accentColor" : "$gray10"} fontWeight={isCustomInput ? "800" : "400"}>
                                            Custom +
                                        </Text>
                                    </MyButton>
                                </XStack>
                                {isCustomInput && (
                                    <MyInput
                                        placeholder="Enter custom unit (e.g. miles, pages)"
                                        value={unit}
                                        onChangeText={setUnit}
                                        autoCapitalize="none"
                                        mt="$2"
                                    />
                                )}
                            </YStack>

                            <YStack gap="$4" mt="$2">


                                {/* HIGHER IS BETTER */}
                                <XStack ai="center" jc="space-between" bg="$surface" p="$3" borderRadius="$4" borderWidth={1} borderColor="$borderColor">
                                    <YStack f={1} mr="$4">
                                        <Text fontSize="$3" fontWeight="700" color="$color">Higher is better</Text>
                                        <Text fontSize="$2" color="$gray10">True for weight/reps, False for race times</Text>
                                    </YStack>
                                    <Switch
                                        size="$3"
                                        checked={isHigherBetter}
                                        onCheckedChange={setIsHigherBetter}
                                        native
                                        bg={isHigherBetter ? "$accent" : "$gray8"}
                                    >
                                        <Switch.Thumb animation="bouncy" bg="white" />
                                    </Switch>
                                </XStack>
                            </YStack>

                        </YStack>
                    </ScrollView>
                </KeyboardAvoidingView>

                {/* FOOTER ACTION */}
                <YStack p="$4" borderTopWidth={1} borderColor="$borderColor" bg="$background">
                    {error && (
                        <XStack
                            bg="$orange3"
                            p="$3"
                            borderRadius="$4"
                            gap="$3"
                            ai="center"
                            mb="$4"
                            borderWidth={1}
                            borderColor="$orange5"
                        >
                            <IconSymbol name="exclamationmark.triangle.fill" size={20} color={theme.orange10.get()} />
                            <YStack f={1} gap="$1">
                                <Text color="$orange11" fontSize="$3" fontWeight="700">Attention</Text>
                                <Text color="$orange10" fontSize="$3" lineHeight={20}>
                                    {error.includes("already exists")
                                        ? "This exercise already exists for your crew. Choose a different name."
                                        : error}
                                </Text>
                            </YStack>
                        </XStack>
                    )}
                    <MyButton
                        variant="primary"
                        onPress={handleSubmit}
                        disabled={!isValid || loading}
                        opacity={(!isValid || loading) ? 0.5 : 1}
                        h={50}
                    >
                        <Text color="$accentColor" fontSize="$4" fontWeight="bold">
                            {loading ? "Creating..." : "Create Exercise"}
                        </Text>
                    </MyButton>
                </YStack>
            </YStack>
        </ScreenLayout>
    );
}
