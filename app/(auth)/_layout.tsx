import { Slot } from "expo-router";
import { Image, YStack } from "tamagui";

export default function AuthLayout() {
  return (
    <YStack f={1} px="$4" pt="$8" bg="$background">
      {/* LOGO – gore, statičan */}
      <YStack ai="center" mb="$6">
        <Image
          source={require("../../assets/images/logo1.png")}
          width={120}
          height={120}
          resizeMode="contain"
        />
      </YStack>

      {/* FORMA – bez flex grow */}
      <YStack>
        <Slot />
      </YStack>
    </YStack>
  );
}
