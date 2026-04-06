import { Text, XStack, YStack } from "tamagui";

interface WeeklyProgressProps {
    current: number;
    target: number;
    isSuccess?: boolean;
}

export default function WeeklyProgress({ current, target, isSuccess }: WeeklyProgressProps) {
    const pct = target > 0 ? Math.min((current / target) * 100, 100) : 0;
    const isMet = current >= target;
    const barColor = isMet ? "#22C55E" : "#EF4444";

    return (
        <YStack bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor" p="$4" gap="$3">
            <XStack ai="center" jc="space-between">
                <Text color="$gray10" fontSize="$3" fontWeight="600">Weekly Progress</Text>
                <Text color={barColor} fontSize="$3" fontWeight="800">
                    {current} / {target} days
                </Text>
            </XStack>

            {/* Progress bar track */}
            <YStack h={12} bg="$gray5" borderRadius="$10" overflow="hidden">
                <YStack
                    h="100%"
                    w={`${pct}%`}
                    bg={barColor}
                    borderRadius="$10"
                />
            </YStack>

            {/* Day dots */}
            <XStack jc="space-between" px="$1">
                {Array.from({ length: target }, (_, i) => (
                    <YStack
                        key={i}
                        w={24}
                        h={24}
                        borderRadius="$10"
                        ai="center"
                        jc="center"
                        bg={i < current ? barColor : "$gray5"}
                        borderWidth={1}
                        borderColor={i < current ? barColor : "$borderColor"}
                    >
                        <Text
                            fontSize={11}
                            fontWeight="700"
                            color={i < current ? "white" : "$gray10"}
                        >
                            {i + 1}
                        </Text>
                    </YStack>
                ))}
            </XStack>
        </YStack>
    );
}
