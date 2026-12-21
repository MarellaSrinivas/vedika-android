
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Bell } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import api from '../../api/api';

const COLORS = {
  blue: '#0788D1',
  blueDark: '#006EAE',
  green: '#526447',
  ink: '#202A32',
  muted: '#69747B',
  line: '#E4E9ED',
  page: '#F7F9FA',
  white: '#FFFFFF',
  gold: '#D5B16B',
};

const money = value =>
  `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;
const IMAGE_BASE_URL = 'https://thevedika.com';

const resolveImageUrl = imageUrl => {
  if (!imageUrl) return null;

  // Already an absolute URL: do not prepend the domain again.
  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  // Convert relative backend paths into production image URLs.
  return `${IMAGE_BASE_URL}/${imageUrl.replace(/^\/+/, '')}`;
};

const getCover = item => {
  const cover =
    item?.images?.find(image => image.coverImage)?.imageUrl ||
    item?.images?.[0]?.imageUrl;

  return resolveImageUrl(cover);
};

const getPlace = item =>
  [item?.location, item?.city].filter(Boolean).join(', ') ||
  item?.state ||
  'Hyderabad';

function SectionHeading({ title, subtitle, action, onPress }) {
  return (
    <View style={styles.sectionHeading}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {!!subtitle && (
          <Text style={styles.sectionSubtitle}>{subtitle}</Text>
        )}
      </View>

      {!!action && (
        <Pressable onPress={onPress} hitSlop={8}>
          <Text style={styles.seeAll}>{action} ›</Text>
        </Pressable>
      )}
    </View>
  );
}

function PropertyCard({ item, onPress, featured = false }) {
  const image = getCover(item);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Pressable
      style={[
        styles.propertyCard,
        featured ? styles.featuredCard : styles.recommendedCard,
      ]}
      onPress={onPress}
    >
      <View style={styles.propertyImageWrap}>
        {image && !imageFailed ? (
          <Image
  source={{
    uri: image,
    cache: 'force-cache',
  }}
  style={styles.propertyImage}
  resizeMode="cover"
  onError={error => {
    console.log('Farmhouse image loading failed:', image);
    console.log(error.nativeEvent);
    setImageFailed(true);
  }}
/>
        ) : (
          <View style={[styles.propertyImage, styles.imageFallback]}>
            <Text style={styles.fallbackBrand}>THE VEDIKA</Text>
            <Text style={styles.fallbackCaption}>
              Property photos coming soon
            </Text>
          </View>
        )}

        <View style={styles.instantPill}>
          <Text style={styles.instantText}>
            {item?.instantBooking ? 'Instant Booking' : 'Private Stay'}
          </Text>
        </View>

        <View style={styles.heart}>
          <Text style={styles.heartText}>♡</Text>
        </View>
      </View>

      <View style={styles.propertyInfo}>
        <View style={styles.propertyNameRow}>
          <Text style={styles.propertyName} numberOfLines={1}>
            {item?.name || 'Farmhouse'}
          </Text>

          {item?.rating != null && (
            <View style={styles.ratingPill}>
              <Text style={styles.ratingText}>
                ★ {Number(item.rating).toFixed(1)}
                {item?.reviewCount ? ` (${item.reviewCount})` : ''}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.propertyLocation} numberOfLines={1}>
          ⌖ {getPlace(item)}
        </Text>

        <Text style={styles.propertyMeta} numberOfLines={1}>
          {item?.maximumGuests ?? '—'} Guests · {item?.bedrooms ?? '—'} Bedrooms
          {item?.amenities?.length
            ? ` · ${item.amenities[0]?.name || item.amenities[0]}`
            : ''}
        </Text>

        <View style={styles.propertyFooter}>
          <Text style={styles.propertyPrice}>
            {money(item?.basePrice)}
            <Text style={styles.perNight}> / night</Text>
          </Text>
          <Text style={styles.viewLink}>View ›</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [selectedType, setSelectedType] = useState('Farmhouse');
  const [selectedLocation, setSelectedLocation] = useState('');

  const loadProperties = useCallback(async () => {
    setError('');

    try {
      const response = await api.get('/farmhouses');

      setProperties(
        Array.isArray(response.data)
          ? response.data.filter(item => item?.active !== false)
          : [],
      );
    } catch (e) {
      setError(
        e.response?.data?.message ||
          'We could not load properties right now.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  const destinations = useMemo(() => {
    const grouped = new Map();

    properties.forEach(item => {
      const name = item?.location || item?.city || item?.state;

      if (name && !grouped.has(String(name).trim())) {
        grouped.set(String(name).trim(), item);
      }
    });

    return Array.from(grouped.entries())
      .slice(0, 8)
      .map(([name, item]) => ({ name, item }));
  }, [properties]);

  const featured = useMemo(
    () =>
      [...properties]
        .sort(
          (a, b) =>
            (Number(b.rating) || 0) - (Number(a.rating) || 0),
        )
        .slice(0, 5),
    [properties],
  );

  const recommended = useMemo(
    () =>
      [...properties]
        .sort(
          (a, b) =>
            (Number(b.reviewCount) || 0) -
            (Number(a.reviewCount) || 0),
        )
        .slice(0, 5),
    [properties],
  );

  const openExplore = () =>
    navigation.navigate('Explore', {
      screen: 'FarmhouseList',
    });

  const openProperty = item =>
    navigation.navigate('Explore', {
      screen: 'FarmhouseDetails',
      params: { farmhouseId: item.id },
    });

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.white}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadProperties();
            }}
            tintColor={COLORS.blue}
          />
        }
        contentContainerStyle={{
          paddingBottom: 24 + insets.bottom,
        }}
      >
        {/* HEADER */}
        <View style={styles.topHeader}>
          <Image
            source={require('../../../assets/vedika-logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.brandName}>The Vedika</Text>

          <View style={{ flex: 1 }} />

          <Pressable
            style={styles.locationButton}
            onPress={() =>
              Alert.alert(
                'Choose location',
                destinations.length
                  ? destinations.map(d => d.name).join('\n')
                  : 'Locations will appear when properties are available.',
              )
            }
          >
            <Text style={styles.pin}>⌖</Text>
            <Text
              style={styles.locationButtonText}
              numberOfLines={1}
            >
              {selectedLocation || 'Hyderabad'}
            </Text>
            <Text style={styles.chevron}>⌄</Text>
          </Pressable>

<Pressable
  style={styles.notificationButton}
  onPress={() =>
    Alert.alert('Notifications', 'You are all caught up!')
  }
>
  <Bell
    size={23}
    color={COLORS.ink}
    strokeWidth={1.8}
  />

  <View style={styles.notificationDot}>
    <Text style={styles.notificationCount}>3</Text>
  </View>
</Pressable>
        </View>

        {/* SEARCH PANEL */}
        <View style={styles.searchPanel}>
          <View style={styles.typeSwitch}>
            {['Farmhouse', 'Events'].map(type => (
              <Pressable
                key={type}
                onPress={() => {
                  setSelectedType(type);

                  if (type === 'Events') {
                    Alert.alert(
                      'Events',
                      'Event venue discovery is coming soon. You can explore farmhouse stays for now.',
                    );
                  }
                }}
                style={[
                  styles.typeButton,
                  selectedType === type && styles.typeButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.typeIcon,
                    selectedType === type && styles.typeTextActive,
                  ]}
                >
                  {type === 'Farmhouse' ? '⌂' : '✧'}
                </Text>

                <Text
                  style={[
                    styles.typeText,
                    selectedType === type && styles.typeTextActive,
                  ]}
                >
                  {type}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            style={styles.searchLocation}
            onPress={() =>
              Alert.alert(
                'Choose a destination',
                destinations.length
                  ? destinations.map(d => d.name).join('\n')
                  : 'No destinations available yet.',
              )
            }
          >
            <Text style={styles.searchIcon}>⌕</Text>

            <View style={{ flex: 1 }}>
              <Text style={styles.searchQuestion}>
                Where do you want to stay?
              </Text>

              <Text style={styles.searchHint}>
                {destinations.slice(0, 3).map(d => d.name).join(' · ') ||
                  'Explore beautiful stays around Hyderabad'}
              </Text>
            </View>

            <View style={styles.filterCircle}>
              <Text style={styles.filterIcon}>☷</Text>
            </View>
          </Pressable>

          <View style={styles.dateRow}>
            <Pressable
              style={styles.dateBox}
              onPress={() =>
                Alert.alert(
                  'Check-in date',
                  'Choose your dates on the property booking screen.',
                )
              }
            >
              <Text style={styles.dateLabel}>▣ From</Text>
              <Text style={styles.dateValue}>Select check-in</Text>
            </Pressable>

            <Pressable
              style={styles.dateBox}
              onPress={() =>
                Alert.alert(
                  'Check-out date',
                  'Choose your dates on the property booking screen.',
                )
              }
            >
              <Text style={styles.dateLabel}>▣ To</Text>
              <Text style={styles.dateValue}>Select check-out</Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.exploreButton}
            onPress={openExplore}
          >
            <Text style={styles.exploreButtonText}>
              Explore Farmhouse Stays →
            </Text>
          </Pressable>
        </View>

        {/* HERO BANNER */}
        {/* <Pressable
          style={styles.heroWrap}
          onPress={openExplore}
        >
           <Image
            source={require('../../../assets/vedika-banner.png')}
            style={styles.heroImage}
            resizeMode="contain"
          />
        </Pressable> */}

        {/* FEATURED PROPERTIES */}
        <View style={styles.contentSection}>
          <SectionHeading
            title="Featured Properties"
            subtitle="Handpicked private estates & villas"
            action="See All"
            onPress={openExplore}
          />

          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={COLORS.blue} />
              <Text style={styles.loadingText}>
                Finding beautiful stays...
              </Text>
            </View>
          ) : error ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>{error}</Text>
              <Pressable onPress={loadProperties}>
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </View>
          ) : featured.length ? (
            featured.map(item => (
              <PropertyCard
                key={String(item.id)}
                item={item}
                featured
                onPress={() => openProperty(item)}
              />
            ))
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                New properties are being added. Check back soon.
              </Text>
            </View>
          )}
        </View>

        {/* POPULAR DESTINATIONS */}
        <View style={styles.contentSection}>
          <SectionHeading
            title="Popular Destinations"
            subtitle="Scenic getaways around Hyderabad"
            action="See All"
            onPress={openExplore}
          />

          {destinations.length ? (
            <FlatList
              horizontal
              data={destinations}
              keyExtractor={item => item.name}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.destinationList}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.destinationCard}
                  onPress={() => {
                    setSelectedLocation(item.name);
                    openExplore();
                  }}
                >
                  {getCover(item.item) ? (
                    <Image
                      source={{ uri: getCover(item.item) }}
                      style={styles.destinationImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View
                      style={[
                        styles.destinationImage,
                        styles.imageFallback,
                      ]}
                    >
                      <Text style={styles.fallbackBrand}>VEDIKA</Text>
                    </View>
                  )}

                  <View style={styles.staysBadge}>
                    <Text style={styles.staysBadgeText}>
                      {
                        properties.filter(
                          p =>
                            (p.location || p.city || p.state) ===
                            item.name,
                        ).length
                      }{' '}
                      Stays
                    </Text>
                  </View>

                  <View style={styles.destinationInfo}>
                    <Text
                      style={styles.destinationName}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                    <Text style={styles.destinationDistance}>
                      Explore nearby stays
                    </Text>
                  </View>
                </Pressable>
              )}
            />
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                Destinations will appear as properties become available.
              </Text>
            </View>
          )}
        </View>

        {/* EXCLUSIVE OFFERS */}
        <View style={styles.contentSection}>
          <SectionHeading
            title="Exclusive Offers & Deals"
            action="View Offers"
            onPress={() =>
              Alert.alert(
                'Offers',
                'Offers will be announced here.',
              )
            }
          />

          <View style={styles.offerCard}>
            <View style={styles.offerOrb} />

            <Text style={styles.offerTag}>WEEKEND SPECIAL</Text>

            <Text style={styles.offerTitle}>
              Make your next
              {'\n'}
              weekend memorable
            </Text>

            <Text style={styles.offerDescription}>
              Discover private villas and beautiful
              {'\n'}
              farmhouse escapes around Hyderabad.
            </Text>

            <View style={styles.offerDivider} />

            <View style={styles.offerFooter}>
              <Text style={styles.offerCode}>VEDIKA</Text>

              <Pressable
                style={styles.offerButton}
                onPress={openExplore}
              >
                <Text style={styles.offerButtonText}>
                  Explore stays
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* RECOMMENDED */}
        <View style={styles.contentSection}>
          <SectionHeading
            title="Recommended for You"
            subtitle="Explore highly rated stays"
            action="See All"
            onPress={openExplore}
          />

          {recommended.length ? (
            recommended.map(item => (
              <PropertyCard
                key={`recommended-${item.id}`}
                item={item}
                onPress={() => openProperty(item)}
              />
            ))
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                Recommendations will appear when properties are available.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

topHeader: {
  minHeight: 95,
  paddingHorizontal: 20,
  paddingTop: 25,
  paddingBottom: 5,
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: COLORS.white,
},

  logo: {
    width: 37,
    height: 43,
    marginRight: 7,
  },

  brandName: {
    color: COLORS.blueDark,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },

  locationButton: {
    height: 38,
    maxWidth: 133,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 22,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },

  pin: {
    color: COLORS.blue,
    fontSize: 17,
    marginRight: 4,
  },

  locationButtonText: {
    color: COLORS.ink,
    fontSize: 11,
    fontWeight: '600',
    maxWidth: 78,
  },

  chevron: {
    color: COLORS.muted,
    marginLeft: 5,
    fontSize: 15,
  },

  notificationButton: {
    width: 39,
    height: 39,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  bell: {
    color: COLORS.ink,
    fontSize: 22,
  },

  notificationDot: {
    position: 'absolute',
    top: -3,
    right: -2,
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#D51F2A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  notificationCount: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
  },

  searchPanel: {
    marginHorizontal: 12,
    marginTop: 2,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5EAF0',
    borderRadius: 22,
    backgroundColor: '#fff',
    shadowColor: '#25394A',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },

  typeSwitch: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 11,
  },

  typeButton: {
    flex: 1,
    height: 41,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },

  typeButtonActive: {
    backgroundColor: COLORS.blue,
    borderColor: COLORS.blue,
  },

  typeIcon: {
    color: COLORS.blue,
    fontSize: 16,
  },

  typeText: {
    color: COLORS.ink,
    fontWeight: '700',
    fontSize: 13,
  },

  typeTextActive: {
    color: '#fff',
  },

  searchLocation: {
    minHeight: 55,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    marginBottom: 10,
  },

  searchIcon: {
    fontSize: 24,
    color: COLORS.ink,
    marginRight: 10,
  },

  searchQuestion: {
    color: COLORS.ink,
    fontSize: 12,
    fontWeight: '800',
  },

  searchHint: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 3,
  },

  filterCircle: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: COLORS.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },

  filterIcon: {
    color: '#fff',
    fontSize: 20,
  },

  dateRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },

  dateBox: {
    flex: 1,
    height: 57,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 10,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },

  dateLabel: {
    color: COLORS.blue,
    fontSize: 10,
    fontWeight: '600',
  },

  dateValue: {
    color: COLORS.ink,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },

  exploreButton: {
    height: 41,
    borderRadius: 9,
    backgroundColor: COLORS.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },

  exploreButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
  },

  // Banner sizing fix:
  // contain keeps the complete banner artwork visible.
heroWrap: {
  aspectRatio: 1.58,
  width: '90%',
  marginTop: 10,
  alignSelf: 'center',
  borderRadius: 16,
  overflow: 'hidden',
  backgroundColor: '#06452E',
},

heroImage: {
  width: '100%',
  height: '100%',
  resizeMode: 'contain',
},

  contentSection: {
    marginTop: 25,
  },

  sectionHeading: {
    paddingHorizontal: 17,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },

  sectionTitle: {
    color: COLORS.blue,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },

  sectionSubtitle: {
    color: '#5F676D',
    fontSize: 11,
    marginTop: 2,
  },

  seeAll: {
    color: COLORS.blue,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 8,
  },

  propertyCard: {
    marginHorizontal: 16,
    marginBottom: 15,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E0E5E8',
    backgroundColor: '#fff',
    shadowColor: '#24323A',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },

  featuredCard: {},

  recommendedCard: {
    marginHorizontal: 17,
  },

  propertyImageWrap: {
    height: 190,
    backgroundColor: '#E9ECEB',
  },

  propertyImage: {
    width: '100%',
    height: '100%',
  },

  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E7EDE5',
  },

  fallbackBrand: {
    color: COLORS.green,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 3,
  },

  fallbackCaption: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 7,
  },

  instantPill: {
    position: 'absolute',
    left: 11,
    top: 11,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: COLORS.blue,
  },

  instantText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
  },

  heart: {
    position: 'absolute',
    right: 11,
    top: 10,
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heartText: {
    color: '#C91F2B',
    fontSize: 23,
    lineHeight: 27,
  },

  propertyInfo: {
    paddingHorizontal: 13,
    paddingTop: 11,
    paddingBottom: 12,
  },

  propertyNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  propertyName: {
    color: '#2C3033',
    fontSize: 14,
    fontWeight: '800',
    flex: 1,
    marginRight: 8,
  },

  ratingPill: {
    borderWidth: 1,
    borderColor: '#E8E5DC',
    backgroundColor: '#F8F7F2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 15,
  },

  ratingText: {
    color: '#55534D',
    fontSize: 10,
    fontWeight: '700',
  },

  propertyLocation: {
    color: '#596267',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 8,
  },

  propertyMeta: {
    color: '#596267',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 8,
  },

  propertyFooter: {
    borderTopWidth: 1,
    borderTopColor: '#EDF0F1',
    marginTop: 11,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  propertyPrice: {
    color: '#303638',
    fontSize: 14,
    fontWeight: '900',
  },

  perNight: {
    color: '#69747B',
    fontSize: 10,
    fontWeight: '400',
  },

  viewLink: {
    color: COLORS.blue,
    fontSize: 12,
    fontWeight: '800',
  },

  loadingRow: {
    paddingVertical: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  loadingText: {
    color: COLORS.muted,
    fontSize: 12,
  },

  emptyBox: {
    marginHorizontal: 17,
    padding: 18,
    borderRadius: 12,
    backgroundColor: COLORS.page,
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
  },

  retryText: {
    color: COLORS.blue,
    fontWeight: '800',
    marginTop: 8,
  },

  destinationList: {
    paddingHorizontal: 16,
    paddingBottom: 2,
  },

  destinationCard: {
    width: 148,
    marginRight: 11,
    borderWidth: 1,
    borderColor: '#E2E7E9',
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },

  destinationImage: {
    width: '100%',
    height: 100,
  },

  staysBadge: {
    position: 'absolute',
    top: 72,
    left: 8,
    borderRadius: 13,
    paddingHorizontal: 9,
    paddingVertical: 4,
    backgroundColor: COLORS.blue,
  },

  staysBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
  },

  destinationInfo: {
    paddingHorizontal: 10,
    paddingVertical: 9,
  },

  destinationName: {
    color: '#303638',
    fontSize: 13,
    fontWeight: '800',
  },

  destinationDistance: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 3,
  },

  offerCard: {
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 20,
    backgroundColor: '#06121A',
    overflow: 'hidden',
  },

  offerOrb: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 60,
    right: -43,
    top: -42,
    backgroundColor: '#075D8D',
  },

  offerTag: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.blue,
    color: '#fff',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    overflow: 'hidden',
  },

  offerTitle: {
    color: '#fff',
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '900',
    marginTop: 12,
  },

  offerDescription: {
    color: '#E1E6E8',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },

  offerDivider: {
    borderTopWidth: 1,
    borderColor: '#314047',
    borderStyle: 'dashed',
    marginTop: 16,
  },

  offerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },

  offerCode: {
    color: COLORS.gold,
    borderWidth: 1,
    borderColor: '#8E713F',
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 10,
    fontWeight: '800',
  },

  offerButton: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 18,
  },

  offerButtonText: {
    color: '#14232A',
    fontSize: 11,
    fontWeight: '900',
  },
});
