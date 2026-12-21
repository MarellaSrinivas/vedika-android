// import React,{useCallback,useEffect,useState} from 'react';
// import {ActivityIndicator,FlatList,Image,Pressable,RefreshControl,StatusBar,StyleSheet,Text,TextInput,View} from 'react-native';
// import api from '../../api/api';

// const money=v=>`₹${Number(v||0).toLocaleString('en-IN',{maximumFractionDigits:0})}`;
// const cover=item=>item?.images?.find(x=>x.coverImage)?.imageUrl||item?.images?.[0]?.imageUrl;

// export default function FarmhouseListScreen({navigation}){
//  const [items,setItems]=useState([]);const [loading,setLoading]=useState(true);const [refreshing,setRefreshing]=useState(false);const [error,setError]=useState('');const [query,setQuery]=useState('');
//  const load=useCallback(async()=>{
//   setError('');
//   try{const r=await api.get('/farmhouses');setItems(Array.isArray(r.data)?r.data:[]);}
//   catch(e){setError(e.response?.data?.message||'Could not load farmhouses. Check your server connection.');}
//   finally{setLoading(false);setRefreshing(false);}
//  },[]);
//  useEffect(()=>{load();},[load]);
//  const filtered=items.filter(x=>`${x.name||''} ${x.location||''} ${x.city||''}`.toLowerCase().includes(query.toLowerCase()));
//  const renderItem=({item})=><Pressable style={s.card} onPress={()=>navigation.navigate('FarmhouseDetails',{farmhouseId:item.id})}>
//   {cover(item)?<Image source={{uri:cover(item)}} style={s.image}/>:<View style={[s.image,s.imageFallback]}><Text style={s.fallbackText}>VEDIKA</Text></View>}
//   <View style={s.cardBody}>
//    <View style={s.row}><Text style={s.name} numberOfLines={1}>{item.name||'Farmhouse'}</Text>{item.rating!=null&&<Text style={s.rating}>★ {item.rating}</Text>}</View>
//    <Text style={s.location} numberOfLines={1}>⌖ {[item.location,item.city,item.state].filter(Boolean).join(', ')||'Location not specified'}</Text>
//    <View style={s.rowBottom}><Text style={s.price}>{money(item.basePrice)} <Text style={s.per}>/ night</Text></Text><Text style={s.capacity}>Up to {item.maximumGuests??'—'} guests</Text></View>
//   </View>
//  </Pressable>;
//  return <View style={s.screen}><StatusBar barStyle="dark-content" backgroundColor="#F8F7F2"/>
//   <View style={s.header}><Text style={s.brand}>VEDIKA</Text><Text style={s.kicker}>FARMHOUSES & PRIVATE CELEBRATIONS</Text><Text style={s.title}>Find your happy place.</Text><Text style={s.subtitle}>Discover a space for your next special moment.</Text>
//    <TextInput style={s.search} value={query} onChangeText={setQuery} placeholder="Search by farmhouse or location" placeholderTextColor="#999"/>
//   </View>
//   <View style={s.sectionRow}><Text style={s.section}>Explore farmhouses</Text><Text style={s.count}>{filtered.length} places</Text></View>
//   {loading?<View style={s.center}><ActivityIndicator size="large" color="#526447"/><Text style={s.muted}>Finding beautiful places...</Text></View>
//   :error?<View style={s.center}><Text style={s.error}>{error}</Text><Pressable onPress={load} style={s.retry}><Text style={s.retryText}>TRY AGAIN</Text></Pressable></View>
//   :<FlatList data={filtered} keyExtractor={x=>String(x.id)} renderItem={renderItem} contentContainerStyle={s.list} showsVerticalScrollIndicator={false}
//    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={()=>{setRefreshing(true);load();}} tintColor="#526447"/>}
//    ListEmptyComponent={<View style={s.center}><Text style={s.empty}>No farmhouses found.</Text></View>}/>}
//  </View>;
// }
// const s=StyleSheet.create({
//  screen:{flex:1,backgroundColor:'#F8F7F2'},header:{paddingHorizontal:20,paddingTop:18,paddingBottom:17,backgroundColor:'#F8F7F2'},
//  brand:{fontSize:22,fontWeight:'900',letterSpacing:4,color:'#526447'},kicker:{fontSize:8,letterSpacing:1.4,color:'#858579',marginTop:3},
//  title:{fontSize:28,fontWeight:'800',color:'#25271F',marginTop:20},subtitle:{fontSize:13,color:'#77786F',marginTop:5},
//  search:{height:48,borderWidth:1,borderColor:'#E1DED5',borderRadius:12,backgroundColor:'#fff',paddingHorizontal:14,marginTop:17,color:'#222'},
//  sectionRow:{paddingHorizontal:20,paddingVertical:12,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
//  section:{fontSize:17,fontWeight:'800',color:'#292B24'},count:{fontSize:12,color:'#858579'},
//  list:{paddingHorizontal:16,paddingBottom:18},card:{backgroundColor:'#fff',borderRadius:16,overflow:'hidden',marginBottom:15,borderWidth:1,borderColor:'#ECE9E1'},
//  image:{width:'100%',height:190,backgroundColor:'#E8E7DF'},imageFallback:{alignItems:'center',justifyContent:'center'},fallbackText:{fontSize:20,letterSpacing:5,color:'#526447',fontWeight:'800'},
//  cardBody:{padding:14},row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},name:{fontSize:17,fontWeight:'800',color:'#292B24',flex:1,marginRight:8},rating:{fontSize:12,color:'#9A7133',fontWeight:'800'},
//  location:{fontSize:12,color:'#77786F',marginTop:7},rowBottom:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:13},
//  price:{fontSize:17,fontWeight:'900',color:'#526447'},per:{fontSize:11,fontWeight:'400',color:'#858579'},capacity:{fontSize:11,color:'#77786F'},
//  center:{flex:1,alignItems:'center',justifyContent:'center',padding:25},muted:{marginTop:10,color:'#777'},error:{color:'#B42318',textAlign:'center'},retry:{padding:13,backgroundColor:'#526447',borderRadius:9,marginTop:15},retryText:{color:'#fff',fontWeight:'800'},empty:{color:'#777'},
// });



