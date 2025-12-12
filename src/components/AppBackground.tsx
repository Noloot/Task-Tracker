import React, { ReactNode } from "react";
import { ImageBackground, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
    children: ReactNode;
};

export function AppBackground({ children }: Props) {
    return (
        <ImageBackground
            source={require('@/assets/images/background.png')}
            style={styles.background}
            resizeMode='cover'
        >
            <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
                {children}
            </SafeAreaView>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 10,
    },
});