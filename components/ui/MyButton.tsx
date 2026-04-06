import { Button, styled } from 'tamagui';

export const MyButton = styled(Button, {
    name: 'MyButton',
    borderRadius: '$3',
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',

    variants: {
        variant: {
            primary: {
                backgroundColor: '$accent',
                pressStyle: { opacity: 0.9 },
                // We want the text to be contrasting
                color: '$accentColor',
            },
            outline: {
                backgroundColor: 'transparent',
                borderWidth: 1,
                borderColor: '$borderColor',
                color: '$color',
            },
            ghost: {
                backgroundColor: 'transparent',
            }
        },
    } as const,

    defaultVariants: {
        variant: 'primary',
    },
});