import React, { useCallback, useEffect, useState } from 'react';

import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import api from '../../api/api';

const money = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;

const cover = (item) =>
  item?.images?.find((image) => image.coverImage)?.imageUrl ||
  item?.images?.[0]?.imageUrl;

export default function FarmhouseListScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    setError('');

    try {
      const response = await api.get('/farmhouses');

      setItems(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (e) {
      setError(
        e.response?.data?.message ||
          'Could not load properties. Check your server connection.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = items.filter((item) =>
    `${item.name || ''} ${item.location || ''} ${item.city || ''} ${item.state || ''}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );

  const renderItem = ({ item }) => (
    <Pressable
      style={styles.card}
      onPress={() =>
        navigation.navigate('FarmhouseDetails', {
          farmhouseId: item.id,
        })
      }
    >
      {cover(item) ? (
        <Image
          source={{ uri: cover(item) }}
          style={styles.propertyImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.propertyImage, styles.imageFallback]}>
          <Text style={styles.fallbackText}>VEDIKA</Text>
        </View>
      )}

      <View style={styles.cardBody}>
        <View style={styles.row}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name || 'Farmhouse'}
          </Text>

          {item.rating != null && (
            <Text style={styles.rating}>
              ★ {item.rating}
            </Text>
          )}
        </View>

        <Text style={styles.location} numberOfLines={1}>
          ⌖{' '}
          {[
            item.location,
            item.city,
            item.state,
          ].filter(Boolean).join(', ') || 'Location not specified'}
        </Text>

        <View style={styles.rowBottom}>
          <Text style={styles.price}>
            {money(item.basePrice)}
            <Text style={styles.per}> / night</Text>
          </Text>

          <Text style={styles.capacity}>
            Up to {item.maximumGuests ?? '—'} guests
          </Text>
        </View>
      </View>
    </Pressable>
  );

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#F8F7F2"
      />

      {/* Vedika banner - original image proportions */}
      <View style={styles.header}>
        <View style={styles.bannerContainer}>
          <Image
            source={require('../../../assets/vedika-banner.png')}
            style={styles.banner}
            resizeMode="contain"
          />
        </View>

        {/* Search bar outside the banner */}
        <TextInput
          style={styles.search}
          value={query}
          onChangeText={setQuery}
          placeholder="Search by farmhouse, hall or location"
          placeholderTextColor="#999"
          returnKeyType="search"
          autoCorrect={false}
        />
      </View>

      {/* Properties heading */}
      <View style={styles.sectionRow}>
        <Text style={styles.section}>
          Explore properties
        </Text>

        <Text style={styles.count}>
          {filtered.length} places
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#526447" />
          <Text style={styles.muted}>
            Finding beautiful places...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>

          <Pressable onPress={load} style={styles.retry}>
            <Text style={styles.retryText}>TRY AGAIN</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load();
              }}
              tintColor="#526447"
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.empty}>
                No properties found.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F7F2',
  },

  header: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: '#F8F7F2',
  },

  bannerContainer: {
    width: '100%',
    aspectRatio: 1573 / 1000,
    backgroundColor: '#063B25',
    borderRadius: 14,
    overflow: 'hidden',
  },

  banner: {
    width: '100%',
    height: '100%',
  },

  search: {
    height: 50,
    borderWidth: 1,
    borderColor: '#DEDACF',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    marginTop: 15,
    color: '#292B24',
    fontSize: 13,
  },

  sectionRow: {
    paddingHorizontal: 20,
    paddingVertical: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  section: {
    fontSize: 17,
    fontWeight: '800',
    color: '#292B24',
  },

  count: {
    fontSize: 12,
    color: '#858579',
  },

  list: {
    paddingHorizontal: 16,
    paddingBottom: 25,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ECE9E1',
  },

  propertyImage: {
    width: '100%',
    height: 190,
    backgroundColor: '#E8E7DF',
  },

  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  fallbackText: {
    fontSize: 20,
    letterSpacing: 5,
    color: '#526447',
    fontWeight: '800',
  },

  cardBody: {
    padding: 14,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  name: {
    fontSize: 17,
    fontWeight: '800',
    color: '#292B24',
    flex: 1,
    marginRight: 8,
  },

  rating: {
    fontSize: 12,
    color: '#9A7133',
    fontWeight: '800',
  },

  location: {
    fontSize: 12,
    color: '#77786F',
    marginTop: 7,
  },

  rowBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 13,
  },

  price: {
    fontSize: 17,
    fontWeight: '900',
    color: '#526447',
  },

  per: {
    fontSize: 11,
    fontWeight: '400',
    color: '#858579',
  },

  capacity: {
    fontSize: 11,
    color: '#77786F',
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },

  muted: {
    marginTop: 10,
    color: '#777',
  },

  error: {
    color: '#B42318',
    textAlign: 'center',
  },

  retry: {
    padding: 13,
    backgroundColor: '#526447',
    borderRadius: 9,
    marginTop: 15,
  },

  retryText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },

  empty: {
    color: '#777',
    fontSize: 13,
  },
});
