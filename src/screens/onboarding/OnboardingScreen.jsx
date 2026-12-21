
import React, { useEffect, useState } from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#1E3B30';
const GOLD = '#C69A42';

const slides = [
  {
    image: require('../../../assets/onboarding-farmhouse.png'),
    title: 'Private farmhouse escapes',
    description:
      'Pools, lawns and quiet weekends — handpicked stays just outside the city.',
  },
  {
    image: require('../../../assets/onboarding-convention.png'),
    title: 'Weddings & grand celebrations',
    description:
      'Convention centres and marriage halls with catering, décor and more.',
  },
  {
    image: require('../../../assets/onboarding-booking.png'),
    title: 'Booking made effortless',
    description:
      'Check availability, compare venues and pay securely in a few taps.',
  },
];

export default function OnboardingScreen({ onComplete }) {
  const [showSplash, setShowSplash] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  const finish = () => {
    onComplete?.();
  };

  const next = () => {
    if (activeIndex < slides.length - 1) {
      setActiveIndex(current => current + 1);
    } else {
      finish();
    }
  };

  // SPLASH SCREEN
  if (showSplash) {
    return (
      <View style={styles.splash}>
        <StatusBar
          barStyle="light-content"
          backgroundColor="#003D27"
        />

        <Image
          source={require('../../../assets/vedika-logo.png')}
          style={[
            styles.logo,
            {
              width: width * 0.78,
              height: height * 0.38,
            },
          ]}
          resizeMode="contain"
          accessibilityLabel="The Vedika Farm House and Convention Centre"
        />
      </View>
    );
  }

  const slide = slides[activeIndex];

  return (
    <ImageBackground
      source={slide.image}
      style={styles.background}
      resizeMode="cover"
      imageStyle={styles.backgroundImage}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* DARK OVERLAY */}
      <View style={styles.scrim} />

      {/* TOP PROGRESS + SKIP */}
      <View
        style={[
          styles.topRow,
          {
            top: insets.top + 20,
          },
        ]}
      >
        <View style={styles.progressTrack}>
          {slides.map((item, index) => (
            <View
              key={item.title}
              style={[
                styles.progressSegment,
                index <= activeIndex
                  ? styles.progressActive
                  : styles.progressInactive,
              ]}
            />
          ))}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skip onboarding"
          onPress={finish}
          hitSlop={12}
          style={styles.skipButton}
        >
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>

      {/* BOTTOM INFORMATION CARD */}
      <View
        style={[
          styles.bottomArea,
          {
            bottom: Math.max(insets.bottom + 16, 24),
          },
        ]}
      >
        <View style={styles.card}>
          <Text style={styles.heading}>
            {slide.title}
          </Text>

          <Text style={styles.description}>
            {slide.description}
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              activeIndex === slides.length - 1
                ? 'Get Started'
                : 'Next'
            }
            onPress={next}
            style={({ pressed }) => [
              styles.nextButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.nextText}>
              {activeIndex === slides.length - 1
                ? 'Get Started'
                : 'Next'}
            </Text>

            <Text style={styles.arrow}>→</Text>
          </Pressable>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  // SPLASH
  splash: {
    flex: 1,
    backgroundColor: '#003D27',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logo: {
    alignSelf: 'center',
  },

  // BACKGROUND IMAGE
  background: {
    flex: 1,
    backgroundColor: '#15382C',
  },

  backgroundImage: {
    width: '100%',
    height: '100%',
  },

  // IMAGE OVERLAY
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
  },

  // TOP CONTROLS
  topRow: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    zIndex: 2,
  },

  progressTrack: {
    flex: 1,
    flexDirection: 'row',
    gap: 5,
  },

  progressSegment: {
    height: 4,
    flex: 1,
    borderRadius: 5,
  },

  progressActive: {
    backgroundColor: GOLD,
  },

  progressInactive: {
    backgroundColor: 'rgba(255,255,255,0.62)',
  },

  skipButton: {
    minWidth: 48,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  skipText: {
    color: '#172B23',
    fontSize: 11,
    fontWeight: '600',
  },

  // BOTTOM CARD POSITION
  bottomArea: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    zIndex: 2,
  },

  // WHITE INFORMATION CARD
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    paddingHorizontal: 19,
    paddingTop: 17,
    paddingBottom: 16,

    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 8,
  },

  // HEADING
  heading: {
    color: '#102D23',
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '800',
    letterSpacing: -0.45,
  },

  // DESCRIPTION
  description: {
    color: '#4F5752',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 7,
    marginBottom: 14,
  },

  // NEXT BUTTON
  nextButton: {
    height: 48,
    borderRadius: 28,
    backgroundColor: GREEN,
    paddingHorizontal: 17,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  pressed: {
    opacity: 0.82,
  },

  nextText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  arrow: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 25,
  },
});
