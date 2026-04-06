import { MyButton } from "@/components/ui/MyButton";
import { MyInput } from "@/components/ui/MyInput";
import { ScreenLayout } from "@/components/ui/ScreenLayout";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useCrewStore } from "@/src/crews/crews.store";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, TouchableOpacity } from "react-native";
import { Spinner, Text, XStack, YStack, useTheme } from "tamagui";

export default function AddMemberScreen() {
    const router = useRouter();
    const theme = useTheme();
    const { addMember, selectedCrewId } = useCrewStore();

    const [username, setUsername] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isValid = username.trim().length > 0;

    const handleAdd = async () => {
        if (!isValid) return;
        setLoading(true);
        setError(null);

        try {
            await addMember(username);
            // On success
            Alert.alert("Success", "Member added to crew", [
                { text: "OK", onPress: () => router.back() }
            ]);
        } catch (e: any) {
            setError(e.message || "Failed to add member");
            setLoading(false);
        }
    };

    return (
        <ScreenLayout>
            <YStack f={1} bg="$background" p="$4" pt="$8">

                {/* Header with Close */}
                <XStack jc="space-between" ai="center" mb="$6">
                    <YStack>
                        <Text fontSize="$6" fontWeight="900" color="$color">Add Member</Text>
                    </YStack>
                    <TouchableOpacity onPress={() => router.back()}>
                        <YStack bg="$gray4" p="$2" borderRadius="$10">
                            <IconSymbol name="xmark" size={20} color={theme.color.get()} />
                        </YStack>
                    </TouchableOpacity>
                </XStack>

                {/* Form */}
                <YStack gap="$4">
                    <YStack gap="$2">
                        <Text fontSize="$3" color="$gray10">Username</Text>
                        <MyInput
                            placeholder="username"
                            value={username}
                            onChangeText={(t) => { setUsername(t); setError(null); }}
                            autoCapitalize="none"
                            autoFocus
                        />
                    </YStack>

                    {/* Inline Error */}
                    {error && (
                        <XStack ai="center" gap="$2" bg="$errorBackground" p="$3" borderRadius="$3">
                            <IconSymbol name="exclamationmark.triangle" size={16} color={theme.error.get()} />
                            <Text color="$error" fontSize="$3">{error}</Text>
                        </XStack>
                    )}

                    <YStack mt="$4" gap="$3">
                        <MyButton
                            variant="primary"
                            onPress={handleAdd}
                            disabled={!isValid || loading}
                            opacity={(!isValid || loading) ? 0.5 : 1}
                            h={50}
                        >
                            {loading ? (
                                <Spinner color="$accentColor" />
                            ) : (
                                <Text color="$accentColor" fontSize="$4" fontWeight="bold">Add to Crew</Text>
                            )}
                        </MyButton>

                        <MyButton variant="ghost" onPress={() => router.back()} h={50}>
                            <Text color="$gray10" fontSize="$4">Cancel</Text>
                        </MyButton>
                    </YStack>
                </YStack>

            </YStack>
        </ScreenLayout>
    );
}
