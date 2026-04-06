import { IconSymbol } from "@/components/ui/icon-symbol";
import { StreakResponse } from "@/src/users/user.types";
import { useEffect, useRef } from "react";
import { Animated, Easing, Platform } from "react-native";
import { Text, XStack, YStack } from "tamagui";

interface StreakCardProps {
    streak: StreakResponse;
}

function PulsingFire({ active }: { active: boolean }) {
    const scale = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (!active) return;

        // Skip animation on web to avoid compatibility issues
        if (Platform.OS === "web") return;

        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(scale, {
                    toValue: 1.2,
                    duration: 600,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(scale, {
                    toValue: 1,
                    duration: 600,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        );
        pulse.start();
        return () => pulse.stop();
    }, [active, scale]);

    if (!active) return <Text fontSize={20}>🔥</Text>;

    if (Platform.OS === "web") {
        return <Text fontSize={20}>🔥</Text>;
    }

    return (
        <Animated.View style={{ transform: [{ scale }] }}>
            <Text fontSize={20}>🔥</Text>
        </Animated.View>
    );
}

function StatRow({ icon, label, value, color }: { icon: string; label: string; value: string | number; color?: string }) {
    return (
        <XStack ai="center" gap="$2" py="$1">
            <Text fontSize={16}>{icon}</Text>
            <Text color="$gray10" fontSize="$3" f={1}>{label}</Text>
            <Text color={color || "$color"} fontSize="$4" fontWeight="800">{value}</Text>
        </XStack>
    );
}

export default function StreakCard({ streak }: StreakCardProps) {
    const { global, weekly } = streak;

    return (
        <YStack gap="$3">
            {/* Global Streak */}
            <YStack bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor" p="$4" gap="$2">
                <XStack ai="center" gap="$2" mb="$1">
                    <PulsingFire active={global.current > 0} />
                    <Text color="$color" fontSize="$5" fontWeight="900">Global Streak</Text>
                </XStack>

                <StatRow icon="🔥" label="Current Streak" value={`${global.current} day${global.current !== 1 ? 's' : ''}`} color="#F97316" />
                <StatRow icon="🏆" label="Longest Streak" value={`${global.longest} day${global.longest !== 1 ? 's' : ''}`} color="#FFD700" />
            </YStack>

            {/* Weekly Goal */}
            <YStack bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor" p="$4" gap="$2">
                <XStack ai="center" jc="space-between" mb="$1">
                    <XStack ai="center" gap="$2">
                        <Text fontSize={20}>📅</Text>
                        <Text color="$color" fontSize="$5" fontWeight="900">Weekly Goal</Text>
                    </XStack>
                    {weekly.thisWeekSuccess && (
                        <XStack ai="center" gap="$1" bg="rgba(34,197,94,0.12)" px="$2" py="$1" borderRadius="$3">
                            <IconSymbol name="checkmark.circle.fill" size={16} color="#22C55E" />
                            <Text color="#22C55E" fontSize="$2" fontWeight="700">Week Complete 🎉</Text>
                        </XStack>
                    )}
                </XStack>

                <StatRow icon="🎯" label="Target" value={`${weekly.target} day${weekly.target !== 1 ? 's' : ''}/week`} />
                <StatRow
                    icon="📊"
                    label="This Week"
                    value={`${weekly.thisWeekCount} / ${weekly.target}`}
                    color={weekly.thisWeekCount >= weekly.target ? "#22C55E" : "#F97316"}
                />
                <StatRow icon="🔥" label="Weekly Streak" value={`${weekly.current} week${weekly.current !== 1 ? 's' : ''}`} color="#F97316" />
                <StatRow icon="🏆" label="Longest Weekly" value={`${weekly.longest} week${weekly.longest !== 1 ? 's' : ''}`} color="#FFD700" />
            </YStack>
        </YStack>
    );
}
