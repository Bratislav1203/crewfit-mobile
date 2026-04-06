import { YStack, styled } from 'tamagui';

export const Card = styled(YStack, {
    name: 'Card',
    borderRadius: '$4',
    padding: '$4',
    backgroundColor: '$surface',

    variants: {
        variant: {
            elevated: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
                elevation: 2,
            },
            outlined: {
                borderWidth: 1,
                borderColor: '$borderColor',
                backgroundColor: 'transparent',
            },
            default: {
                backgroundColor: '$surface',
            }
        },
    } as const,

    defaultVariants: {
        variant: 'default',
    },
});
