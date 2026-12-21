
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import RazorpayCheckout from 'react-native-razorpay';
import api from '../../api/api';

const money = value =>
  `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`;

export default function PaymentScreen({ route, navigation }) {
  const { booking } = route.params;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const startPayment = async () => {
    if (!booking?.bookingReference) {
      setError('Booking reference is missing.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // STEP 1: Create Razorpay order through backend
      const orderResponse = await api.post(
        `/payments/booking/${booking.bookingReference}/create-order`
      );

      const order = orderResponse.data;

      if (!order?.keyId || !order?.orderId || !order?.amount) {
        throw new Error('Invalid payment order response from server.');
      }

      // STEP 2: Open native Razorpay checkout
      const options = {
        description: `Booking ${booking.bookingReference}`,
        currency: order.currency || 'INR',
        key: order.keyId,
        amount: String(order.amount),
        name: 'The Vedika',
        order_id: order.orderId,

        prefill: {
          contact: order.customerPhone || '',
        },

        theme: {
          color: '#526447',
        },
      };

      const paymentData = await RazorpayCheckout.open(options);

      // STEP 3: Verify payment on Spring Boot
      const verificationResponse = await api.post('/payments/verify', {
        bookingReference: booking.bookingReference,
        razorpayOrderId: paymentData.razorpay_order_id || order.orderId,
        razorpayPaymentId: paymentData.razorpay_payment_id,
        razorpaySignature: paymentData.razorpay_signature,
      });

      const verification = verificationResponse.data;

      if (!verification.success) {
        throw new Error(
          verification.message || 'Payment verification failed.'
        );
      }

      // STEP 4: Navigate only after backend verification succeeds
      navigation.replace('BookingResult', {
        booking: {
          ...booking,
          ...verification,
        },
      });

    } catch (e) {
      const errorCode = e.code;

      let message =
        e.response?.data?.message ||
        e.response?.data?.error ||
        e.message ||
        'Payment could not be completed.';

      // Razorpay checkout cancellation
      if (
        errorCode === 'PAYMENT_CANCELLED' ||
        errorCode === '2' ||
        errorCode === 'CANCELLED'
      ) {
        message = 'Payment was cancelled. Your booking is still pending payment.';
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const isPaid =
    booking?.paymentStatus === 'PAID' ||
    booking?.bookingStatus === 'CONFIRMED';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.kicker}>THE VEDIKA</Text>

      <Text style={styles.title}>Complete your payment</Text>

      <Text style={styles.subtitle}>
        Secure payment for your farmhouse reservation.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>BOOKING REFERENCE</Text>

        <Text style={styles.reference}>
          {booking?.bookingReference}
        </Text>

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.key}>Farmhouse</Text>
          <Text style={styles.value}>
            {booking?.farmhouseName || 'Vedika Farmhouse'}
          </Text>
        </View>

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

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.key}>Total booking amount</Text>
          <Text style={styles.value}>
            {money(booking?.totalAmount)}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.key}>Payment option</Text>
          <Text style={styles.value}>
            {booking?.paymentOption || 'FULL'}
          </Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.amountLabel}>PAYMENT STATUS</Text>

        <Text style={styles.amount}>
          {money(
            booking?.paymentOption === 'ADVANCE'
              ? 1000
              : booking?.totalAmount
          )}
        </Text>

        <Text style={styles.helper}>
          {booking?.paymentOption === 'ADVANCE'
            ? 'Advance payment'
            : 'Full payment'}
        </Text>
      </View>

      {!!error && (
        <View style={styles.errorBox}>
          <Text style={styles.error}>{error}</Text>
        </View>
      )}

      {isPaid ? (
        <Text style={styles.success}>
          Your payment is already confirmed.
        </Text>
      ) : (
        <Pressable
          style={[styles.button, loading && styles.disabled]}
          onPress={startPayment}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              PAY SECURELY
            </Text>
          )}
        </Pressable>
      )}

      <Text style={styles.secure}>
        Secure payment powered by Razorpay
      </Text>

      <Pressable
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        disabled={loading}
      >
        <Text style={styles.backText}>BACK TO BOOKING</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 22,
    backgroundColor: '#F8F7F2',
    justifyContent: 'center',
  },

  kicker: {
    color: '#8B7048',
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '800',
  },

  title: {
    fontSize: 27,
    fontWeight: '900',
    color: '#292B24',
    marginTop: 10,
  },

  subtitle: {
    color: '#777',
    fontSize: 13,
    marginTop: 7,
    marginBottom: 22,
  },

  card: {
    backgroundColor: '#fff',
    padding: 19,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EAE7DF',
  },

  label: {
    fontSize: 9,
    color: '#888',
    letterSpacing: 1,
    fontWeight: '800',
  },

  reference: {
    fontSize: 18,
    fontWeight: '900',
    color: '#526447',
    marginTop: 7,
  },

  divider: {
    height: 1,
    backgroundColor: '#ECE9E1',
    marginVertical: 16,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
  },

  key: {
    color: '#777',
    fontSize: 12,
    flex: 1,
  },

  value: {
    color: '#292B24',
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'right',
    flexShrink: 1,
  },

  amountLabel: {
    fontSize: 10,
    color: '#888',
    fontWeight: '800',
  },

  amount: {
    fontSize: 30,
    fontWeight: '900',
    color: '#526447',
    marginTop: 6,
  },

  helper: {
    color: '#888',
    fontSize: 11,
    marginTop: 3,
  },

  button: {
    height: 55,
    backgroundColor: '#526447',
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 23,
  },

  disabled: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 1,
  },

  errorBox: {
    backgroundColor: '#FCE9E7',
    borderRadius: 9,
    padding: 12,
    marginTop: 15,
  },

  error: {
    color: '#B42318',
    fontSize: 12,
    lineHeight: 18,
  },

  success: {
    color: '#526447',
    fontWeight: '800',
    marginTop: 20,
  },

  secure: {
    textAlign: 'center',
    fontSize: 11,
    color: '#888',
    marginTop: 17,
  },

  backButton: {
    alignItems: 'center',
    padding: 15,
    marginTop: 8,
  },

  backText: {
    color: '#526447',
    fontSize: 11,
    fontWeight: '900',
  },
});
