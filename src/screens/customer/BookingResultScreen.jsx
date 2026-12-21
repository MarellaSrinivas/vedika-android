
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const money = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;

export default function BookingResultScreen({ route, navigation }) {
  const { booking } = route.params || {};

  const paymentStatus = booking?.paymentStatus || 'PENDING';
  const bookingStatus = booking?.bookingStatus || 'PENDING_PAYMENT';

  const paymentComplete =
    paymentStatus === 'PAID' ||
    paymentStatus === 'PARTIALLY_PAID';

  const bookingConfirmed = bookingStatus === 'CONFIRMED';

  const title = bookingConfirmed
    ? 'Booking confirmed!'
    : 'Booking request created';

  const subtitle = bookingConfirmed
    ? 'Your payment has been verified successfully. Your farmhouse booking is confirmed.'
    : 'Your booking request has been created, but payment is not yet confirmed.';

  const openBookings = () => {
    navigation.getParent()?.navigate('MyBookings');
  };

  const retryPayment = () => {
    navigation.replace('Payment', { booking });
  };

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View
        style={[
          styles.icon,
          !bookingConfirmed && styles.pendingIcon,
        ]}
      >
        <Text
          style={[
            styles.tick,
            !bookingConfirmed && styles.pendingTick,
          ]}
        >
          {bookingConfirmed ? '✓' : '!'}
        </Text>
      </View>

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.subtitle}>{subtitle}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>BOOKING REFERENCE</Text>

        <Text style={styles.reference}>
          {booking?.bookingReference || '—'}
        </Text>

        <View style={styles.line} />

        <Text style={styles.property}>
          {booking?.farmhouseName || 'Your farmhouse'}
        </Text>

        <Text style={styles.detail}>
          {booking?.location || ''}
        </Text>

        <View style={styles.line} />

        <View style={styles.row}>
          <Text style={styles.key}>Check-in</Text>
          <Text style={styles.value}>
            {booking?.checkIn || '—'}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.key}>Check-out</Text>
          <Text style={styles.value}>
            {booking?.checkOut || '—'}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.key}>Guests</Text>
          <Text style={styles.value}>
            {booking?.guests ?? '—'}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.key}>Total amount</Text>
          <Text style={styles.value}>
            {money(booking?.totalAmount)}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.key}>Amount paid</Text>
          <Text style={styles.value}>
            {money(booking?.amountPaid)}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.key}>Balance due</Text>
          <Text style={styles.value}>
            {money(booking?.balanceDue)}
          </Text>
        </View>

        <View style={styles.line} />

        <View style={styles.row}>
          <Text style={styles.key}>Booking status</Text>
          <Text
            style={[
              styles.status,
              bookingConfirmed && styles.successStatus,
            ]}
          >
            {bookingStatus}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.key}>Payment status</Text>
          <Text
            style={[
              styles.status,
              paymentComplete && styles.successStatus,
            ]}
          >
            {paymentStatus}
          </Text>
        </View>
      </View>

      <Text style={styles.footnote}>
        {bookingConfirmed
          ? 'Keep your booking reference for future communication with The Vedika.'
          : 'You can retry payment from here. Your booking will only be confirmed after the server verifies your payment.'}
      </Text>

      {!paymentComplete && (
        <Pressable
          style={styles.primary}
          onPress={retryPayment}
        >
          <Text style={styles.primaryText}>RETRY PAYMENT</Text>
        </Pressable>
      )}

      <Pressable
        style={[
          styles.primary,
          paymentComplete && styles.firstButton,
        ]}
        onPress={openBookings}
      >
        <Text style={styles.primaryText}>VIEW MY BOOKINGS</Text>
      </Pressable>

      <Pressable
        style={styles.secondary}
        onPress={() => navigation.popToTop()}
      >
        <Text style={styles.secondaryText}>CONTINUE EXPLORING</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    backgroundColor: '#F8F7F2',
    padding: 22,
    justifyContent: 'center',
  },
  icon: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: '#E5EDDF',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingIcon: {
    backgroundColor: '#FFF0D9',
  },
  tick: {
    fontSize: 36,
    color: '#526447',
    fontWeight: '800',
  },
  pendingTick: {
    color: '#A66A19',
  },
  title: {
    fontSize: 25,
    fontWeight: '900',
    color: '#292B24',
    textAlign: 'center',
    marginTop: 18,
  },
  subtitle: {
    fontSize: 13,
    color: '#777',
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#EAE7DF',
  },
  label: {
    fontSize: 9,
    color: '#888',
    letterSpacing: 1.2,
    fontWeight: '800',
  },
  reference: {
    fontSize: 19,
    fontWeight: '900',
    color: '#526447',
    marginTop: 6,
  },
  line: {
    height: 1,
    backgroundColor: '#ECE9E1',
    marginVertical: 15,
  },
  property: {
    fontSize: 17,
    fontWeight: '900',
    color: '#292B24',
  },
  detail: {
    fontSize: 12,
    color: '#777',
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    gap: 10,
  },
  key: {
    fontSize: 12,
    color: '#777',
  },
  value: {
    fontSize: 12,
    fontWeight: '800',
    color: '#292B24',
    textAlign: 'right',
  },
  status: {
    fontSize: 11,
    fontWeight: '900',
    color: '#8B7048',
    textAlign: 'right',
  },
  successStatus: {
    color: '#526447',
  },
  footnote: {
    fontSize: 11,
    color: '#858579',
    lineHeight: 17,
    marginTop: 15,
  },
  primary: {
    height: 52,
    backgroundColor: '#526447',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  firstButton: {
    marginTop: 20,
  },
  primaryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
  },
  secondary: {
    alignItems: 'center',
    padding: 15,
  },
  secondaryText: {
    color: '#526447',
    fontSize: 12,
    fontWeight: '900',
  },
});
