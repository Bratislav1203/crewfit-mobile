import { Input, styled } from 'tamagui';

export const MyInput = styled(Input, {
    name: 'MyInput',
    size: '$4',
    borderWidth: 1,
    borderColor: '$borderColor',
    backgroundColor: '$background',
    color: '$color',
    borderRadius: '$3',
    placeholderTextColor: '$colorFocus',

    focusStyle: {
        borderColor: '$accent',
        borderWidth: 1,
    },
});
