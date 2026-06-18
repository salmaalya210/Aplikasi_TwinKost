import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const STAR_EMOJIS = ['✨', '⭐', '✨'];

export default function TwinkleStars({ height = 200 }) {
  // Create an array of stars
  const stars = useRef(
    Array.from({ length: 10 }).map((_, i) => ({
      id: i,
      x: Math.random() * width,
      y: Math.random() * (height - 30),
      size: Math.random() * 8 + 10,
      emoji: STAR_EMOJIS[Math.floor(Math.random() * STAR_EMOJIS.length)],
      opacity: new Animated.Value(0),
    }))
  ).current;

  useEffect(() => {
    stars.forEach((star) => {
      const startTwinkle = () => {
        // Random opacity target and duration
        const targetOpacity = Math.random() * 0.7 + 0.3;
        const durationIn = Math.random() * 1200 + 800;
        const durationOut = Math.random() * 1200 + 800;
        const delay = Math.random() * 2000;

        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(star.opacity, {
            toValue: targetOpacity,
            duration: durationIn,
            useNativeDriver: true,
          }),
          Animated.timing(star.opacity, {
            toValue: 0,
            duration: durationOut,
            useNativeDriver: true,
          }),
        ]).start(() => {
          startTwinkle();
        });
      };

      startTwinkle();
    });
  }, [stars]);

  return (
    <View style={[StyleSheet.absoluteFillObject, { height, pointerEvents: 'none', overflow: 'hidden' }]}>
      {stars.map((star) => (
        <Animated.View
          key={star.id}
          style={[
            styles.star,
            {
              left: star.x,
              top: star.y,
              opacity: star.opacity,
              transform: [
                {
                  scale: star.opacity.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.6, 1.2],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={{ fontSize: star.size }}>{star.emoji}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  star: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
