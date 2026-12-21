
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import api from '../../api/api';

const formatDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;

const money = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;

export default function BookingCreateScreen({ route, navigation }) {
  const { farmhouse } = route.params;

  const tomorrow = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    date.setHours(12, 0, 0, 0);
    return date;
  }, []);

  const [checkIn, setCheckIn] = useState(tomorrow);

  const [checkOut, setCheckOut] = useState(() => {
    const date = new Date(tomorrow);
    date.setDate(date.getDate() + 1);
    return date;
  });

  const [guests, setGuests] = useState(
    String(farmhouse.minimumGuests || 1)
  );

  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentOption, setPaymentOption] = useState('FULL');
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [picker, setPicker] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const maximumGuests = Number(farmhouse.maximumGuests || 100);

  const nights = Math.max(
    1,
    Math.round((checkOut.getTime() - checkIn.getTime()) / 86400000)
  );

  const toggleAddon = (id) => {
    setSelectedAddons((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const handleDateChange = (field, selectedDate) => {
    setPicker(null);

    if (!selectedDate) return;

    if (field === 'in') {
      setCheckIn(selectedDate);

      if (selectedDate >= checkOut) {
        const nextDate = new Date(selectedDate);
        nextDate.setDate(nextDate.getDate() + 1);
        setCheckOut(nextDate);
      }
    } else {
      setCheckOut(selectedDate);
    }
  };

  const datePicker = (field, value, minDate) => (
    <DateTimePicker
      value={value}
      mode="date"
      display="default"
      minimumDate={minDate}
      onValueChange={(event, selectedDate) => {
        handleDateChange(field, selectedDate);
      }}
      onDismiss={() => setPicker(null)}
    />
  );

  const createBooking = async () => {
    const guestCount = Number(guests);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      guestCount > maximumGuests
    ) {
      setError(`Guests must be between 1 and ${maximumGuests}.`);
      return;
    }

    if (checkIn <= today) {
      setError('Check-in must be a future date.');
      return;
    }

    if (checkOut <= checkIn) {
      setError('Check-out must be after check-in.');
      return;
    }

    if (loading) return;

    setLoading(true);
    setError('');

    try {
      const response = await api.post(
        `/bookings/farmhouses/${farmhouse.id}`,
        {
          checkIn: formatDate(checkIn),
          checkOut: formatDate(checkOut),
          guests: guestCount,
          specialRequests: specialRequests.trim(),
          paymentOption,
          addonIds: selectedAddons,
        }
      );

      const booking = response.data;

      if (!booking || !booking.bookingReference) {
        throw new Error(
          'Booking was created without a booking reference.'
        );
      }

      // Continue to payment. Do not show the success screen yet.
      navigation.navigate('Payment', {
        booking,
      });
    } catch (e) {
      setError(
        e.response?.data?.message ||
          e.response?.data?.error ||
          e.message ||
          'Unable to create booking. The selected dates may be unavailable.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.kicker}>COMPLETE YOUR BOOKING</Text>

        <Text style={styles.title}>{farmhouse.name}</Text>

        <Text style={styles.location}>
          {farmhouse.location || farmhouse.city || ''}
        </Text>

        <View style={styles.card}>
          <Text style={styles.section}>Select your dates</Text>

          <View style={styles.dateRow}>
            <Pressable
              style={styles.dateBox}
              onPress={() => setPicker('in')}
            >
              <Text style={styles.small}>CHECK IN</Text>
              <Text style={styles.date}>{formatDate(checkIn)}</Text>
            </Pressable>

            <Pressable
              style={styles.dateBox}
              onPress={() => setPicker('out')}
            >
              <Text style={styles.small}>CHECK OUT</Text>
              <Text style={styles.date}>{formatDate(checkOut)}</Text>
            </Pressable>
          </View>

          {picker === 'in' &&
            datePicker('in', checkIn, tomorrow)}

          {picker === 'out' &&
            datePicker(
              'out',
              checkOut,
              new Date(checkIn.getTime() + 86400000)
            )}

          <Text style={styles.section}>Number of guests</Text>

          <View style={styles.guestRow}>
            <Pressable
              style={styles.counter}
              onPress={() =>
                setGuests(
                  String(Math.max(1, Number(guests || 1) - 1))
                )
              }
            >
              <Text style={styles.counterText}>−</Text>
            </Pressable>

            <Text style={styles.guestValue}>{guests}</Text>

            <Pressable
              style={styles.counter}
              onPress={() =>
                setGuests(
                  String(
                    Math.min(
                      maximumGuests,
                      Number(guests || 1) + 1
                    )
                  )
                )
              }
            >
              <Text style={styles.counterText}>＋</Text>
            </Pressable>

            <Text style={styles.max}>
              Maximum {farmhouse.maximumGuests || '—'}
            </Text>
          </View>

          {!!farmhouse.addons?.length && (
            <>
              <Text style={styles.section}>Optional add-ons</Text>

              {farmhouse.addons
                .filter((addon) => addon.available !== false)
                .map((addon) => {
                  const selected = selectedAddons.includes(addon.id);

                  return (
                    <Pressable
                      key={addon.id}
                      style={styles.addonRow}
                      onPress={() => toggleAddon(addon.id)}
                    >
                      <View
                        style={[
                          styles.checkbox,
                          selected && styles.checked,
                        ]}
                      >
                        {selected && (
                          <Text style={styles.check}>✓</Text>
                        )}
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text style={styles.addonName}>
                          {addon.name}
                        </Text>

                        <Text style={styles.addonDesc}>
                          {addon.pricingType || 'Additional service'}
                        </Text>
                      </View>

                      <Text style={styles.addonPrice}>
                        {money(addon.price)}
                      </Text>
                    </Pressable>
                  );
                })}
            </>
          )}

          <Text style={styles.section}>Payment preference</Text>

          <View style={styles.paymentRow}>
            <Pressable
              onPress={() => setPaymentOption('FULL')}
              style={[
                styles.paymentOption,
                paymentOption === 'FULL' && styles.paymentSelected,
              ]}
            >
              <Text
                style={[
                  styles.paymentText,
                  paymentOption === 'FULL' &&
                    styles.paymentTextSelected,
                ]}
              >
                Full payment
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setPaymentOption('ADVANCE')}
              style={[
                styles.paymentOption,
                paymentOption === 'ADVANCE' &&
                  styles.paymentSelected,
              ]}
            >
              <Text
                style={[
                  styles.paymentText,
                  paymentOption === 'ADVANCE' &&
                    styles.paymentTextSelected,
                ]}
              >
                ₹1,000 advance
              </Text>
            </Pressable>
          </View>

          <Text style={styles.section}>
            Special requests (optional)
          </Text>

          <TextInput
            style={styles.textarea}
            value={specialRequests}
            onChangeText={setSpecialRequests}
            placeholder="Anything we should know?"
            placeholderTextColor="#999"
            multiline
            maxLength={1000}
          />

          <View style={styles.summary}>
            <Text style={styles.summaryLabel}>Stay duration</Text>

            <Text style={styles.summaryValue}>
              {nights} night{nights === 1 ? '' : 's'}
            </Text>

            <Text style={styles.note}>
              Final price and date availability are validated by
              Vedika's server when you submit the booking.
            </Text>
          </View>

          {!!error && (
            <Text style={styles.error}>{error}</Text>
          )}

          <Pressable
            style={[
              styles.button,
              loading && { opacity: 0.6 },
            ]}
            onPress={createBooking}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                CONTINUE TO PAYMENT
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F7F2',
  },
  content: {
    padding: 18,
    paddingBottom: 30,
  },
  kicker: {
    fontSize: 9,
    letterSpacing: 1.5,
    color: '#8B7048',
    fontWeight: '800',
    marginTop: 8,
  },
  title: {
    fontSize: 25,
    fontWeight: '900',
    color: '#292B24',
    marginTop: 7,
  },
  location: {
    fontSize: 12,
    color: '#777',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 17,
    marginTop: 18,
    borderWidth: 1,
    borderColor: '#EAE7DF',
  },
  section: {
    fontSize: 15,
    fontWeight: '900',
    color: '#292B24',
    marginTop: 20,
    marginBottom: 11,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dateBox: {
    flex: 1,
    padding: 13,
    borderWidth: 1,
    borderColor: '#DEDCD4',
    borderRadius: 10,
  },
  small: {
    fontSize: 9,
    color: '#858579',
    fontWeight: '800',
    letterSpacing: 1,
  },
  date: {
    fontSize: 14,
    color: '#292B24',
    fontWeight: '800',
    marginTop: 7,
  },
  guestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  counter: {
    width: 37,
    height: 37,
    borderRadius: 10,
    backgroundColor: '#EDF0E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterText: {
    fontSize: 20,
    color: '#526447',
  },
  guestValue: {
    fontSize: 17,
    fontWeight: '900',
    color: '#292B24',
  },
  max: {
    fontSize: 11,
    color: '#858579',
  },
  addonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderColor: '#F0EEE8',
    gap: 10,
  },
  checkbox: {
    width: 21,
    height: 21,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#A6AA9D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: {
    backgroundColor: '#526447',
    borderColor: '#526447',
  },
  check: {
    color: '#fff',
    fontWeight: '900',
  },
  addonName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#292B24',
  },
  addonDesc: {
    fontSize: 10,
    color: '#888',
    marginTop: 3,
  },
  addonPrice: {
    fontSize: 12,
    fontWeight: '800',
    color: '#526447',
  },
  paymentRow: {
    flexDirection: 'row',
    gap: 9,
  },
  paymentOption: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DEDCD4',
    borderRadius: 9,
    alignItems: 'center',
  },
  paymentSelected: {
    backgroundColor: '#EDF0E9',
    borderColor: '#526447',
  },
  paymentText: {
    fontSize: 11,
    color: '#686A61',
    fontWeight: '700',
  },
  paymentTextSelected: {
    color: '#526447',
  },
  textarea: {
    minHeight: 82,
    borderWidth: 1,
    borderColor: '#DEDCD4',
    borderRadius: 10,
    padding: 12,
    textAlignVertical: 'top',
    color: '#222',
  },
  summary: {
    backgroundColor: '#F5F5F0',
    padding: 13,
    borderRadius: 10,
    marginTop: 18,
  },
  summaryLabel: {
    fontSize: 11,
    color: '#777',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#526447',
    marginTop: 4,
  },
  note: {
    fontSize: 10,
    color: '#858579',
    lineHeight: 15,
    marginTop: 8,
  },
  error: {
    color: '#B42318',
    fontSize: 12,
    marginTop: 12,
  },
  button: {
    height: 53,
    backgroundColor: '#526447',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 0.6,
  },
});
