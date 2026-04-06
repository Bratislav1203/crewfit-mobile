import { ScreenLayout } from "@/components/ui/ScreenLayout";
import { Text, YStack } from "tamagui";

export default function StatsScreen() {
    return (
        <ScreenLayout>
            <YStack f={1} ai="center" jc="center">
                <Text color="$color" fontSize="$6">Stats Screen</Text>
            </YStack>
        </ScreenLayout>
    );
}
