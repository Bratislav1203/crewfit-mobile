import { PropsWithChildren } from 'react';
import { SafeAreaView, StatusBar, useColorScheme } from 'react-native';
import { YStack, useTheme } from 'tamagui';

type ScreenLayoutProps = PropsWithChildren<{
    backgroundColor?: string;
}>;

export function ScreenLayout({ children, backgroundColor }: ScreenLayoutProps) {
    const scheme = useColorScheme();
    const theme = useTheme();

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: backgroundColor ?? theme.background.val }}>
            <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} />
            <YStack f={1} bg={backgroundColor ?? '$background'}>
                {children}
            </YStack>
        </SafeAreaView>
    );
}
