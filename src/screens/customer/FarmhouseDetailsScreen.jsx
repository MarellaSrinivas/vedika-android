import React,{useEffect,useState} from 'react';
import {ActivityIndicator,Image,ScrollView,Pressable,StyleSheet,Text,View} from 'react-native';
import api from '../../api/api';
const money=v=>`₹${Number(v||0).toLocaleString('en-IN',{maximumFractionDigits:0})}`;
export default function FarmhouseDetailsScreen({route,navigation}){
 const {farmhouseId}=route.params;const [item,setItem]=useState(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 useEffect(()=>{let active=true;api.get(`/farmhouses/${farmhouseId}`).then(r=>{if(active)setItem(r.data);}).catch(e=>{if(active)setError(e.response?.data?.message||'Unable to load farmhouse details.');}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[farmhouseId]);
 if(loading)return <View style={s.center}><ActivityIndicator size="large" color="#526447"/></View>;
 if(error||!item)return <View style={s.center}><Text style={s.error}>{error||'Farmhouse not found.'}</Text><Pressable onPress={()=>navigation.goBack()}><Text style={s.link}>Go back</Text></Pressable></View>;
 const images=item.images||[];
 return <View style={s.screen}>
  <ScrollView showsVerticalScrollIndicator={false}>
   <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
    {images.length?images.map((im,i)=><Image key={im.id||i} source={{uri:im.imageUrl}} style={s.hero}/>):<View style={[s.hero,s.fallback]}><Text style={s.brand}>VEDIKA</Text></View>}
   </ScrollView>
   <View style={s.body}>
    <Text style={s.kicker}>THE VEDIKA COLLECTION</Text><Text style={s.title}>{item.name}</Text>
    <Text style={s.location}>⌖ {[item.location,item.city,item.state].filter(Boolean).join(', ')}</Text>
    <View style={s.stats}><Text style={s.stat}>{item.bedrooms??'—'} bedrooms</Text><Text style={s.stat}>{item.bathrooms??'—'} bathrooms</Text><Text style={s.stat}>Up to {item.maximumGuests??'—'} guests</Text></View>
    <Text style={s.price}>{money(item.basePrice)} <Text style={s.per}>/ night onwards</Text></Text>
    <Text style={s.section}>About this place</Text><Text style={s.description}>{item.description||'A beautiful place for your special moments.'}</Text>
    {!!item.amenities?.length&&<><Text style={s.section}>Amenities</Text><View style={s.chips}>{item.amenities.map(a=><View key={a.id} style={s.chip}><Text style={s.chipText}>{a.name}</Text></View>)}</View></>}
    {!!item.addons?.length&&<><Text style={s.section}>Available add-ons</Text>{item.addons.map(a=><View key={a.id} style={s.addon}><View style={{flex:1}}><Text style={s.addonName}>{a.name}</Text><Text style={s.addonDesc}>{a.description}</Text></View><Text style={s.addonPrice}>{money(a.price)}</Text></View>)}</>}
    {!!item.houseRules&&<><Text style={s.section}>House rules</Text><Text style={s.description}>{item.houseRules}</Text></>}
    {!!item.eventsPolicy&&<><Text style={s.section}>Events policy</Text><Text style={s.description}>{item.eventsPolicy}</Text></>}
    {!!item.cookingFoodPolicy&&<><Text style={s.section}>Food & cooking</Text><Text style={s.description}>{item.cookingFoodPolicy}</Text></>}
   </View>
  </ScrollView>
  <View style={s.bottom}><View><Text style={s.bottomPrice}>{money(item.basePrice)}</Text><Text style={s.per}>per night onwards</Text></View><Pressable style={s.button} onPress={()=>navigation.navigate('BookingCreate',{farmhouse:item})}><Text style={s.buttonText}>SELECT DATES</Text></Pressable></View>
 </View>;
}
const s=StyleSheet.create({
 screen:{flex:1,backgroundColor:'#F8F7F2'},center:{flex:1,alignItems:'center',justifyContent:'center',padding:25},error:{color:'#B42318',marginBottom:15},link:{color:'#526447',fontWeight:'800'},
 hero:{width:360,height:255,backgroundColor:'#E8E7DF'},fallback:{alignItems:'center',justifyContent:'center'},brand:{fontSize:22,letterSpacing:5,color:'#526447',fontWeight:'800'},
 body:{padding:20},kicker:{fontSize:9,letterSpacing:1.5,color:'#8B7048',fontWeight:'800'},title:{fontSize:27,fontWeight:'900',color:'#262820',marginTop:8},location:{fontSize:13,color:'#77786F',marginTop:7},
 stats:{flexDirection:'row',justifyContent:'space-between',marginTop:17,paddingVertical:14,borderTopWidth:1,borderBottomWidth:1,borderColor:'#E6E2D9'},stat:{fontSize:11,color:'#55574E'},
 price:{fontSize:22,fontWeight:'900',color:'#526447',marginTop:18},per:{fontSize:11,color:'#858579',fontWeight:'400'},
 section:{fontSize:17,fontWeight:'900',color:'#292B24',marginTop:25,marginBottom:10},description:{fontSize:13,color:'#686A61',lineHeight:21},
 chips:{flexDirection:'row',flexWrap:'wrap'},chip:{backgroundColor:'#EDEFE8',paddingHorizontal:12,paddingVertical:8,borderRadius:20,marginRight:7,marginBottom:8},chipText:{fontSize:11,color:'#526447',fontWeight:'700'},
 addon:{flexDirection:'row',alignItems:'center',paddingVertical:12,borderBottomWidth:1,borderColor:'#E9E6DE'},addonName:{fontSize:13,fontWeight:'800',color:'#303229'},addonDesc:{fontSize:11,color:'#858579',marginTop:3},addonPrice:{fontSize:13,fontWeight:'800',color:'#526447'},
 bottom:{padding:14,paddingHorizontal:20,backgroundColor:'#fff',borderTopWidth:1,borderColor:'#E7E4DC',flexDirection:'row',alignItems:'center',justifyContent:'space-between'},bottomPrice:{fontSize:18,fontWeight:'900',color:'#526447'},button:{backgroundColor:'#526447',paddingHorizontal:23,paddingVertical:15,borderRadius:10},buttonText:{color:'#fff',fontSize:12,fontWeight:'900',letterSpacing:.7},
});
