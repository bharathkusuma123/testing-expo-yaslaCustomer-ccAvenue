 // import React, { useState, useEffect } from 'react';
// import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet, ScrollView, Alert, Linking, ActivityIndicator } from 'react-native';
// import FontAwesome from 'react-native-vector-icons/FontAwesome';
// import { Calendar } from 'react-native-calendars';
// import axios from 'axios';
// import { useAuth } from '../../Context/AuthContext';

// const SalonServices = ({ route, navigation }) => {
//   const { salonId, salonName, city } = route.params;
//   const { customer } = useAuth();
//   const customerId = customer?.data?.customer_id;
//   const [activeTab, setActiveTab] = useState('Male');
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
//   const [markedDates, setMarkedDates] = useState({});
//   const [showCalendar, setShowCalendar] = useState(false);
//   const [selectedStylist, setSelectedStylist] = useState(null);
//   const [selectedTime, setSelectedTime] = useState(null);
//   const [servicesData, setServicesData] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [stylists, setStylists] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const phoneNumber = '+91 6302042304';

//   const timeSlots = [
//     "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
//     "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM",
//     "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"
//   ];

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         setLoading(true);

//         // Fetch services for the salon and gender
//         const servicesResponse = await axios.get(
//           `https://yaslaservice.com:81/salon/${salonId}/services/${activeTab.toLowerCase()}/`
//         );

//         // Process services data
//         const services = servicesResponse.data || [];
//         setServicesData(services);
//         console.log("Services=",services)


//         // Extract unique categories
//         const uniqueCategories = [...new Set(services.map(service => service.category_name))];
//         setCategories(uniqueCategories.map((category, index) => ({
//           id: index + 1,
//           name: category || 'Other Services'
//         })));

//         // Select the first category by default
//         if (uniqueCategories.length > 0) {
//           setSelectedCategory(uniqueCategories[0] || 'Other Services');
//         }

//         // Fetch stylists for this salon
//         const usersResponse = await axios.get('https://yaslaservice.com:81/users/');
//         const allUsers = usersResponse.data.data || [];

//         const salonStylists = allUsers.filter(user =>
//           user.user_role === 'Stylist' && user.salon == salonId
//         ).map(stylist => ({
//           id: stylist.id,
//           name: stylist.full_name,
//           specialty: stylist.user_role,
//           rating: '4.5'
//         }));

//         setStylists(salonStylists);
//         setLoading(false);
//       } catch (err) {
//         console.error('Error fetching data:', err);
//         setError(err);
//         setLoading(false);
//         Alert.alert("Error", "Failed to load data from server.");
//       }
//     };

//     fetchData();
//   }, [salonId, activeTab]);


//   const groupServicesByCategory = () => {
//     return servicesData.reduce((acc, service) => {
//       const category = service.category_name || 'Other Services';
//       if (!acc[category]) {
//         acc[category] = [];
//       }

//       const [hours, minutes] = service.completion_time.split(':').map(Number);
//       const totalMinutes = hours * 60 + minutes;
//       acc[category].push({
//         id: service.id,
//         service:service.service,
//         name: service.service_name,
//         duration: `${totalMinutes} mins`,
//         price: `₹${service.cost}`,
//         category: category
//       });
//       console.log("duration:", service.completion_time.split(':')[0]);
//       return acc;
//     }, {});
//   };

//   const servicesByCategory = groupServicesByCategory();

//   useEffect(() => {
//     const today = new Date().toISOString().split('T')[0];
//     setMarkedDates({
//       [today]: { selected: true, selectedColor: '#FF6B6B' }
//     });
//   }, []);

//   useEffect(() => {
//     setSelectedServices([]);
//     setSelectedStylist(null);
//     setSelectedTime(null);
//     setSelectedCategory(null);
//   }, [activeTab]);

//   const makeCall = () => {
//     const url = `tel:${phoneNumber}`;
//     Linking.canOpenURL(url)
//       .then((supported) => {
//         if (!supported) {
//           Alert.alert('Error', 'Calling not supported on this device');
//         } else {
//           return Linking.openURL(url);
//         }
//       })
//       .catch((err) => console.error('Error:', err));
//   };

//   const handleDateSelect = (day) => {
//     setSelectedDate(day.dateString);
//     setMarkedDates({
//       [day.dateString]: { selected: true, selectedColor: '#FF6B6B' }
//     });
//     setShowCalendar(false);
//   };

// const handleServiceSelect = (service) => {
//   setSelectedServices(prev => {
//     const isSelected = prev.some(s => s.id === service.id);
//     let updatedServices;

//     if (isSelected) {
//       updatedServices = prev.filter(s => s.id !== service.id);
//     } else {
//       updatedServices = [...prev, service];
//     }

//     console.log("🛠 Full Selected Services:", updatedServices); // full details
//     console.log("🆔 Selected Service IDs:", updatedServices.map(s => s.service));

//     return updatedServices;
//   });
// };



//   const isServiceSelected = (service) => {
//     return selectedServices.some(s => s.id === service.id);
//   };

//   const handleTimeSelect = (time) => {
//     setSelectedTime(time);
//   };

//   const handleStylistSelect = (stylist) => {
//     setSelectedStylist(stylist);
//   };

//   const calculateTotals = () => {
//     return selectedServices.reduce((totals, service) => {
//       const durationMatch = service.duration.match(/(\d+)/);
//       const priceMatch = service.price.match(/(\d+)/);

//       const duration = durationMatch ? parseInt(durationMatch[0]) : 0;
//       const price = priceMatch ? parseInt(priceMatch[0]) : 0;

//       return {
//         totalDuration: totals.totalDuration + duration,
//         totalPrice: totals.totalPrice + price
//       };
//     }, { totalDuration: 0, totalPrice: 0 });
//   };

//   const { totalDuration, totalPrice } = calculateTotals();

//   const convertToISOString = (time12h) => {
//     const [time, modifier] = time12h.split(' ');
//     let [hours, minutes] = time.split(':').map(Number);

//     if (modifier === 'PM' && hours !== 12) hours += 12;
//     if (modifier === 'AM' && hours === 12) hours = 0;

//     const date = new Date(selectedDate);
//     date.setHours(hours);
//     date.setMinutes(minutes);
//     date.setSeconds(0);
//     date.setMilliseconds(0);

//     return date.toISOString();
//   };

//   const handleBookAppointment = async () => {
//     if (selectedServices.length === 0) {
//       Alert.alert("Error", "Please select at least one service");
//       return;
//     }
//     if (!selectedTime) {
//       Alert.alert("Error", "Please select a time slot");
//       return;
//     }
//     if (!selectedStylist) {
//       Alert.alert("Error", "Please select a stylist");
//       return;
//     }

//     setLoading(true);

//     try {
//       const startDateTimeISO = convertToISOString(selectedTime);

//       const validServices = servicesData.map(s => s.service);
//       const appointmentServices = selectedServices
//         .filter(s => validServices.includes(s.service))
//         .map(s => ({ service: s.service }));


//       const payload = {
//         salon: salonId,
//         stylist: selectedStylist.id,
//         customer: customerId,
//         start_datetime: startDateTimeISO,
//         status: "Pending",
//         payment_status: "Unpaid",
//         payment_mode: "Card",
//         customer_message: "Please don't delay the appointment.",
//         staff_notes: "Customer prefers quiet service.",
//         appointment_services: appointmentServices
//       };

//       console.log("Payload being sent:", JSON.stringify(payload, null, 2));

//       const response = await axios.post(
//         "https://yaslaservice.com:81/appointments/",
//         payload
//       );

//       setLoading(false);

//       Alert.alert(
//         "Booking Successful",
//         `Your appointment for ${selectedServices.length} service(s) has been booked successfully.`,
//         [
//           {
//             text: "OK",
//             onPress: () => {
//               setSelectedServices([]);
//               setSelectedStylist(null);
//               setSelectedTime(null);
//               navigation.navigate("BookingsStack");
//             }
//           }
//         ]
//       );
//     } catch (error) {
//       setLoading(false);
//       console.error("Appointment post error:", error);

//       if (error.response) {
//         console.log("Status:", error.response.status);
//         console.log("Data:", error.response.data);
//         Alert.alert(
//           "Error",
//           `Failed to book appointment.\nServer responded with: ${JSON.stringify(error.response.data)}`
//         );
//       } else if (error.request) {
//         Alert.alert("Error", "No response from server. Check your network.");
//       } else {
//         Alert.alert("Error", "An unexpected error occurred.");
//       }
//     }
//   };


//   const formatTime = (time) => {
//     return time.replace(/\s([AP]M)$/, '$1');
//   };

//   if (loading) {
//     return (
//       <View style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0000ff" />
//         <Text>Loading data...</Text>
//       </View>
//     );
//   }

//   if (error) {
//     return (
//       <View style={[styles.container, styles.center]}>
//         <Text>Error loading data. Please try again later.</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       {/* Salon Header */}
//       <View style={styles.header}>
//         <View style={styles.headerTextContainer}>
//           <Text style={styles.salonName}>{salonName}</Text>
//           <Text style={styles.salonLocation}>{city}</Text>
//         </View>
//         <View style={styles.headerIconsContainer}>
//           <TouchableOpacity
//             onPress={() => {
//               const lat = 28.6139;
//               const lng = 77.2090;
//               const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
//               Linking.openURL(url).catch(err => Alert.alert("Error", "Could not open maps"));
//             }}
//             style={styles.iconButton}
//           >
//             <FontAwesome name="map-marker" size={24} color="#ff0000ff" />
//           </TouchableOpacity>

//           <TouchableOpacity
//             onPress={() => {
//               const url = `https://wa.me/${phoneNumber}`;
//               Linking.openURL(url).catch(err => Alert.alert("Error", "WhatsApp is not installed"));
//             }}
//             style={styles.iconButton}
//           >
//             <FontAwesome name="whatsapp" size={24} color="#25D366" />
//           </TouchableOpacity>

//           <TouchableOpacity onPress={makeCall} style={styles.iconButton}>
//             <FontAwesome name="phone" size={24} color="#000000ff" />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Gender Tabs */}
//       <View style={styles.tabsWrapper}>
//         <FlatList
//           horizontal
//           data={['Male', 'Female']}
//           keyExtractor={(item) => item}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={[
//                 styles.tab,
//                 activeTab === item && styles.activeTab
//               ]}
//               onPress={() => setActiveTab(item)}
//             >
//               <Text style={[
//                 styles.tabText,
//                 activeTab === item && styles.activeTabText
//               ]}>
//                 {item}
//               </Text>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={styles.tabContainer}
//           showsHorizontalScrollIndicator={false}
//         />
//       </View>

//       {/* Service Category Tabs */}
//       <View style={styles.tabsWrapper}>
//         <FlatList
//           horizontal
//           data={categories}
//           keyExtractor={(item) => item.id.toString()}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={[
//                 styles.categoryTab,
//                 selectedCategory === item.name && styles.activeCategoryTab
//               ]}
//               onPress={() => setSelectedCategory(item.name)}
//             >
//               <Text style={[
//                 styles.categoryTabText,
//                 selectedCategory === item.name && styles.activeCategoryTabText
//               ]}>
//                 {item.name}
//               </Text>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={styles.tabContainer}
//           showsHorizontalScrollIndicator={false}
//         />
//       </View>

//       {/* Services List */}
//       <ScrollView>
//         {/* Selected Services Summary */}
//         {selectedServices.length > 0 && (
//           <View style={styles.selectedServicesSummary}>
//             <Text style={styles.summaryTitle}>Your Selected Services</Text>
//             {selectedServices.map(service => (
//               <View key={service.id} style={styles.selectedServiceItem}>
//                 <FontAwesome
//                   name="check-circle"
//                   size={16}
//                   color="#4CAF50"
//                   style={styles.serviceCheckIcon}
//                 />
//                 <View style={styles.serviceDetails}>
//                   <Text style={styles.selectedServiceName}>{service.name}</Text>
//                   <Text style={styles.selectedServiceDetails}>
//                     {service.duration} • {service.price}
//                   </Text>
//                 </View>
//                 <TouchableOpacity
//                   onPress={() => handleServiceSelect(service)}
//                   style={styles.removeServiceBtn}
//                 >
//                   <FontAwesome name="times" size={16} color="#FF6B6B" />
//                 </TouchableOpacity>
//               </View>
//             ))}
//             <View style={styles.totalsContainer}>
//               <Text style={styles.totalText}>Total: ~{totalDuration} mins • ₹{totalPrice}</Text>
//             </View>
//           </View>
//         )}

//         {/* Services for Selected Category */}
//         {selectedCategory && servicesByCategory[selectedCategory] && (
//           <View style={styles.servicesContainer}>
//             {/* <Text style={styles.sectionTitle}>{selectedCategory}</Text> */}
//             {servicesByCategory[selectedCategory].map(service => (
//               <TouchableOpacity
//                 key={service.id}
//                 style={[
//                   styles.serviceCard,
//                   isServiceSelected(service) && styles.selectedServiceCard
//                 ]}
//                 onPress={() => handleServiceSelect(service)}
//               >
//                 <View style={styles.serviceInfo}>
//                   <Text style={styles.serviceName}>{service.name}</Text>
//                   <View style={styles.serviceMeta}>
//                     <Text style={styles.serviceDuration}>{service.duration}</Text>
//                     <Text style={styles.servicePrice}>{service.price}</Text>
//                   </View>
//                 </View>
//                 <FontAwesome
//                   name={isServiceSelected(service) ? 'check-circle' : 'plus-circle'}
//                   size={20}
//                   color={isServiceSelected(service) ? "#4CAF50" : "#FF6B6B"}
//                 />
//               </TouchableOpacity>
//             ))}
//           </View>
//         )}

//         {/* Booking Section */}
//         {selectedServices.length > 0 && (
//           <View style={styles.bookingSection}>
//             {/* Date Selection */}
//             <Text style={styles.sectionTitle}>Select Date</Text>
//             <TouchableOpacity
//               style={styles.dateSelector}
//               onPress={() => setShowCalendar(!showCalendar)}
//             >
//               <FontAwesome name="calendar" size={20} color="#FF6B6B" />
//               <Text style={styles.dateText}>
//                 {new Date(selectedDate).toLocaleDateString('en-US', {
//                   weekday: 'long',
//                   month: 'long',
//                   day: 'numeric'
//                 })}
//               </Text>
//             </TouchableOpacity>

//             {showCalendar && (
//               <View style={styles.calendarContainer}>
//                 <Calendar
//                   current={selectedDate}
//                   minDate={new Date().toISOString().split('T')[0]}
//                   onDayPress={handleDateSelect}
//                   markedDates={markedDates}
//                   theme={{
//                     selectedDayBackgroundColor: '#FF6B6B',
//                     todayTextColor: '#FF6B6B',
//                     arrowColor: '#FF6B6B',
//                   }}
//                 />
//               </View>
//             )}

//             {/* Stylist Selection */}
//             <Text style={styles.sectionTitle}>Preferred Stylist</Text>
//             <FlatList
//               horizontal
//               data={stylists}
//               keyExtractor={(item) => item.id.toString()}
//               renderItem={({ item: stylist }) => (
//                 <TouchableOpacity
//                   style={[
//                     styles.stylistCard,
//                     selectedStylist?.id === stylist.id && styles.selectedStylistCard
//                   ]}
//                   onPress={() => handleStylistSelect(stylist)}
//                 >
//                   <Image
//                     source={{ uri: 'https://randomuser.me/api/portraits/women/' + stylist.id + '.jpg' }}
//                     style={styles.stylistImage}
//                   />
//                   <Text style={styles.stylistName}>{stylist.name}</Text>
//                   <Text style={styles.stylistSpecialty}>{stylist.specialty}</Text>
//                   <Text style={styles.stylistRating}>★ {stylist.rating}</Text>
//                 </TouchableOpacity>
//               )}
//               contentContainerStyle={styles.stylistContainer}
//               showsHorizontalScrollIndicator={false}
//             />

//             {/* Time Slots */}
//             <Text style={styles.sectionTitle}>Available Time Slots</Text>
//             <View style={styles.timeSlotsGrid}>
//               {timeSlots.map((time, index) => (
//                 <TouchableOpacity
//                   key={index}
//                   style={[
//                     styles.timeSlot,
//                     selectedTime === time && styles.selectedTimeSlot
//                   ]}
//                   onPress={() => handleTimeSelect(time)}
//                 >
//                   <Text style={[
//                     styles.timeSlotText,
//                     selectedTime === time && styles.selectedTimeSlotText
//                   ]}>
//                     {formatTime(time)}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </View>

//             {/* Book Button */}
//             {selectedTime && (
//               <TouchableOpacity
//                 style={styles.bookButton}
//                 onPress={handleBookAppointment}
//               >
//                 <Text style={styles.bookButtonText}>
//                   {selectedStylist
//                     ? `Book with ${selectedStylist.name} at ${formatTime(selectedTime)}`
//                     : `Book at ${formatTime(selectedTime)}`
//                   }
//                 </Text>
//                 <Text style={styles.bookButtonSubtext}>
//                   {selectedServices.length} service{selectedServices.length > 1 ? 's' : ''} selected
//                 </Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         )}
//       </ScrollView>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 15,
//     backgroundColor: '#fff',
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   headerTextContainer: {
//     flex: 1,
//   },
//   salonName: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#333',
//   },
//   salonLocation: {
//     fontSize: 16,
//     color: '#666',
//     marginTop: 4,
//   },
//   callButton: {
//     padding: 10,
//     marginLeft: 10,
//   },
//   tabsWrapper: {
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   tabContainer: {
//     paddingHorizontal: 15,
//   },
//   tab: {
//     paddingVertical: 15,
//     paddingHorizontal: 20,
//   },
//   activeTab: {
//     borderBottomWidth: 2,
//     borderBottomColor: '#FF6B6B',
//   },
//   tabText: {
//     fontSize: 16,
//     color: '#666',
//   },
//   activeTabText: {
//     color: '#FF6B6B',
//     fontWeight: 'bold',
//   },
//   categoryTab: {
//     paddingVertical: 15,
//     paddingHorizontal: 15,
//     marginRight: 10,
//   },
//   activeCategoryTab: {
//     borderBottomWidth: 2,
//     borderBottomColor: '#FF6B6B',
//   },
//   categoryTabText: {
//     fontSize: 16,
//     color: '#666',
//   },
//   activeCategoryTabText: {
//     color: '#FF6B6B',
//     fontWeight: 'bold',
//   },
//   servicesContainer: {
//     paddingHorizontal: 15,
//     paddingBottom: 20,
//   },
//   serviceCard: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingVertical: 15,
//     paddingHorizontal: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: '#f5f5f5',
//   },
//   selectedServiceCard: {
//     backgroundColor: '#fff5f5',
//   },
//   serviceInfo: {
//     flex: 1,
//   },
//   serviceName: {
//     fontSize: 16,
//     color: '#333',
//     marginBottom: 5,
//   },
//   serviceMeta: {
//     flexDirection: 'row',
//   },
//   serviceDuration: {
//     fontSize: 14,
//     color: '#666',
//     marginRight: 15,
//   },
//   servicePrice: {
//     fontSize: 14,
//     color: '#333',
//     fontWeight: 'bold',
//   },
//   bookingSection: {
//     padding: 16,
//     marginTop: 8,
//     backgroundColor: '#fff',
//     borderTopWidth: 1,
//     borderTopColor: '#eee',
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 15,
//     paddingHorizontal: 15,
//   },
//   dateSelector: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 10,
//     paddingHorizontal: 15,
//     backgroundColor: '#fff',
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#eee',
//     marginBottom: 15,
//     marginHorizontal: 15,
//   },
//   dateText: {
//     marginLeft: 10,
//     fontSize: 16,
//     color: '#333',
//   },
//   calendarContainer: {
//     marginBottom: 15,
//     borderRadius: 10,
//     overflow: 'hidden',
//     marginHorizontal: 15,
//   },
//   stylistContainer: {
//     paddingBottom: 10,
//     paddingHorizontal: 15,
//   },
//   stylistCard: {
//     width: 150,
//     padding: 15,
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     marginRight: 10,
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#eee',
//   },
//   selectedStylistCard: {
//     borderColor: '#FF6B6B',
//     backgroundColor: '#fff5f5',
//   },
//   stylistImage: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     marginBottom: 10,
//   },
//   stylistName: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 5,
//     textAlign: 'center',
//   },
//   stylistSpecialty: {
//     fontSize: 14,
//     color: '#666',
//     marginBottom: 5,
//     textAlign: 'center',
//   },
//   stylistRating: {
//     fontSize: 14,
//     color: '#FF6B6B',
//     fontWeight: 'bold',
//   },
//   timeSlotsGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-between',
//     paddingHorizontal: 15,
//   },
//   timeSlot: {
//     width: '30%',
//     paddingVertical: 10,
//     marginBottom: 10,
//     backgroundColor: '#fff',
//     borderRadius: 8,
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderWidth: 1,
//     borderColor: '#eee',
//   },
//   selectedTimeSlot: {
//     backgroundColor: '#FF6B6B',
//     borderColor: '#FF6B6B',
//   },
//   timeSlotText: {
//     fontSize: 14,
//     color: '#333',
//   },
//   selectedTimeSlotText: {
//     color: '#fff',
//   },
//   bookButton: {
//     backgroundColor: '#FF6B6B',
//     padding: 16,
//     borderRadius: 8,
//     alignItems: 'center',
//     marginTop: 20,
//     marginHorizontal: 15,
//   },
//   bookButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   selectedServicesSummary: {
//     backgroundColor: '#f8f9fa',
//     padding: 16,
//     margin: 16,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#e9ecef',
//   },
//   summaryTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginBottom: 10,
//     color: '#333',
//   },
//   selectedServiceItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   serviceDetails: {
//     flex: 1,
//     marginLeft: 10,
//   },
//   selectedServiceName: {
//     fontSize: 14,
//     color: '#555',
//   },
//   selectedServiceDetails: {
//     fontSize: 14,
//     color: '#777',
//   },
//   totalsContainer: {
//     marginTop: 10,
//     paddingTop: 10,
//     borderTopWidth: 1,
//     borderTopColor: '#ddd',
//   },
//   totalText: {
//     fontSize: 14,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 3,
//   },
//   serviceCheckIcon: {
//     marginRight: 8,
//   },
//   removeServiceBtn: {
//     padding: 4,
//   },
//   bookButtonSubtext: {
//     color: 'rgba(255,255,255,0.8)',
//     fontSize: 14,
//     marginTop: 4,
//   },
//   headerIconsContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   iconButton: {
//     padding: 8,
//     marginLeft: 10,
//   },
//   center: {
//     justifyContent: 'center',
//     alignItems: 'center',
//     flex: 1,
//   },
// });

// export default SalonServices;





// import React, { useState, useEffect } from 'react';
// import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet, ScrollView, Alert, Linking, ActivityIndicator } from 'react-native';
// import FontAwesome from 'react-native-vector-icons/FontAwesome';
// import { Calendar } from 'react-native-calendars';
// import axios from 'axios';
// import { useAuth } from '../../Context/AuthContext';

// const SalonServices = ({ route, navigation }) => {
//   const { salonId, salonName, city, SalonPhoneNumber } = route.params;
//   const { customer } = useAuth();
//   const customerId = customer?.data?.customer_id;
//   const [activeTab, setActiveTab] = useState('Male');
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
//   const [markedDates, setMarkedDates] = useState({});
//   const [showCalendar, setShowCalendar] = useState(false);
//   const [selectedStylist, setSelectedStylist] = useState(null);
//   const [selectedTime, setSelectedTime] = useState(null);
//   const [servicesData, setServicesData] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [stylists, setStylists] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [timeSlots, setTimeSlots] = useState([]);
//   const [availableSlots, setAvailableSlots] = useState([]);
//   const [loadingSlots, setLoadingSlots] = useState(false);
//   const phoneNumber = SalonPhoneNumber;

//   console.log("Salon phoneNumber:", phoneNumber);

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         setLoading(true);

//         // Fetch services for the salon and gender
//         const servicesResponse = await axios.get(
//           `https://yaslaservice.com:81/salon/${salonId}/services/${activeTab.toLowerCase()}/`
//         );

//         // Process services data
//         const services = servicesResponse.data || [];
//         setServicesData(services);

//         // Extract unique categories
//         const uniqueCategories = [...new Set(services.map(service => service.category_name))];
//         setCategories(uniqueCategories.map((category, index) => ({
//           id: index + 1,
//           name: category || 'Other Services'
//         })));

//         // Select the first category by default
//         if (uniqueCategories.length > 0) {
//           setSelectedCategory(uniqueCategories[0] || 'Other Services');
//         }

//         // Fetch stylists for this salon
//         const usersResponse = await axios.get('https://yaslaservice.com:81/users/');
//         const allUsers = usersResponse.data.data || [];

//         const salonStylists = allUsers.filter(user =>
//           user.user_role === 'Stylist' && user.salon == salonId
//         ).map(stylist => ({
//           id: stylist.id,
//           name: stylist.full_name,
//           specialty: stylist.user_role,
//           rating: '4.5'
//         }));

//         setStylists(salonStylists);
//         setLoading(false);
//       } catch (err) {
//         console.error('Error fetching data:', err);
//         setError(err);
//         setLoading(false);
//         Alert.alert("Error", "Failed to load data from server.");
//       }
//     };

//     fetchData();
//   }, [salonId, activeTab]);

//   useEffect(() => {
//     const fetchAvailableSlots = async () => {
//       if (!selectedStylist || !selectedDate) return;
      
//       setLoadingSlots(true);
//       setSelectedTime(null);
      
//       try {
//         // Generate all possible time slots
//         const allSlots = generateTimeSlots();
//         setTimeSlots(allSlots);

//         // Fetch booked appointments for this stylist on selected date
//         const response = await axios.get(
//           `https://yaslaservice.com:81/appointments/stylist/${selectedStylist.id}/?start_date=${selectedDate}`
//         );
        
//         // Process booked appointments to get unavailable time slots
//         const bookedSlots = response.data || [];
//         const unavailableSlots = processBookedSlots(bookedSlots);
        
//         // Filter out unavailable slots from all slots
//         const available = allSlots.filter(slot => !unavailableSlots.includes(slot));
//         setAvailableSlots(available);
//       } catch (error) {
//         console.error('Error fetching time slots:', error);
//         Alert.alert("Error", "Failed to load available time slots");
//         setAvailableSlots([]);
//       } finally {
//         setLoadingSlots(false);
//       }
//     };

//     fetchAvailableSlots();
//   }, [selectedStylist, selectedDate]);

//  const generateTimeSlots = () => {
//   const slots = [];
//   for (let hour = 7; hour < 19; hour++) {
//     const displayHour = hour % 12 === 0 ? 12 : hour % 12; // convert 13 → 1, 0 → 12
//     const ampm = hour < 12 ? 'AM' : 'PM';

//     slots.push(`${displayHour.toString().padStart(2, '0')}:00 ${ampm}`);
//     slots.push(`${displayHour.toString().padStart(2, '0')}:30 ${ampm}`);
//   }
//   return slots;
// };

// console.log(generateTimeSlots());


//   const processBookedSlots = (appointments) => {
//     const bookedSlots = [];
    
//     appointments.forEach(appointment => {
//       const startTime = new Date(appointment.start_datetime);
//       const endTime = new Date(appointment.end_datetime);
      
//       // Convert to 12-hour format with AM/PM
//       let currentTime = new Date(startTime);
      
//       while (currentTime < endTime) {
//         const hours = currentTime.getHours();
//         const minutes = currentTime.getMinutes();
//         const ampm = hours >= 12 ? 'PM' : 'AM';
//         const displayHours = hours % 12 || 12;
//         const timeStr = `${displayHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;
        
//         bookedSlots.push(timeStr);
//         currentTime = new Date(currentTime.getTime() + 30 * 60000); // Add 30 minutes
//       }
//     });
    
//     return bookedSlots;
//   };

//   const groupServicesByCategory = () => {
//     return servicesData.reduce((acc, service) => {
//       const category = service.category_name || 'Other Services';
//       if (!acc[category]) {
//         acc[category] = [];
//       }

//       const [hours, minutes] = service.completion_time.split(':').map(Number);
//       const totalMinutes = hours * 60 + minutes;
//       acc[category].push({
//         id: service.id,
//         service: service.service,
//         name: service.service_name,
//         duration: `${totalMinutes} mins`,
//         price: `₹${service.cost}`,
//         category: category
//       });
//       return acc;
//     }, {});
//   };

//   const servicesByCategory = groupServicesByCategory();

//   useEffect(() => {
//     const today = new Date().toISOString().split('T')[0];
//     setMarkedDates({
//       [today]: { selected: true, selectedColor: '#FF6B6B' }
//     });
//   }, []);

//   useEffect(() => {
//     setSelectedServices([]);
//     setSelectedStylist(null);
//     setSelectedTime(null);
//     setSelectedCategory(null);
//   }, [activeTab]);

//   const makeCall = () => {
//     const url = `tel:${phoneNumber}`;
//     Linking.canOpenURL(url)
//       .then((supported) => {
//         if (!supported) {
//           Alert.alert('Error', 'Calling not supported on this device');
//         } else {
//           return Linking.openURL(url);
//         }
//       })
//       .catch((err) => console.error('Error:', err));
//   };

//   const handleDateSelect = (day) => {
//     setSelectedDate(day.dateString);
//     setMarkedDates({
//       [day.dateString]: { selected: true, selectedColor: '#FF6B6B' }
//     });
//     setShowCalendar(false);
//   };

//   const handleServiceSelect = (service) => {
//     setSelectedServices(prev => {
//       const isSelected = prev.some(s => s.id === service.id);
//       let updatedServices;

//       if (isSelected) {
//         updatedServices = prev.filter(s => s.id !== service.id);
//       } else {
//         updatedServices = [...prev, service];
//       }

//       return updatedServices;
//     });
//   };

//   const isServiceSelected = (service) => {
//     return selectedServices.some(s => s.id === service.id);
//   };

//   const handleTimeSelect = (time) => {
//     setSelectedTime(time);
//   };

//   const handleStylistSelect = (stylist) => {
//     setSelectedStylist(stylist);
//   };

//   const calculateTotals = () => {
//     return selectedServices.reduce((totals, service) => {
//       const durationMatch = service.duration.match(/(\d+)/);
//       const priceMatch = service.price.match(/(\d+)/);

//       const duration = durationMatch ? parseInt(durationMatch[0]) : 0;
//       const price = priceMatch ? parseInt(priceMatch[0]) : 0;

//       return {
//         totalDuration: totals.totalDuration + duration,
//         totalPrice: totals.totalPrice + price
//       };
//     }, { totalDuration: 0, totalPrice: 0 });
//   };

//   const { totalDuration, totalPrice } = calculateTotals();

//   const convertToISOString = (time12h) => {
//     const [time, modifier] = time12h.split(' ');
//     let [hours, minutes] = time.split(':').map(Number);

//     if (modifier === 'PM' && hours !== 12) hours += 12;
//     if (modifier === 'AM' && hours === 12) hours = 0;

//     const date = new Date(selectedDate);
//     date.setHours(hours);
//     date.setMinutes(minutes);
//     date.setSeconds(0);
//     date.setMilliseconds(0);

//     return date.toISOString();
//   };

//   const handleBookAppointment = async () => {
//     if (selectedServices.length === 0) {
//       Alert.alert("Error", "Please select at least one service");
//       return;
//     }
//     if (!selectedTime) {
//       Alert.alert("Error", "Please select a time slot");
//       return;
//     }
//     if (!selectedStylist) {
//       Alert.alert("Error", "Please select a stylist");
//       return;
//     }

//     setLoading(true);

//     try {
//       const startDateTimeISO = convertToISOString(selectedTime);

//       const validServices = servicesData.map(s => s.service);
//       const appointmentServices = selectedServices
//         .filter(s => validServices.includes(s.service))
//         .map(s => ({ service: s.service }));

//       const payload = {
//         salon: salonId,
//         stylist: selectedStylist.id,
//         customer: customerId,
//         start_datetime: startDateTimeISO,
//         status: "Pending",
//         payment_status: "Unpaid",
//         payment_mode: "Card",
//         customer_message: "Please don't delay the appointment.",
//         staff_notes: "Customer prefers quiet service.",
//         appointment_services: appointmentServices
//       };

//       const response = await axios.post(
//         "https://yaslaservice.com:81/appointments/",
//         payload
//       );

//       setLoading(false);
//        // Reset all selections
//     setSelectedServices([]);
//     setSelectedStylist(null);
//     setSelectedTime(null);
//     setSelectedDate(new Date().toISOString().split('T')[0]); // Reset to today
    
//     Alert.alert(
//       "Booking Successful",
//       `Your appointment has been booked!`,
//       [{ 
//         text: "OK", 
//         onPress: () => navigation.navigate("BookingsStack") 
//       }]
//     );
//     } catch (error) {
//       setLoading(false);
//       console.error("Appointment post error:", error);

//       if (error.response) {
//         Alert.alert(
//           "Error",
//           `Failed to book appointment.\nServer responded with: ${JSON.stringify(error.response.data)}`
//         );
//       } else if (error.request) {
//         Alert.alert("Error", "No response from server. Check your network.");
//       } else {
//         Alert.alert("Error", "An unexpected error occurred.");
//       }
//     }
//   };

//   const formatTime = (time) => {
//     return time.replace(/\s([AP]M)$/, '$1');
//   };

//   if (loading) {
//     return (
//       <View style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0000ff" />
//         <Text>Loading data...</Text>
//       </View>
//     );
//   }

//   if (error) {
//     return (
//       <View style={[styles.container, styles.center]}>
//         <Text>Error loading data. Please try again later.</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       {/* Salon Header */}
//       <View style={styles.header}>
//         <View style={styles.headerTextContainer}>
//           <Text style={styles.salonName}>{salonName}</Text>
//           <Text style={styles.salonLocation}>{city}</Text>
//         </View>
//         <View style={styles.headerIconsContainer}>
//           <TouchableOpacity
//             onPress={() => {
//               const lat = 28.6139;
//               const lng = 77.2090;
//               const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
//               Linking.openURL(url).catch(err => Alert.alert("Error", "Could not open maps"));
//             }}
//             style={styles.iconButton}
//           >
//             <FontAwesome name="map-marker" size={24} color="#ff0000ff" />
//           </TouchableOpacity>

//           <TouchableOpacity
//             onPress={() => {
//               const url = `https://wa.me/${phoneNumber}`;
//               Linking.openURL(url).catch(err => Alert.alert("Error", "WhatsApp is not installed"));
//             }}
//             style={styles.iconButton}
//           >
//             <FontAwesome name="whatsapp" size={24} color="#25D366" />
//           </TouchableOpacity>

//           <TouchableOpacity onPress={makeCall} style={styles.iconButton}>
//             <FontAwesome name="phone" size={24} color="#000000ff" />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Gender Tabs */}
//       <View style={styles.tabsWrapper}>
//         <FlatList
//           horizontal
//           data={['Male', 'Female']}
//           keyExtractor={(item) => item}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={[
//                 styles.tab,
//                 activeTab === item && styles.activeTab
//               ]}
//               onPress={() => setActiveTab(item)}
//             >
//               <Text style={[
//                 styles.tabText,
//                 activeTab === item && styles.activeTabText
//               ]}>
//                 {item}
//               </Text>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={styles.tabContainer}
//           showsHorizontalScrollIndicator={false}
//         />
//       </View>

//       {/* Service Category Tabs */}
//       <View style={styles.tabsWrapper}>
//         <FlatList
//           horizontal
//           data={categories}
//           keyExtractor={(item) => item.id.toString()}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={[
//                 styles.categoryTab,
//                 selectedCategory === item.name && styles.activeCategoryTab
//               ]}
//               onPress={() => setSelectedCategory(item.name)}
//             >
//               <Text style={[
//                 styles.categoryTabText,
//                 selectedCategory === item.name && styles.activeCategoryTabText
//               ]}>
//                 {item.name}
//               </Text>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={styles.tabContainer}
//           showsHorizontalScrollIndicator={false}
//         />
//       </View>

//       {/* Services List */}
//       <ScrollView>
//         {/* Selected Services Summary */}
//         {selectedServices.length > 0 && (
//           <View style={styles.selectedServicesSummary}>
//             <Text style={styles.summaryTitle}>Your Selected Services</Text>
//             {selectedServices.map(service => (
//               <View key={service.id} style={styles.selectedServiceItem}>
//                 <FontAwesome
//                   name="check-circle"
//                   size={16}
//                   color="#4CAF50"
//                   style={styles.serviceCheckIcon}
//                 />
//                 <View style={styles.serviceDetails}>
//                   <Text style={styles.selectedServiceName}>{service.name}</Text>
//                   <Text style={styles.selectedServiceDetails}>
//                     {service.duration} • {service.price}
//                   </Text>
//                 </View>
//                 <TouchableOpacity
//                   onPress={() => handleServiceSelect(service)}
//                   style={styles.removeServiceBtn}
//                 >
//                   <FontAwesome name="times" size={16} color="#FF6B6B" />
//                 </TouchableOpacity>
//               </View>
//             ))}
//             <View style={styles.totalsContainer}>
//               <Text style={styles.totalText}>Total: ~{totalDuration} mins • ₹{totalPrice}</Text>
//             </View>
//           </View>
//         )}

//         {/* Services for Selected Category */}
//         {selectedCategory && servicesByCategory[selectedCategory] && (
//           <View style={styles.servicesContainer}>
//             {servicesByCategory[selectedCategory].map(service => (
//               <TouchableOpacity
//                 key={service.id}
//                 style={[
//                   styles.serviceCard,
//                   isServiceSelected(service) && styles.selectedServiceCard
//                 ]}
//                 onPress={() => handleServiceSelect(service)}
//               >
//                 <View style={styles.serviceInfo}>
//                   <Text style={styles.serviceName}>{service.name}</Text>
//                   <View style={styles.serviceMeta}>
//                     <Text style={styles.serviceDuration}>{service.duration}</Text>
//                     <Text style={styles.servicePrice}>{service.price}</Text>
//                   </View>
//                 </View>
//                 <FontAwesome
//                   name={isServiceSelected(service) ? 'check-circle' : 'plus-circle'}
//                   size={20}
//                   color={isServiceSelected(service) ? "#4CAF50" : "#FF6B6B"}
//                 />
//               </TouchableOpacity>
//             ))}
//           </View>
//         )}

//         {/* Booking Section */}
//         {selectedServices.length > 0 && (
//           <View style={styles.bookingSection}>
//             {/* Date Selection */}
//             <Text style={styles.sectionTitle}>Select Date</Text>
//             <TouchableOpacity
//               style={styles.dateSelector}
//               onPress={() => setShowCalendar(!showCalendar)}
//             >
//               <FontAwesome name="calendar" size={20} color="#FF6B6B" />
//               <Text style={styles.dateText}>
//                 {new Date(selectedDate).toLocaleDateString('en-US', {
//                   weekday: 'long',
//                   month: 'long',
//                   day: 'numeric'
//                 })}
//               </Text>
//             </TouchableOpacity>

//             {showCalendar && (
//               <View style={styles.calendarContainer}>
//                 <Calendar
//                   current={selectedDate}
//                   minDate={new Date().toISOString().split('T')[0]}
//                   onDayPress={handleDateSelect}
//                   markedDates={markedDates}
//                   theme={{
//                     selectedDayBackgroundColor: '#FF6B6B',
//                     todayTextColor: '#FF6B6B',
//                     arrowColor: '#FF6B6B',
//                   }}
//                 />
//               </View>
//             )}

//             {/* Stylist Selection */}
//             <Text style={styles.sectionTitle}>Preferred Stylist</Text>
//             <FlatList
//               horizontal
//               data={stylists}
//               keyExtractor={(item) => item.id.toString()}
//               renderItem={({ item: stylist }) => (
//                 <TouchableOpacity
//                   style={[
//                     styles.stylistCard,
//                     selectedStylist?.id === stylist.id && styles.selectedStylistCard
//                   ]}
//                   onPress={() => handleStylistSelect(stylist)}
//                 >
//                   <Image
//                     source={{ uri: 'https://randomuser.me/api/portraits/women/' + stylist.id + '.jpg' }}
//                     style={styles.stylistImage}
//                   />
//                   <Text style={styles.stylistName}>{stylist.name}</Text>
//                   <Text style={styles.stylistSpecialty}>{stylist.specialty}</Text>
//                   <Text style={styles.stylistRating}>★ {stylist.rating}</Text>
//                 </TouchableOpacity>
//               )}
//               contentContainerStyle={styles.stylistContainer}
//               showsHorizontalScrollIndicator={false}
//             />

//             {/* Time Slots */}
//             <Text style={styles.sectionTitle}>Available Time Slots</Text>
//             {loadingSlots ? (
//               <ActivityIndicator size="small" color="#FF6B6B" />
//             ) : (
//               <View style={styles.timeSlotsGrid}>
//                 {timeSlots.map((time, index) => (
//                 <TouchableOpacity
//   key={index}
//   style={[
//     styles.timeSlot,
//     selectedTime === time && styles.selectedTimeSlot,
//     !availableSlots.includes(time) && styles.unavailableTimeSlot
//   ]}
//   onPress={() => availableSlots.includes(time) && handleTimeSelect(time)}
//   disabled={!availableSlots.includes(time)}
// >
//   {availableSlots.includes(time) ? (
//     <Text style={[
//       styles.timeSlotText,
//       selectedTime === time && styles.selectedTimeSlotText
//     ]}>
//       {formatTime(time)}
//     </Text>
//   ) : (
//     <Text style={styles.bookedText}>Booked</Text>
//   )}
// </TouchableOpacity>
//                 ))}
//               </View>
//             )}

//             {/* Book Button */}
//             {selectedTime && (
//               <TouchableOpacity
//                 style={styles.bookButton}
//                 onPress={handleBookAppointment}
//               >
//                 <Text style={styles.bookButtonText}>
//                   {selectedStylist
//                     ? `Book with ${selectedStylist.name} at ${formatTime(selectedTime)}`
//                     : `Book at ${formatTime(selectedTime)}`
//                   }
//                 </Text>
//                 <Text style={styles.bookButtonSubtext}>
//                   {selectedServices.length} service{selectedServices.length > 1 ? 's' : ''} selected
//                 </Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         )}
//       </ScrollView>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   bookedText: {
//   color: 'red',
//   fontSize: 12,
//   fontWeight: 'bold',
// },
//   center: {
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 15,
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   headerTextContainer: {
//     flex: 1,
//   },
//   salonName: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#333',
//   },
//   salonLocation: {
//     fontSize: 14,
//     color: '#666',
//     marginTop: 5,
//   },
//   headerIconsContainer: {
//     flexDirection: 'row',
//   },
//   iconButton: {
//     marginLeft: 15,
//   },
//   tabsWrapper: {
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   tabContainer: {
//     paddingHorizontal: 15,
//   },
//   tab: {
//     paddingVertical: 12,
//     paddingHorizontal: 20,
//     marginRight: 10,
//   },
//   activeTab: {
//     borderBottomWidth: 2,
//     borderBottomColor: '#FF6B6B',
//   },
//   tabText: {
//     fontSize: 16,
//     color: '#666',
//   },
//   activeTabText: {
//     color: '#FF6B6B',
//     fontWeight: 'bold',
//   },
//   categoryTab: {
//     paddingVertical: 10,
//     paddingHorizontal: 15,
//     marginRight: 10,
//     borderRadius: 20,
//     backgroundColor: '#f5f5f5',
//   },
//   activeCategoryTab: {
//     backgroundColor: '#FF6B6B',
//   },
//   categoryTabText: {
//     fontSize: 14,
//     color: '#666',
//   },
//   activeCategoryTabText: {
//     color: '#fff',
//   },
//   selectedServicesSummary: {
//     padding: 15,
//     backgroundColor: '#f9f9f9',
//     margin: 15,
//     borderRadius: 10,
//   },
//   summaryTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginBottom: 10,
//     color: '#333',
//   },
//   selectedServiceItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   serviceCheckIcon: {
//     marginRight: 10,
//   },
//   serviceDetails: {
//     flex: 1,
//   },
//   selectedServiceName: {
//     fontSize: 14,
//     color: '#333',
//   },
//   selectedServiceDetails: {
//     fontSize: 12,
//     color: '#666',
//   },
//   removeServiceBtn: {
//     padding: 5,
//   },
//   totalsContainer: {
//     marginTop: 10,
//     paddingTop: 10,
//     borderTopWidth: 1,
//     borderTopColor: '#eee',
//   },
//   totalText: {
//     fontSize: 14,
//     fontWeight: 'bold',
//     color: '#333',
//   },
//   servicesContainer: {
//     paddingHorizontal: 15,
//     marginTop: 10,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginVertical: 15,
//     marginHorizontal: 15,
//     color: '#333',
//   },
//   serviceCard: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 15,
//     marginBottom: 10,
//     backgroundColor: '#f9f9f9',
//     borderRadius: 10,
//   },
//   selectedServiceCard: {
//     backgroundColor: '#f0f7ff',
//     borderWidth: 1,
//     borderColor: '#d0e3ff',
//   },
//   serviceInfo: {
//     flex: 1,
//   },
//   serviceName: {
//     fontSize: 14,
//     color: '#333',
//     marginBottom: 5,
//   },
//   serviceMeta: {
//     flexDirection: 'row',
//   },
//   serviceDuration: {
//     fontSize: 12,
//     color: '#666',
//     marginRight: 15,
//   },
//   servicePrice: {
//     fontSize: 12,
//     color: '#666',
//   },
//   bookingSection: {
//     paddingHorizontal: 15,
//     marginTop: 20,
//   },
//   dateSelector: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 15,
//     backgroundColor: '#f9f9f9',
//     borderRadius: 10,
//     marginBottom: 15,
//   },
//   dateText: {
//     marginLeft: 10,
//     fontSize: 14,
//     color: '#333',
//   },
//   calendarContainer: {
//     marginBottom: 15,
//     borderRadius: 10,
//     overflow: 'hidden',
//   },
//   stylistContainer: {
//     paddingVertical: 10,
//   },
//   stylistCard: {
//     width: 120,
//     padding: 10,
//     marginRight: 15,
//     alignItems: 'center',
//     backgroundColor: '#f9f9f9',
//     borderRadius: 10,
//   },
//   selectedStylistCard: {
//     backgroundColor: '#f0f7ff',
//     borderWidth: 1,
//     borderColor: '#d0e3ff',
//   },
//   stylistImage: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     marginBottom: 10,
//   },
//   stylistName: {
//     fontSize: 12,
//     fontWeight: 'bold',
//     color: '#333',
//     textAlign: 'center',
//   },
//   stylistSpecialty: {
//     fontSize: 10,
//     color: '#666',
//     textAlign: 'center',
//   },
//   stylistRating: {
//     fontSize: 10,
//     color: '#FF6B6B',
//     textAlign: 'center',
//     marginTop: 5,
//   },
//   timeSlotsGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-between',
//     marginBottom: 20,
//   },
//   timeSlot: {
//     width: '30%',
//     padding: 10,
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 5,
//     alignItems: 'center',
//     justifyContent: 'center',
//     height: 40, // Added fixed height for consistency
//   },
//   timeSlotText: {
//     fontSize: 12,
//     color: '#333',
//   },
//   selectedTimeSlot: {
//     backgroundColor: '#FF6B6B',
//     borderColor: '#FF6B6B',
//   },
//   selectedTimeSlotText: {
//     color: '#fff',
//   },
//   unavailableTimeSlot: {
//     backgroundColor: '#f0f0f0',
//     borderColor: '#ddd',
//   },
//   bookedText: {
//     color: 'red',
//     fontSize: 12,
//     fontWeight: 'bold',
//   },
//   timeSlotText: {
//     fontSize: 12,
//     color: '#333',
//   },
//   selectedTimeSlotText: {
//     color: '#fff',
//   },
//   unavailableTimeSlotText: {
//     color: '#aaa',
//   },
//   bookButton: {
//     backgroundColor: '#FF6B6B',
//     padding: 15,
//     borderRadius: 10,
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   bookButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   bookButtonSubtext: {
//     color: '#fff',
//     fontSize: 12,
//     marginTop: 5,
//   },
// });

// export default SalonServices;



// import React, { useState, useEffect } from 'react';
// import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet, ScrollView, Alert, Linking, ActivityIndicator } from 'react-native';
// import FontAwesome from 'react-native-vector-icons/FontAwesome';
// import { Calendar } from 'react-native-calendars';
// import axios from 'axios';
// import { useAuth } from '../../Context/AuthContext';

// const SalonServices = ({ route, navigation }) => {
//   const { salonId, salonName, city, SalonPhoneNumber } = route.params;
//   const { customer } = useAuth();
//   const customerId = customer?.data?.customer_id;
//   const [activeTab, setActiveTab] = useState('Male');
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
//   const [markedDates, setMarkedDates] = useState({});
//   const [showCalendar, setShowCalendar] = useState(false);
//   const [selectedStylist, setSelectedStylist] = useState(null);
//   const [selectedTime, setSelectedTime] = useState(null);
//   const [servicesData, setServicesData] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [stylists, setStylists] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [timeSlots, setTimeSlots] = useState([]);
//   const [availableSlots, setAvailableSlots] = useState([]);
//   const [loadingSlots, setLoadingSlots] = useState(false);
//   const phoneNumber = SalonPhoneNumber;

//   console.log("Salon phoneNumber:", phoneNumber);

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         setLoading(true);

//         // Fetch services for the salon and gender
//         const servicesResponse = await axios.get(
//           `https://yaslaservice.com:81/salon/${salonId}/services/${activeTab.toLowerCase()}/`
//         );

//         // Process services data
//         const services = servicesResponse.data || [];
//         setServicesData(services);

//         // Extract unique categories
//         const uniqueCategories = [...new Set(services.map(service => service.category_name))];
//         setCategories(uniqueCategories.map((category, index) => ({
//           id: index + 1,
//           name: category || 'Other Services'
//         })));

//         // Select the first category by default
//         if (uniqueCategories.length > 0) {
//           setSelectedCategory(uniqueCategories[0] || 'Other Services');
//         }

//         // Fetch stylists for this salon
//         const usersResponse = await axios.get('https://yaslaservice.com:81/users/');
//         const allUsers = usersResponse.data.data || [];

//         const salonStylists = allUsers.filter(user =>
//           user.user_role === 'Stylist' && user.salon == salonId
//         ).map(stylist => ({
//           id: stylist.id,
//           name: stylist.full_name,
//           specialty: stylist.user_role,
//           rating: '4.5'
//         }));

//         setStylists(salonStylists);
//         setLoading(false);
//       } catch (err) {
//         console.error('Error fetching data:', err);
//         setError(err);
//         setLoading(false);
//         Alert.alert("Error", "Failed to load data from server.");
//       }
//     };

//     fetchData();
//   }, [salonId, activeTab]);

//   useEffect(() => {
//     const fetchAvailableSlots = async () => {
//       if (!selectedStylist || !selectedDate) return;
      
//       setLoadingSlots(true);
//       setSelectedTime(null);
      
//       try {
//         // Generate all possible time slots
//         const allSlots = generateTimeSlots();
//         setTimeSlots(allSlots);

//         // Fetch booked appointments for this stylist on selected date
//         const response = await axios.get(
//           `https://yaslaservice.com:81/appointments/stylist/${selectedStylist.id}/?start_date=${selectedDate}`
//         );
        
//         // Process booked appointments to get unavailable time slots
//         const bookedSlots = response.data || [];
//         const unavailableSlots = processBookedSlots(bookedSlots);
        
//         // Filter out unavailable slots from all slots
//         const available = allSlots.filter(slot => !unavailableSlots.includes(slot));
//         setAvailableSlots(available);
//       } catch (error) {
//         console.error('Error fetching time slots:', error);
//         Alert.alert("Error", "Failed to load available time slots");
//         setAvailableSlots([]);
//       } finally {
//         setLoadingSlots(false);
//       }
//     };

//     fetchAvailableSlots();
//   }, [selectedStylist, selectedDate]);

//  const generateTimeSlots = () => {
//   const slots = [];
//   for (let hour = 7; hour < 19; hour++) {
//     const displayHour = hour % 12 === 0 ? 12 : hour % 12; // convert 13 → 1, 0 → 12
//     const ampm = hour < 12 ? 'AM' : 'PM';

//     slots.push(`${displayHour.toString().padStart(2, '0')}:00 ${ampm}`);
//     slots.push(`${displayHour.toString().padStart(2, '0')}:30 ${ampm}`);
//   }
//   return slots;
// };

//   const processBookedSlots = (appointments) => {
//     const bookedSlots = [];
    
//     appointments.forEach(appointment => {
//       const startTime = new Date(appointment.start_datetime);
//       const endTime = new Date(appointment.end_datetime);
      
//       // Convert to 12-hour format with AM/PM
//       let currentTime = new Date(startTime);
      
//       while (currentTime < endTime) {
//         const hours = currentTime.getHours();
//         const minutes = currentTime.getMinutes();
//         const ampm = hours >= 12 ? 'PM' : 'AM';
//         const displayHours = hours % 12 || 12;
//         const timeStr = `${displayHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;
        
//         bookedSlots.push(timeStr);
//         currentTime = new Date(currentTime.getTime() + 30 * 60000); // Add 30 minutes
//       }
//     });
    
//     return bookedSlots;
//   };

//   // Function to check if a time slot is in the past
//   const isTimeSlotInPast = (timeSlot) => {
//     if (selectedDate === new Date().toISOString().split('T')[0]) {
//       // For today's date, check if time is in the past
//       const now = new Date();
//       const [time, modifier] = timeSlot.split(' ');
//       let [hours, minutes] = time.split(':').map(Number);
      
//       // Convert to 24-hour format
//       if (modifier === 'PM' && hours !== 12) hours += 12;
//       if (modifier === 'AM' && hours === 12) hours = 0;
      
//       // Create date object for the time slot
//       const slotTime = new Date();
//       slotTime.setHours(hours);
//       slotTime.setMinutes(minutes);
//       slotTime.setSeconds(0);
      
//       return slotTime < now;
//     }
//     return false; // For future dates, no time is in the past
//   };

//   const groupServicesByCategory = () => {
//     return servicesData.reduce((acc, service) => {
//       const category = service.category_name || 'Other Services';
//       if (!acc[category]) {
//         acc[category] = [];
//       }

//       const [hours, minutes] = service.completion_time.split(':').map(Number);
//       const totalMinutes = hours * 60 + minutes;
//       acc[category].push({
//         id: service.id,
//         service: service.service,
//         name: service.service_name,
//         duration: `${totalMinutes} mins`,
//         price: `₹${service.cost}`,
//         category: category
//       });
//       return acc;
//     }, {});
//   };

//   const servicesByCategory = groupServicesByCategory();

//   useEffect(() => {
//     const today = new Date().toISOString().split('T')[0];
//     setMarkedDates({
//       [today]: { selected: true, selectedColor: '#FF6B6B' }
//     });
//   }, []);

//   useEffect(() => {
//     setSelectedServices([]);
//     setSelectedStylist(null);
//     setSelectedTime(null);
//     setSelectedCategory(null);
//   }, [activeTab]);

//   const makeCall = () => {
//     const url = `tel:${phoneNumber}`;
//     Linking.canOpenURL(url)
//       .then((supported) => {
//         if (!supported) {
//           Alert.alert('Error', 'Calling not supported on this device');
//         } else {
//           return Linking.openURL(url);
//         }
//       })
//       .catch((err) => console.error('Error:', err));
//   };

//   const handleDateSelect = (day) => {
//     setSelectedDate(day.dateString);
//     setMarkedDates({
//       [day.dateString]: { selected: true, selectedColor: '#FF6B6B' }
//     });
//     setShowCalendar(false);
//   };

//   const handleServiceSelect = (service) => {
//     setSelectedServices(prev => {
//       const isSelected = prev.some(s => s.id === service.id);
//       let updatedServices;

//       if (isSelected) {
//         updatedServices = prev.filter(s => s.id !== service.id);
//       } else {
//         updatedServices = [...prev, service];
//       }

//       return updatedServices;
//     });
//   };

//   const isServiceSelected = (service) => {
//     return selectedServices.some(s => s.id === service.id);
//   };

//   const handleTimeSelect = (time) => {
//     setSelectedTime(time);
//   };

//   const handleStylistSelect = (stylist) => {
//     setSelectedStylist(stylist);
//   };

//   const calculateTotals = () => {
//     return selectedServices.reduce((totals, service) => {
//       const durationMatch = service.duration.match(/(\d+)/);
//       const priceMatch = service.price.match(/(\d+)/);

//       const duration = durationMatch ? parseInt(durationMatch[0]) : 0;
//       const price = priceMatch ? parseInt(priceMatch[0]) : 0;

//       return {
//         totalDuration: totals.totalDuration + duration,
//         totalPrice: totals.totalPrice + price
//       };
//     }, { totalDuration: 0, totalPrice: 0 });
//   };

//   const { totalDuration, totalPrice } = calculateTotals();

//   const convertToISOString = (time12h) => {
//     const [time, modifier] = time12h.split(' ');
//     let [hours, minutes] = time.split(':').map(Number);

//     if (modifier === 'PM' && hours !== 12) hours += 12;
//     if (modifier === 'AM' && hours === 12) hours = 0;

//     const date = new Date(selectedDate);
//     date.setHours(hours);
//     date.setMinutes(minutes);
//     date.setSeconds(0);
//     date.setMilliseconds(0);

//     return date.toISOString();
//   };

//   const handleBookAppointment = async () => {
//     if (selectedServices.length === 0) {
//       Alert.alert("Error", "Please select at least one service");
//       return;
//     }
//     if (!selectedTime) {
//       Alert.alert("Error", "Please select a time slot");
//       return;
//     }
//     if (!selectedStylist) {
//       Alert.alert("Error", "Please select a stylist");
//       return;
//     }

//     setLoading(true);

//     try {
//       const startDateTimeISO = convertToISOString(selectedTime);

//       const validServices = servicesData.map(s => s.service);
//       const appointmentServices = selectedServices
//         .filter(s => validServices.includes(s.service))
//         .map(s => ({ service: s.service }));

//       const payload = {
//         salon: salonId,
//         stylist: selectedStylist.id,
//         customer: customerId,
//         start_datetime: startDateTimeISO,
//         status: "Pending",
//         payment_status: "Unpaid",
//         payment_mode: "Card",
//         customer_message: "Please don't delay the appointment.",
//         staff_notes: "Customer prefers quiet service.",
//         appointment_services: appointmentServices
//       };

//       const response = await axios.post(
//         "https://yaslaservice.com:81/appointments/",
//         payload
//       );

//       setLoading(false);
//        // Reset all selections
//     setSelectedServices([]);
//     setSelectedStylist(null);
//     setSelectedTime(null);
//     setSelectedDate(new Date().toISOString().split('T')[0]); // Reset to today
    
//     Alert.alert(
//       "Booking Successful",
//       `Your appointment has been booked!`,
//       [{ 
//         text: "OK", 
//         onPress: () => navigation.navigate("BookingsStack") 
//       }]
//     );
//     } catch (error) {
//       setLoading(false);
//       console.error("Appointment post error:", error);

//       if (error.response) {
//         Alert.alert(
//           "Error",
//           `Failed to book appointment.\nServer responded with: ${JSON.stringify(error.response.data)}`
//         );
//       } else if (error.request) {
//         Alert.alert("Error", "No response from server. Check your network.");
//       } else {
//         Alert.alert("Error", "An unexpected error occurred.");
//       }
//     }
//   };

//   const formatTime = (time) => {
//     return time.replace(/\s([AP]M)$/, '$1');
//   };

//   if (loading) {
//     return (
//       <View style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0000ff" />
//         <Text>Loading data...</Text>
//       </View>
//     );
//   }

//   if (error) {
//     return (
//       <View style={[styles.container, styles.center]}>
//         <Text>Error loading data. Please try again later.</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       {/* Salon Header */}
//       <View style={styles.header}>
//         <View style={styles.headerTextContainer}>
//           <Text style={styles.salonName}>{salonName}</Text>
//           <Text style={styles.salonLocation}>{city}</Text>
//         </View>
//         <View style={styles.headerIconsContainer}>
//           <TouchableOpacity
//             onPress={() => {
//               const lat = 28.6139;
//               const lng = 77.2090;
//               const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
//               Linking.openURL(url).catch(err => Alert.alert("Error", "Could not open maps"));
//             }}
//             style={styles.iconButton}
//           >
//             <FontAwesome name="map-marker" size={24} color="#ff0000ff" />
//           </TouchableOpacity>

//           <TouchableOpacity
//             onPress={() => {
//               const url = `https://wa.me/${phoneNumber}`;
//               Linking.openURL(url).catch(err => Alert.alert("Error", "WhatsApp is not installed"));
//             }}
//             style={styles.iconButton}
//           >
//             <FontAwesome name="whatsapp" size={24} color="#25D366" />
//           </TouchableOpacity>

//           <TouchableOpacity onPress={makeCall} style={styles.iconButton}>
//             <FontAwesome name="phone" size={24} color="#000000ff" />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Gender Tabs */}
//       <View style={styles.tabsWrapper}>
//         <FlatList
//           horizontal
//           data={['Male', 'Female']}
//           keyExtractor={(item) => item}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={[
//                 styles.tab,
//                 activeTab === item && styles.activeTab
//               ]}
//               onPress={() => setActiveTab(item)}
//             >
//               <Text style={[
//                 styles.tabText,
//                 activeTab === item && styles.activeTabText
//               ]}>
//                 {item}
//               </Text>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={styles.tabContainer}
//           showsHorizontalScrollIndicator={false}
//         />
//       </View>

//       {/* Service Category Tabs */}
//       <View style={styles.tabsWrapper}>
//         <FlatList
//           horizontal
//           data={categories}
//           keyExtractor={(item) => item.id.toString()}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={[
//                 styles.categoryTab,
//                 selectedCategory === item.name && styles.activeCategoryTab
//               ]}
//               onPress={() => setSelectedCategory(item.name)}
//             >
//               <Text style={[
//                 styles.categoryTabText,
//                 selectedCategory === item.name && styles.activeCategoryTabText
//               ]}>
//                 {item.name}
//               </Text>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={styles.tabContainer}
//           showsHorizontalScrollIndicator={false}
//         />
//       </View>

//       {/* Services List */}
//       <ScrollView>
//         {/* Selected Services Summary */}
//         {selectedServices.length > 0 && (
//           <View style={styles.selectedServicesSummary}>
//             <Text style={styles.summaryTitle}>Your Selected Services</Text>
//             {selectedServices.map(service => (
//               <View key={service.id} style={styles.selectedServiceItem}>
//                 <FontAwesome
//                   name="check-circle"
//                   size={16}
//                   color="#4CAF50"
//                   style={styles.serviceCheckIcon}
//                 />
//                 <View style={styles.serviceDetails}>
//                   <Text style={styles.selectedServiceName}>{service.name}</Text>
//                   <Text style={styles.selectedServiceDetails}>
//                     {service.duration} • {service.price}
//                   </Text>
//                 </View>
//                 <TouchableOpacity
//                   onPress={() => handleServiceSelect(service)}
//                   style={styles.removeServiceBtn}
//                 >
//                   <FontAwesome name="times" size={16} color="#FF6B6B" />
//                 </TouchableOpacity>
//               </View>
//             ))}
//             <View style={styles.totalsContainer}>
//               <Text style={styles.totalText}>Total: ~{totalDuration} mins • ₹{totalPrice}</Text>
//             </View>
//           </View>
//         )}

//         {/* Services for Selected Category */}
//         {selectedCategory && servicesByCategory[selectedCategory] && (
//           <View style={styles.servicesContainer}>
//             {servicesByCategory[selectedCategory].map(service => (
//               <TouchableOpacity
//                 key={service.id}
//                 style={[
//                   styles.serviceCard,
//                   isServiceSelected(service) && styles.selectedServiceCard
//                 ]}
//                 onPress={() => handleServiceSelect(service)}
//               >
//                 <View style={styles.serviceInfo}>
//                   <Text style={styles.serviceName}>{service.name}</Text>
//                   <View style={styles.serviceMeta}>
//                     <Text style={styles.serviceDuration}>{service.duration}</Text>
//                     <Text style={styles.servicePrice}>{service.price}</Text>
//                   </View>
//                 </View>
//                 <FontAwesome
//                   name={isServiceSelected(service) ? 'check-circle' : 'plus-circle'}
//                   size={20}
//                   color={isServiceSelected(service) ? "#4CAF50" : "#FF6B6B"}
//                 />
//               </TouchableOpacity>
//             ))}
//           </View>
//         )}

//         {/* Booking Section */}
//         {selectedServices.length > 0 && (
//           <View style={styles.bookingSection}>
//             {/* Date Selection */}
//             <Text style={styles.sectionTitle}>Select Date</Text>
//             <TouchableOpacity
//               style={styles.dateSelector}
//               onPress={() => setShowCalendar(!showCalendar)}
//             >
//               <FontAwesome name="calendar" size={20} color="#FF6B6B" />
//               <Text style={styles.dateText}>
//                 {new Date(selectedDate).toLocaleDateString('en-US', {
//                   weekday: 'long',
//                   month: 'long',
//                   day: 'numeric'
//                 })}
//               </Text>
//             </TouchableOpacity>

//             {showCalendar && (
//               <View style={styles.calendarContainer}>
//                 <Calendar
//                   current={selectedDate}
//                   minDate={new Date().toISOString().split('T')[0]}
//                   onDayPress={handleDateSelect}
//                   markedDates={markedDates}
//                   theme={{
//                     selectedDayBackgroundColor: '#FF6B6B',
//                     todayTextColor: '#FF6B6B',
//                     arrowColor: '#FF6B6B',
//                   }}
//                 />
//               </View>
//             )}

//             {/* Stylist Selection */}
//             <Text style={styles.sectionTitle}>Preferred Stylist</Text>
//             <FlatList
//               horizontal
//               data={stylists}
//               keyExtractor={(item) => item.id.toString()}
//               renderItem={({ item: stylist }) => (
//                 <TouchableOpacity
//                   style={[
//                     styles.stylistCard,
//                     selectedStylist?.id === stylist.id && styles.selectedStylistCard
//                   ]}
//                   onPress={() => handleStylistSelect(stylist)}
//                 >
//                   <Image
//                     source={{ uri: 'https://randomuser.me/api/portraits/women/' + stylist.id + '.jpg' }}
//                     style={styles.stylistImage}
//                   />
//                   <Text style={styles.stylistName}>{stylist.name}</Text>
//                   <Text style={styles.stylistSpecialty}>{stylist.specialty}</Text>
//                   <Text style={styles.stylistRating}>★ {stylist.rating}</Text>
//                 </TouchableOpacity>
//               )}
//               contentContainerStyle={styles.stylistContainer}
//               showsHorizontalScrollIndicator={false}
//             />

//             {/* Time Slots */}
//             <Text style={styles.sectionTitle}>Available Time Slots</Text>
//             {loadingSlots ? (
//               <ActivityIndicator size="small" color="#FF6B6B" />
//             ) : (
//               <View style={styles.timeSlotsGrid}>
//                 {timeSlots.map((time, index) => {
//                   const isPastTime = isTimeSlotInPast(time);
//                   const isBooked = !availableSlots.includes(time);
//                   const isDisabled = isPastTime || isBooked;
                  
//                   return (
//                  <TouchableOpacity
//   key={index}
//   style={[
//     styles.timeSlot,
//     selectedTime === time && styles.selectedTimeSlot,
//     isDisabled && styles.unavailableTimeSlot
//   ]}
//   onPress={() => !isDisabled && handleTimeSelect(time)}
//   disabled={isDisabled}
// >
//   <Text style={[
//     styles.timeSlotText,
//     selectedTime === time && styles.selectedTimeSlotText,
//     isDisabled && { color: '#bbb' } // greyed out
//   ]}>
//     {formatTime(time)}
//   </Text>
// </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             )}

//             {/* Book Button */}
//             {selectedTime && (
//               <TouchableOpacity
//                 style={styles.bookButton}
//                 onPress={handleBookAppointment}
//               >
//                 <Text style={styles.bookButtonText}>
//                   {selectedStylist
//                     ? `Book with ${selectedStylist.name} at ${formatTime(selectedTime)}`
//                     : `Book at ${formatTime(selectedTime)}`
//                   }
//                 </Text>
//                 <Text style={styles.bookButtonSubtext}>
//                   {selectedServices.length} service{selectedServices.length > 1 ? 's' : ''} selected
//                 </Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         )}
//       </ScrollView>
//     </View>
//   );
// };


// ===================================================================================================


// import React, { useState, useEffect } from 'react';
// import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet, ScrollView, Alert, Linking, ActivityIndicator } from 'react-native';
// import FontAwesome from 'react-native-vector-icons/FontAwesome';
// import { Calendar } from 'react-native-calendars';
// import axios from 'axios';
// import { useAuth } from '../../Context/AuthContext';

// const SalonServices = ({ route, navigation }) => {
// const { salonId, salonName, city, SalonPhoneNumber, SalonLatitude, SalonLongitude } = route.params;  const { customer } = useAuth();
//   const customerId = customer?.data?.customer_id;
//   const [activeTab, setActiveTab] = useState('Male');
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
//   const [markedDates, setMarkedDates] = useState({});
//   const [showCalendar, setShowCalendar] = useState(false);
//   const [selectedStylist, setSelectedStylist] = useState(null);
//   const [selectedTime, setSelectedTime] = useState(null);
//   const [servicesData, setServicesData] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [stylists, setStylists] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [timeSlots, setTimeSlots] = useState([]);
//   const [availableSlots, setAvailableSlots] = useState([]);
//   const [loadingSlots, setLoadingSlots] = useState(false);
//   const phoneNumber = SalonPhoneNumber;

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         setLoading(true);

//         // Fetch services for the salon and gender
//         const servicesResponse = await axios.get(
//           `https://yaslaservice.com:81/salon/${salonId}/services/${activeTab.toLowerCase()}/`
//         );

//         // Process services data
//         const services = servicesResponse.data || [];
//         setServicesData(services);

//         // Extract unique categories
//         const uniqueCategories = [...new Set(services.map(service => service.category_name))];
//         setCategories(uniqueCategories.map((category, index) => ({
//           id: index + 1,
//           name: category || 'Other Services'
//         })));

//         // Select the first category by default
//         if (uniqueCategories.length > 0) {
//           setSelectedCategory(uniqueCategories[0] || 'Other Services');
//         }

//         // Fetch stylists for this salon
//         const usersResponse = await axios.get('https://yaslaservice.com:81/users/');
//         const allUsers = usersResponse.data.data || [];

//         const salonStylists = allUsers.filter(user =>
//           user.user_role === 'Stylist' && user.salon == salonId
//         ).map(stylist => ({
//           id: stylist.id,
//           name: stylist.full_name,
//           specialty: stylist.user_role,
//           rating: '4.5'
//         }));

//         setStylists(salonStylists);
//         setLoading(false);
//       } catch (err) {
//         console.error('Error fetching data:', err);
//         setError(err);
//         setLoading(false);
//         Alert.alert("Error", "Failed to load data from server.");
//       }
//     };

//     fetchData();
//   }, [salonId, activeTab]);

//   useEffect(() => {
//     const fetchAvailableSlots = async () => {
//       if (!selectedStylist || !selectedDate) return;
      
//       setLoadingSlots(true);
//       setSelectedTime(null);
      
//       try {
//         // Generate all possible time slots
//         const allSlots = generateTimeSlots();
//         setTimeSlots(allSlots);

//         // Fetch booked appointments for this stylist on selected date
//         const response = await axios.get(
//           `https://yaslaservice.com:81/appointments/stylist/${selectedStylist.id}/?start_date=${selectedDate}`
//         );
        
//         // Process booked appointments to get unavailable time slots
//         const bookedSlots = response.data || [];
//         const unavailableSlots = processBookedSlots(bookedSlots);
        
//         // Filter out unavailable slots from all slots
//         const available = allSlots.filter(slot => !unavailableSlots.includes(slot));
//         setAvailableSlots(available);
//       } catch (error) {
//         console.error('Error fetching time slots:', error);
//         Alert.alert("Error", "Failed to load available time slots");
//         setAvailableSlots([]);
//       } finally {
//         setLoadingSlots(false);
//       }
//     };

//     fetchAvailableSlots();
//   }, [selectedStylist, selectedDate]);

//  const generateTimeSlots = () => {
//   const slots = [];
//   for (let hour = 7; hour < 19; hour++) {
//     const displayHour = hour % 12 === 0 ? 12 : hour % 12;
//     const ampm = hour < 12 ? 'AM' : 'PM';

//     slots.push(`${displayHour.toString().padStart(2, '0')}:00 ${ampm}`);
//     slots.push(`${displayHour.toString().padStart(2, '0')}:30 ${ampm}`);
//   }
//   return slots;
// };

//   const processBookedSlots = (appointments) => {
//     const bookedSlots = [];
    
//     appointments.forEach(appointment => {
//       const startTime = new Date(appointment.start_datetime);
//       const endTime = new Date(appointment.end_datetime);
      
//       // Convert to 12-hour format with AM/PM
//       let currentTime = new Date(startTime);
      
//       while (currentTime < endTime) {
//         const hours = currentTime.getHours();
//         const minutes = currentTime.getMinutes();
//         const ampm = hours >= 12 ? 'PM' : 'AM';
//         const displayHours = hours % 12 || 12;
//         const timeStr = `${displayHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;
        
//         bookedSlots.push(timeStr);
//         currentTime = new Date(currentTime.getTime() + 30 * 60000); // Add 30 minutes
//       }
//     });
    
//     return bookedSlots;
//   };

//   // Function to check if a time slot is in the past
//   const isTimeSlotInPast = (timeSlot) => {
//     if (selectedDate === new Date().toISOString().split('T')[0]) {
//       // For today's date, check if time is in the past
//       const now = new Date();
//       const [time, modifier] = timeSlot.split(' ');
//       let [hours, minutes] = time.split(':').map(Number);
      
//       // Convert to 24-hour format
//       if (modifier === 'PM' && hours !== 12) hours += 12;
//       if (modifier === 'AM' && hours === 12) hours = 0;
      
//       // Create date object for the time slot
//       const slotTime = new Date();
//       slotTime.setHours(hours);
//       slotTime.setMinutes(minutes);
//       slotTime.setSeconds(0);
      
//       return slotTime < now;
//     }
//     return false; // For future dates, no time is in the past
//   };

//   const groupServicesByCategory = () => {
//     return servicesData.reduce((acc, service) => {
//       const category = service.category_name || 'Other Services';
//       if (!acc[category]) {
//         acc[category] = [];
//       }

//       const [hours, minutes] = service.completion_time.split(':').map(Number);
//       const totalMinutes = hours * 60 + minutes;
//       acc[category].push({
//         id: service.id,
//         service: service.service,
//         name: service.service_name,
//         duration: `${totalMinutes} mins`,
//         price: `₹${service.cost}`,
//         category: category
//       });
//       return acc;
//     }, {});
//   };

//   const servicesByCategory = groupServicesByCategory();

//   useEffect(() => {
//     const today = new Date().toISOString().split('T')[0];
//     setMarkedDates({
//       [today]: { selected: true, selectedColor: '#FF6B6B' }
//     });
//   }, []);

//   useEffect(() => {
//     setSelectedServices([]);
//     setSelectedStylist(null);
//     setSelectedTime(null);
//     setSelectedCategory(null);
//   }, [activeTab]);

//   const makeCall = () => {
//     const url = `tel:${phoneNumber}`;
//     Linking.canOpenURL(url)
//       .then((supported) => {
//         if (!supported) {
//           Alert.alert('Error', 'Calling not supported on this device');
//         } else {
//           return Linking.openURL(url);
//         }
//       })
//       .catch((err) => console.error('Error:', err));
//   };

//   const handleDateSelect = (day) => {
//     setSelectedDate(day.dateString);
//     setMarkedDates({
//       [day.dateString]: { selected: true, selectedColor: '#FF6B6B' }
//     });
//     setShowCalendar(false);
//   };

//   const handleServiceSelect = (service) => {
//     setSelectedServices(prev => {
//       const isSelected = prev.some(s => s.id === service.id);
//       let updatedServices;

//       if (isSelected) {
//         updatedServices = prev.filter(s => s.id !== service.id);
//       } else {
//         updatedServices = [...prev, service];
//       }

//       return updatedServices;
//     });
//   };

//   const isServiceSelected = (service) => {
//     return selectedServices.some(s => s.id === service.id);
//   };

//   const handleTimeSelect = (time) => {
//     setSelectedTime(time);
//   };

//   const handleStylistSelect = (stylist) => {
//     setSelectedStylist(stylist);
//   };

//   const calculateTotals = () => {
//     return selectedServices.reduce((totals, service) => {
//       const durationMatch = service.duration.match(/(\d+)/);
//       const priceMatch = service.price.match(/(\d+)/);

//       const duration = durationMatch ? parseInt(durationMatch[0]) : 0;
//       const price = priceMatch ? parseInt(priceMatch[0]) : 0;

//       return {
//         totalDuration: totals.totalDuration + duration,
//         totalPrice: totals.totalPrice + price
//       };
//     }, { totalDuration: 0, totalPrice: 0 });
//   };

//   const { totalDuration, totalPrice } = calculateTotals();

//   const convertToISOString = (time12h) => {
//     const [time, modifier] = time12h.split(' ');
//     let [hours, minutes] = time.split(':').map(Number);

//     if (modifier === 'PM' && hours !== 12) hours += 12;
//     if (modifier === 'AM' && hours === 12) hours = 0;

//     const date = new Date(selectedDate);
//     date.setHours(hours);
//     date.setMinutes(minutes);
//     date.setSeconds(0);
//     date.setMilliseconds(0);

//     return date.toISOString();
//   };

//   const handleReviewBooking = () => {
//     if (selectedServices.length === 0) {
//       Alert.alert("Error", "Please select at least one service");
//       return;
//     }
//     if (!selectedTime) {
//       Alert.alert("Error", "Please select a time slot");
//       return;
//     }
//     if (!selectedStylist) {
//       Alert.alert("Error", "Please select a stylist");
//       return;
//     }

//     // Navigate to confirmation screen with all booking details
//     navigation.navigate('ReviewAppointment2', {
//       salonId,
//       salonName,
//       city,
//       customerId,
//       selectedServices,
//       selectedDate,
//       selectedStylist,
//       selectedTime,
//       totalDuration,
//       totalPrice
//     });
//   };

//   const formatTime = (time) => {
//     return time.replace(/\s([AP]M)$/, '$1');
//   };

//   if (loading) {
//     return (
//       <View style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0000ff" />
//         <Text>Loading data...</Text>
//       </View>
//     );
//   }

//   if (error) {
//     return (
//       <View style={[styles.container, styles.center]}>
//         <Text>Error loading data. Please try again later.</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       {/* Salon Header */}
//       <View style={styles.header}>
//         <View style={styles.headerTextContainer}>
//           <Text style={styles.salonName}>{salonName}</Text>
//           <Text style={styles.salonLocation}>{city}</Text>
//         </View>
//         <View style={styles.headerIconsContainer}>
//           <TouchableOpacity
//             onPress={() => {
//               const lat = 28.6139;
//               const lng = 77.2090;
//               const url = `https://www.google.com/maps/search/?api=1&query=${SalonLatitude},${SalonLongitude}`;
//               Linking.openURL(url).catch(err => Alert.alert("Error", "Could not open maps"));
//             }}
//             style={styles.iconButton}
//           >
//             <FontAwesome name="map-marker" size={24} color="#ff0000ff" />
//           </TouchableOpacity>

//           <TouchableOpacity
//             onPress={() => {
//               const url = `https://wa.me/${phoneNumber}`;
//               Linking.openURL(url).catch(err => Alert.alert("Error", "WhatsApp is not installed"));
//             }}
//             style={styles.iconButton}
//           >
//             <FontAwesome name="whatsapp" size={24} color="#25D366" />
//           </TouchableOpacity>

//           <TouchableOpacity onPress={makeCall} style={styles.iconButton}>
//             <FontAwesome name="phone" size={24} color="#000000ff" />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Gender Tabs */}
//       <View style={styles.tabsWrapper}>
//         <FlatList
//           horizontal
//           data={['Male', 'Female']}
//           keyExtractor={(item) => item}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={[
//                 styles.tab,
//                 activeTab === item && styles.activeTab
//               ]}
//               onPress={() => setActiveTab(item)}
//             >
//               <Text style={[
//                 styles.tabText,
//                 activeTab === item && styles.activeTabText
//               ]}>
//                 {item}
//               </Text>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={styles.tabContainer}
//           showsHorizontalScrollIndicator={false}
//         />
//       </View>

//       {/* Service Category Tabs */}
//       <View style={styles.tabsWrapper}>
//         <FlatList
//           horizontal
//           data={categories}
//           keyExtractor={(item) => item.id.toString()}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={[
//                 styles.categoryTab,
//                 selectedCategory === item.name && styles.activeCategoryTab
//               ]}
//               onPress={() => setSelectedCategory(item.name)}
//             >
//               <Text style={[
//                 styles.categoryTabText,
//                 selectedCategory === item.name && styles.activeCategoryTabText
//               ]}>
//                 {item.name}
//               </Text>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={styles.tabContainer}
//           showsHorizontalScrollIndicator={false}
//         />
//       </View>

//       {/* Services List */}
//       <ScrollView>
//         {/* Selected Services Summary */}
//         {selectedServices.length > 0 && (
//           <View style={styles.selectedServicesSummary}>
//             <Text style={styles.summaryTitle}>Your Selected Services</Text>
//             {selectedServices.map(service => (
//               <View key={service.id} style={styles.selectedServiceItem}>
//                 <FontAwesome
//                   name="check-circle"
//                   size={16}
//                   color="#4CAF50"
//                   style={styles.serviceCheckIcon}
//                 />
//                 <View style={styles.serviceDetails}>
//                   <Text style={styles.selectedServiceName}>{service.name}</Text>
//                   <Text style={styles.selectedServiceDetails}>
//                     {service.duration} • {service.price}
//                   </Text>
//                 </View>
//                 <TouchableOpacity
//                   onPress={() => handleServiceSelect(service)}
//                   style={styles.removeServiceBtn}
//                 >
//                   <FontAwesome name="times" size={16} color="#FF6B6B" />
//                 </TouchableOpacity>
//               </View>
//             ))}
//             <View style={styles.totalsContainer}>
//               <Text style={styles.totalText}>Total: ~{totalDuration} mins • ₹{totalPrice}</Text>
//             </View>
//           </View>
//         )}

//         {/* Services for Selected Category */}
//         {selectedCategory && servicesByCategory[selectedCategory] && (
//           <View style={styles.servicesContainer}>
//             {servicesByCategory[selectedCategory].map(service => (
//               <TouchableOpacity
//                 key={service.id}
//                 style={[
//                   styles.serviceCard,
//                   isServiceSelected(service) && styles.selectedServiceCard
//                 ]}
//                 onPress={() => handleServiceSelect(service)}
//               >
//                 <View style={styles.serviceInfo}>
//                   <Text style={styles.serviceName}>{service.name}</Text>
//                   <View style={styles.serviceMeta}>
//                     <Text style={styles.serviceDuration}>{service.duration}</Text>
//                     <Text style={styles.servicePrice}>{service.price}</Text>
//                   </View>
//                 </View>
//                 <FontAwesome
//                   name={isServiceSelected(service) ? 'check-circle' : 'plus-circle'}
//                   size={20}
//                   color={isServiceSelected(service) ? "#4CAF50" : "#FF6B6B"}
//                 />
//               </TouchableOpacity>
//             ))}
//           </View>
//         )}

//         {/* Booking Section */}
//         {selectedServices.length > 0 && (
//           <View style={styles.bookingSection}>
//             {/* Date Selection */}
//             <Text style={styles.sectionTitle}>Select Date</Text>
//             <TouchableOpacity
//               style={styles.dateSelector}
//               onPress={() => setShowCalendar(!showCalendar)}
//             >
//               <FontAwesome name="calendar" size={20} color="#FF6B6B" />
//               <Text style={styles.dateText}>
//                 {new Date(selectedDate).toLocaleDateString('en-US', {
//                   weekday: 'long',
//                   month: 'long',
//                   day: 'numeric'
//                 })}
//               </Text>
//             </TouchableOpacity>

//             {showCalendar && (
//               <View style={styles.calendarContainer}>
//                 <Calendar
//                   current={selectedDate}
//                   minDate={new Date().toISOString().split('T')[0]}
//                   onDayPress={handleDateSelect}
//                   markedDates={markedDates}
//                   theme={{
//                     selectedDayBackgroundColor: '#FF6B6B',
//                     todayTextColor: '#FF6B6B',
//                     arrowColor: '#FF6B6B',
//                   }}
//                 />
//               </View>
//             )}

//             {/* Stylist Selection */}
//             <Text style={styles.sectionTitle}>Preferred Stylist</Text>
//             <FlatList
//               horizontal
//               data={stylists}
//               keyExtractor={(item) => item.id.toString()}
//               renderItem={({ item: stylist }) => (
//                 <TouchableOpacity
//                   style={[
//                     styles.stylistCard,
//                     selectedStylist?.id === stylist.id && styles.selectedStylistCard
//                   ]}
//                   onPress={() => handleStylistSelect(stylist)}
//                 >
//                   <Image
//                     source={{ uri: 'https://randomuser.me/api/portraits/women/' + stylist.id + '.jpg' }}
//                     style={styles.stylistImage}
//                   />
//                   <Text style={styles.stylistName}>{stylist.name}</Text>
//                   <Text style={styles.stylistSpecialty}>{stylist.specialty}</Text>
//                   <Text style={styles.stylistRating}>★ {stylist.rating}</Text>
//                 </TouchableOpacity>
//               )}
//               contentContainerStyle={styles.stylistContainer}
//               showsHorizontalScrollIndicator={false}
//             />

//             {/* Time Slots */}
//             <Text style={styles.sectionTitle}>Available Time Slots</Text>
//             {loadingSlots ? (
//               <ActivityIndicator size="small" color="#FF6B6B" />
//             ) : (
//               <View style={styles.timeSlotsGrid}>
//                 {timeSlots.map((time, index) => {
//                   const isPastTime = isTimeSlotInPast(time);
//                   const isBooked = !availableSlots.includes(time);
//                   const isDisabled = isPastTime || isBooked;
                  
//                   return (
//                  <TouchableOpacity
//   key={index}
//   style={[
//     styles.timeSlot,
//     selectedTime === time && styles.selectedTimeSlot,
//     isDisabled && styles.unavailableTimeSlot
//   ]}
//   onPress={() => !isDisabled && handleTimeSelect(time)}
//   disabled={isDisabled}
// >
//   <Text style={[
//     styles.timeSlotText,
//     selectedTime === time && styles.selectedTimeSlotText,
//     isDisabled && { color: '#bbb' }
//   ]}>
//     {formatTime(time)}
//   </Text>
// </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             )}

//             {/* Review Booking Button */}
//             {selectedTime && (
//               <TouchableOpacity
//                 style={styles.bookButton}
//                 onPress={handleReviewBooking}
//               >
//                 <Text style={styles.bookButtonText}>
//                   Review Booking
//                 </Text>
//                 <Text style={styles.bookButtonSubtext}>
//                   {selectedServices.length} service{selectedServices.length > 1 ? 's' : ''} selected
//                 </Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         )}
//       </ScrollView>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   center: {
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 15,
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   headerTextContainer: {
//     flex: 1,
//   },
//   salonName: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#333',
//   },
//   salonLocation: {
//     fontSize: 14,
//     color: '#666',
//     marginTop: 5,
//   },
//   headerIconsContainer: {
//     flexDirection: 'row',
//     gap: 10,
//   },
//   iconButton: {
//     marginLeft: 15,
//   },
//   tabsWrapper: {
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   tabContainer: {
//     paddingHorizontal: 15,
//   },
//   tab: {
//     paddingVertical: 12,
//     paddingHorizontal: 20,
//     marginRight: 10,
//   },
//   activeTab: {
//     borderBottomWidth: 2,
//     borderBottomColor: '#FF6B6B',
//   },
//   tabText: {
//     fontSize: 16,
//     color: '#666',
//   },
//   activeTabText: {
//     color: '#FF6B6B',
//     fontWeight: 'bold',
//   },
//   categoryTab: {
//     paddingVertical: 10,
//     paddingHorizontal: 15,
//     marginRight: 10,
//     borderRadius: 20,
//     backgroundColor: '#f5f5f5',
//   },
//   activeCategoryTab: {
//     backgroundColor: '#FF6B6B',
//   },
//   categoryTabText: {
//     fontSize: 14,
//     color: '#666',
//   },
//   activeCategoryTabText: {
//     color: '#fff',
//   },
//   selectedServicesSummary: {
//     padding: 15,
//     backgroundColor: '#f9f9f9',
//     margin: 15,
//     borderRadius: 10,
//   },
//   summaryTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginBottom: 10,
//     color: '#333',
//   },
//   selectedServiceItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   serviceCheckIcon: {
//     marginRight: 10,
//   },
//   serviceDetails: {
//     flex: 1,
//   },
//   selectedServiceName: {
//     fontSize: 14,
//     color: '#333',
//   },
//   selectedServiceDetails: {
//     fontSize: 12,
//     color: '#666',
//   },
//   removeServiceBtn: {
//     padding: 5,
//   },
//   totalsContainer: {
//     marginTop: 10,
//     paddingTop: 10,
//     borderTopWidth: 1,
//     borderTopColor: '#eee',
//   },
//   totalText: {
//     fontSize: 14,
//     fontWeight: 'bold',
//     color: '#333',
//   },
//   servicesContainer: {
//     paddingHorizontal: 15,
//     marginTop: 10,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginVertical: 15,
//     marginHorizontal: 15,
//     color: '#333',
//   },
//   serviceCard: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 15,
//     marginBottom: 10,
//     backgroundColor: '#f9f9f9',
//     borderRadius: 10,
//   },
//   selectedServiceCard: {
//     backgroundColor: '#f0f7ff',
//     borderWidth: 1,
//     borderColor: '#d0e3ff',
//   },
//   serviceInfo: {
//     flex: 1,
//   },
//   serviceName: {
//     fontSize: 14,
//     color: '#333',
//     marginBottom: 5,
//   },
//   serviceMeta: {
//     flexDirection: 'row',
//   },
//   serviceDuration: {
//     fontSize: 12,
//     color: '#666',
//     marginRight: 15,
//   },
//   servicePrice: {
//     fontSize: 12,
//     color: '#666',
//   },
//   bookingSection: {
//     paddingHorizontal: 15,
//     marginTop: 20,
//   },
//   dateSelector: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 15,
//     backgroundColor: '#f9f9f9',
//     borderRadius: 10,
//     marginBottom: 15,
//   },
//   dateText: {
//     marginLeft: 10,
//     fontSize: 14,
//     color: '#333',
//   },
//   calendarContainer: {
//     marginBottom: 15,
//     borderRadius: 10,
//     overflow: 'hidden',
//   },
//   stylistContainer: {
//     paddingVertical: 10,
//   },
//   stylistCard: {
//     width: 120,
//     padding: 10,
//     marginRight: 15,
//     alignItems: 'center',
//     backgroundColor: '#f9f9f9',
//     borderRadius: 10,
//   },
//   selectedStylistCard: {
//     backgroundColor: '#f0f7ff',
//     borderWidth: 1,
//     borderColor: '#d0e3ff',
//   },
//   stylistImage: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     marginBottom: 10,
//   },
//   stylistName: {
//     fontSize: 12,
//     fontWeight: 'bold',
//     color: '#333',
//     textAlign: 'center',
//   },
//   stylistSpecialty: {
//     fontSize: 10,
//     color: '#666',
//     textAlign: 'center',
//   },
//   stylistRating: {
//     fontSize: 10,
//     color: '#FF6B6B',
//     textAlign: 'center',
//     marginTop: 5,
//   },
//   timeSlotsGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-between',
//     marginBottom: 20,
//   },
//   timeSlot: {
//     width: '30%',
//     padding: 10,
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 5,
//     alignItems: 'center',
//     justifyContent: 'center',
//     height: 40,
//   },
//   timeSlotText: {
//     fontSize: 12,
//     color: '#333',
//   },
//   selectedTimeSlot: {
//     backgroundColor: '#FF6B6B',
//     borderColor: '#FF6B6B',
//   },
//   selectedTimeSlotText: {
//     color: '#fff',
//   },
//   unavailableTimeSlot: {
//     backgroundColor: '#f0f0f0',
//     borderColor: '#ddd',
//   },
//   bookedText: {
//     color: 'red',
//     fontSize: 12,
//     fontWeight: 'bold',
//   },
//   pastTimeText: {
//     color: '#999',
//     fontSize: 12,
//     fontWeight: 'bold',
//   },
//   bookButton: {
//     backgroundColor: '#FF6B6B',
//     padding: 15,
//     borderRadius: 10,
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   bookButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   bookButtonSubtext: {
//     color: '#fff',
//     fontSize: 12,
//     marginTop: 5,
//   },
// });

// export default SalonServices;





// import React, { useState, useEffect } from 'react';
// import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet, ScrollView, Alert, Linking, ActivityIndicator } from 'react-native';
// import FontAwesome from 'react-native-vector-icons/FontAwesome';
// import { Calendar } from 'react-native-calendars';
// import axios from 'axios';
// import { useAuth } from '../../Context/AuthContext';

// const SalonServices = ({ route, navigation }) => {
//   const { salonId, salonName, city, SalonPhoneNumber, SalonLatitude, SalonLongitude } = route.params;
//   const { customer, logout  } = useAuth();
//   const customerId = customer?.data?.customer_id;
//   const [activeTab, setActiveTab] = useState('Male');
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
//   const [markedDates, setMarkedDates] = useState({});
//   const [showCalendar, setShowCalendar] = useState(false);
//   const [selectedStylist, setSelectedStylist] = useState(null);
//   const [selectedTime, setSelectedTime] = useState(null);
//   const [servicesData, setServicesData] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [stylists, setStylists] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [timeSlots, setTimeSlots] = useState([]);
//   const [availableSlots, setAvailableSlots] = useState([]);
//   const [loadingSlots, setLoadingSlots] = useState(false);
//   const phoneNumber = SalonPhoneNumber;

//   // Use the same time slots as in CScreen1.js
//   const timeSlotsFromCScreen1 = [
//     "07:00 AM", "07:30 AM", "08:00 AM", "08:30 AM", "09:00 AM", "09:30 AM",
//     "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
//     "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
//     "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM",
//     "07:00 PM", "07:30 PM", "08:00 PM", "08:30 PM", "09:00 PM", "09:30 PM"
//   ];

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         setLoading(true);

//         // Fetch services for the salon and gender
//         const servicesResponse = await axios.get(
//           `https://yaslaservice.com:81/salon/${salonId}/services/${activeTab.toLowerCase()}/`
//         );

//         // Process services data
//         const services = servicesResponse.data || [];
//         setServicesData(services);

//         // Extract unique categories
//         const uniqueCategories = [...new Set(services.map(service => service.category_name))];
//         setCategories(uniqueCategories.map((category, index) => ({
//           id: index + 1,
//           name: category || 'Other Services'
//         })));

//         // Select the first category by default
//         if (uniqueCategories.length > 0) {
//           setSelectedCategory(uniqueCategories[0] || 'Other Services');
//         }

//         // Fetch stylists for this salon
//         const usersResponse = await axios.get('https://yaslaservice.com:81/users/');
//         const allUsers = usersResponse.data.data || [];

//         const salonStylists = allUsers.filter(user =>
//           user.user_role === 'Stylist' && user.salon == salonId
//         ).map(stylist => ({
//           id: stylist.id,
//           name: stylist.full_name,
//           specialty: stylist.user_role,
//           rating: '4.5',
//           profile_image: stylist.profile_image // Add profile picture if available
//         }));

//         setStylists(salonStylists);
//         setLoading(false);
//       } catch (err) {
//         console.error('Error fetching data:', err);
//         setError(err);
//         setLoading(false);
//         Alert.alert("Error", "Failed to load data from server.");
//       }
//     };

//     fetchData();
//   }, [salonId, activeTab]);

// useEffect(() => {
//   const fetchAvailableSlots = async () => {
//     if (!selectedStylist || !selectedDate) {
//       console.log("⏳ Skipping fetch: stylist or date not selected");
//       return;
//     }

//     console.log("🔍 Fetching slots for stylist:", selectedStylist.id, "on date:", selectedDate);

//     setLoadingSlots(true);
//     setSelectedTime(null);

//     try {
//       // Use the time slots from CScreen1.js
//       console.log("📌 Time slots from CScreen1:", timeSlotsFromCScreen1);
//       setTimeSlots(timeSlotsFromCScreen1);

//       // Fetch booked appointments for this stylist on selected date
//       const response = await axios.get(
//         `https://yaslaservice.com:81/appointments/stylist/${selectedStylist.id}/?start_date=${selectedDate}`
//       );

//       console.log("📥 API raw response:", response.data);

//       // ✅ Filter out Cancelled (and optionally Declined) appointments
//       const validAppointments = (response.data || []).filter(
//         appt => appt.status !== "Cancelled" 
//       );

//       console.log("✅ Valid appointments (not Cancelled/Declined):", JSON.stringify(validAppointments, null, 2));

//       // Process booked appointments
//       const unavailableSlots = processBookedSlots(validAppointments);
//       console.log("⛔ Unavailable slots:", unavailableSlots);

//       // Filter out unavailable slots
//       const available = timeSlotsFromCScreen1.filter(
//         slot => !unavailableSlots.includes(slot)
//       );
//       console.log("✅ Available slots after filtering:", available);

//       setAvailableSlots(available);
//     } catch (error) {
//       console.error("❌ Error fetching time slots:", error);
//       Alert.alert("Error", "Failed to load available time slots");
//       setAvailableSlots([]);
//     } finally {
//       setLoadingSlots(false);
//       console.log("✅ Finished fetching slots");
//     }
//   };

//   fetchAvailableSlots();
// }, [selectedStylist, selectedDate]);

//   const processBookedSlots = (appointments) => {
//     const bookedSlots = [];
    
//     appointments.forEach(appointment => {
//       const startTime = new Date(appointment.start_datetime);
//       const endTime = new Date(appointment.end_datetime);
      
//       // Convert to 12-hour format with AM/PM
//       let currentTime = new Date(startTime);
      
//       while (currentTime < endTime) {
//         const hours = currentTime.getHours();
//         const minutes = currentTime.getMinutes();
//         const ampm = hours >= 12 ? 'PM' : 'AM';
//         const displayHours = hours % 12 || 12;
//         const timeStr = `${displayHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;
        
//         bookedSlots.push(timeStr);
//         currentTime = new Date(currentTime.getTime() + 30 * 60000); // Add 30 minutes
//       }
//     });
    
//     return bookedSlots;
//   };

//   // Function to check if a time slot is in the past (same logic as CScreen1.js)
//   const isTimeSlotInPast = (timeSlot) => {
//     const now = new Date();
//     const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
//     const selectedDay = new Date(selectedDate);
//     selectedDay.setHours(0, 0, 0, 0);

//     // If the selected date is today
//     if (selectedDay.getTime() === today.getTime()) {
//       const [time, modifier] = timeSlot.split(' ');
//       let [hours, minutes] = time.split(':').map(Number);

//       // Convert to 24-hour format
//       if (modifier === 'PM' && hours !== 12) hours += 12;
//       if (modifier === 'AM' && hours === 12) hours = 0;

//       // Create a Date object for the time slot
//       const slotTime = new Date(now);
//       slotTime.setHours(hours, minutes, 0, 0);

//       // Add 9 minutes grace period (same as CScreen1.js)
//       const slotAvailableUntil = new Date(slotTime.getTime() + 9 * 60 * 1000);

//       // Disable only if current time is beyond the grace window
//       return now > slotAvailableUntil;
//     }

//     // If the selected date is before today, disable
//     return selectedDay < today;
//   };

//   const groupServicesByCategory = () => {
//     return servicesData.reduce((acc, service) => {
//       const category = service.category_name || 'Other Services';
//       if (!acc[category]) {
//         acc[category] = [];
//       }

//       const [hours, minutes] = service.completion_time.split(':').map(Number);
//       const totalMinutes = hours * 60 + minutes;
//       acc[category].push({
//         id: service.id,
//         service: service.service,
//         name: service.service_name,
//         duration: `${totalMinutes} mins`,
//         price: `₹${service.cost}`,
//         category: category
//       });
//       return acc;
//     }, {});
//   };

//   const servicesByCategory = groupServicesByCategory();

//   useEffect(() => {
//     const today = new Date().toISOString().split('T')[0];
//     setMarkedDates({
//       [today]: { selected: true, selectedColor: '#2F4EAA' }
//     });
//   }, []);

//   useEffect(() => {
//     setSelectedServices([]);
//     setSelectedStylist(null);
//     setSelectedTime(null);
//     setSelectedCategory(null);
//   }, [activeTab]);

//   const makeCall = () => {
//     const url = `tel:${phoneNumber}`;
//     Linking.canOpenURL(url)
//       .then((supported) => {
//         if (!supported) {
//           Alert.alert('Error', 'Calling not supported on this device');
//         } else {
//           return Linking.openURL(url);
//         }
//       })
//       .catch((err) => console.error('Error:', err));
//   };

//   const handleDateSelect = (day) => {
//     setSelectedDate(day.dateString);
//     setMarkedDates({
//       [day.dateString]: { selected: true, selectedColor: '#2F4EAA' }
//     });
//     setShowCalendar(false);
//   };

//   const handleServiceSelect = (service) => {
//     setSelectedServices(prev => {
//       const isSelected = prev.some(s => s.id === service.id);
//       let updatedServices;

//       if (isSelected) {
//         updatedServices = prev.filter(s => s.id !== service.id);
//       } else {
//         updatedServices = [...prev, service];
//       }

//       return updatedServices;
//     });
//   };

//   const isServiceSelected = (service) => {
//     return selectedServices.some(s => s.id === service.id);
//   };

//   const handleTimeSelect = (time) => {
//     setSelectedTime(time);
//   };

//   const handleStylistSelect = (stylist) => {
//     setSelectedStylist(stylist);
//   };

//   const calculateTotals = () => {
//     return selectedServices.reduce((totals, service) => {
//       const durationMatch = service.duration.match(/(\d+)/);
//       const priceMatch = service.price.match(/(\d+)/);

//       const duration = durationMatch ? parseInt(durationMatch[0]) : 0;
//       const price = priceMatch ? parseInt(priceMatch[0]) : 0;

//       return {
//         totalDuration: totals.totalDuration + duration,
//         totalPrice: totals.totalPrice + price
//       };
//     }, { totalDuration: 0, totalPrice: 0 });
//   };

//   const { totalDuration, totalPrice } = calculateTotals();

//   const convertToISOString = (time12h) => {
//     const [time, modifier] = time12h.split(' ');
//     let [hours, minutes] = time.split(':').map(Number);

//     if (modifier === 'PM' && hours !== 12) hours += 12;
//     if (modifier === 'AM' && hours === 12) hours = 0;

//     const date = new Date(selectedDate);
//     date.setHours(hours);
//     date.setMinutes(minutes);
//     date.setSeconds(0);
//     date.setMilliseconds(0);

//     return date.toISOString();
//   };


//     // ADDED: Guest authentication handler
//   const handleGuestAction = (action) => {
//     if (customer?.isGuest) {
//       Alert.alert(
//         "Login Required",
//         "Please register or login to continue.",
//         [
//           { text: "Cancel", style: "cancel" },
         
//           { 
//             text: "Login", 
//             onPress: async () => {
//               // Logout guest first, then navigate to Login
//               await logout();
//               navigation.navigate('Login');
//             }
//           },
//         ]
//       );
//       return true;
//     }
//     return false;
//   };

//   const handleReviewBooking = () => {
//         if (handleGuestAction('review appointment')) return;

//     if (selectedServices.length === 0) {
//       Alert.alert("Error", "Please select at least one service");
//       return;
//     }
//     if (!selectedTime) {
//       Alert.alert("Error", "Please select a time slot");
//       return;
//     }
//     if (!selectedStylist) {
//       Alert.alert("Error", "Please select a stylist");
//       return;
//     }

//     // Navigate to confirmation screen with all booking details
//     navigation.navigate('ReviewAppointment2', {
//       salonId,
//       salonName,
//       city,
//       customerId,
//       selectedServices,
//       selectedDate,
//       selectedStylist,
//       selectedTime,
//       totalDuration,
//       totalPrice
//     });
//   };

//   const formatTime = (time) => {
//     return time.replace(/\s([AP]M)$/, '$1');
//   };

//   // Function to render stylist image or default icon
//   const renderStylistImage = (stylist) => {
//     if (stylist.profile_image) {
//       return (
//         <Image
//           source={{ uri: stylist.profile_image }}
//           style={styles.stylistImage}
//           onError={() => console.log(`Failed to load image for ${stylist.name}`)}
//         />
//       );
//     } else {
//       return (
//         <View style={styles.defaultIconContainer}>
//           <FontAwesome name="user" size={30} color="#666" />
//         </View>
//       );
//     }
//   };

//   if (loading) {
//     return (
//       <View style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0000ff" />
//         <Text>Loading data...</Text>
//       </View>
//     );
//   }

//   if (error) {
//     return (
//       <View style={[styles.container, styles.center]}>
//         <Text>Error loading data. Please try again later.</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       {/* Salon Header */}
//       <View style={styles.header}>
//         <View style={styles.headerTextContainer}>
//           <Text style={styles.salonName}>{salonName}</Text>
//           <Text style={styles.salonLocation}>{city}</Text>
//         </View>
//         <View style={styles.headerIconsContainer}>
//           <TouchableOpacity
//             onPress={() => {
//               const lat = 28.6139;
//               const lng = 77.2090;
//               const url = `https://www.google.com/maps/search/?api=1&query=${SalonLatitude},${SalonLongitude}`;
//               Linking.openURL(url).catch(err => Alert.alert("Error", "Could not open maps"));
//             }}
//             style={styles.iconButton}
//           >
//             <FontAwesome name="map-marker" size={24} color="#ff0000ff" />
//           </TouchableOpacity>

//           <TouchableOpacity
//             onPress={() => {
//               const url = `https://wa.me/${phoneNumber}`;
//               Linking.openURL(url).catch(err => Alert.alert("Error", "WhatsApp is not installed"));
//             }}
//             style={styles.iconButton}
//           >
//             <FontAwesome name="whatsapp" size={24} color="#25D366" />
//           </TouchableOpacity>

//           <TouchableOpacity onPress={makeCall} style={styles.iconButton}>
//             <FontAwesome name="phone" size={24} color="#000000ff" />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Gender Tabs */}
//       <View style={styles.tabsWrapper}>
//         <FlatList
//           horizontal
//           data={['Male', 'Female']}
//           keyExtractor={(item) => item}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={[
//                 styles.tab,
//                 activeTab === item && styles.activeTab
//               ]}
//               onPress={() => setActiveTab(item)}
//             >
//               <Text style={[
//                 styles.tabText,
//                 activeTab === item && styles.activeTabText
//               ]}>
//                 {item}
//               </Text>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={styles.tabContainer}
//           showsHorizontalScrollIndicator={false}
//         />
//       </View>

//       {/* Service Category Tabs */}
//       <View style={styles.tabsWrapper}>
//         <FlatList
//           horizontal
//           data={categories}
//           keyExtractor={(item) => item.id.toString()}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={[
//                 styles.categoryTab,
//                 selectedCategory === item.name && styles.activeCategoryTab
//               ]}
//               onPress={() => setSelectedCategory(item.name)}
//             >
//               <Text style={[
//                 styles.categoryTabText,
//                 selectedCategory === item.name && styles.activeCategoryTabText
//               ]}>
//                 {item.name}
//               </Text>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={styles.tabContainer}
//           showsHorizontalScrollIndicator={false}
//         />
//       </View>

//       {/* Services List */}
//       <ScrollView>
//         {/* Selected Services Summary */}
//         {selectedServices.length > 0 && (
//           <View style={styles.selectedServicesSummary}>
//             <Text style={styles.summaryTitle}>Your Selected Services</Text>
//             {selectedServices.map(service => (
//               <View key={service.id} style={styles.selectedServiceItem}>
//                 <FontAwesome
//                   name="check-circle"
//                   size={16}
//                   color="#4CAF50"
//                   style={styles.serviceCheckIcon}
//                 />
//                 <View style={styles.serviceDetails}>
//                   <Text style={styles.selectedServiceName}>{service.name}</Text>
//                   <Text style={styles.selectedServiceDetails}>
//                     {service.duration} • {service.price}
//                   </Text>
//                 </View>
//                 <TouchableOpacity
//                   onPress={() => handleServiceSelect(service)}
//                   style={styles.removeServiceBtn}
//                 >
//                   <FontAwesome name="times" size={16} color="#2F4EAA" />
//                 </TouchableOpacity>
//               </View>
//             ))}
//             <View style={styles.totalsContainer}>
//               <Text style={styles.totalText}>Total: ~{totalDuration} mins • ₹{totalPrice}</Text>
//             </View>
//           </View>
//         )}

//         {/* Services for Selected Category */}
//         {selectedCategory && servicesByCategory[selectedCategory] && (
//           <View style={styles.servicesContainer}>
//             {servicesByCategory[selectedCategory].map(service => (
//               <TouchableOpacity
//                 key={service.id}
//                 style={[
//                   styles.serviceCard,
//                   isServiceSelected(service) && styles.selectedServiceCard
//                 ]}
//                 onPress={() => handleServiceSelect(service)}
//               >
//                 <View style={styles.serviceInfo}>
//                   <Text style={styles.serviceName}>{service.name}</Text>
//                   <View style={styles.serviceMeta}>
//                     <Text style={styles.serviceDuration}>{service.duration}</Text>
//                     <Text style={styles.servicePrice}>{service.price}</Text>
//                   </View>
//                 </View>
//                 <FontAwesome
//                   name={isServiceSelected(service) ? 'check-circle' : 'plus-circle'}
//                   size={20}
//                   color={isServiceSelected(service) ? "#4CAF50" : "#2F4EAA"}
//                 />
//               </TouchableOpacity>
//             ))}
//           </View>
//         )}

//         {/* Booking Section */}
//         {selectedServices.length > 0 && (
//           <View style={styles.bookingSection}>
//             {/* Date Selection */}
//             <Text style={styles.sectionTitle}>Select Date</Text>
//             <TouchableOpacity
//               style={styles.dateSelector}
//               onPress={() => setShowCalendar(!showCalendar)}
//             >
//               <FontAwesome name="calendar" size={20} color="#2F4EAA" />
//               <Text style={styles.dateText}>
//                 {new Date(selectedDate).toLocaleDateString('en-US', {
//                   weekday: 'long',
//                   month: 'long',
//                   day: 'numeric'
//                 })}
//               </Text>
//             </TouchableOpacity>

//             {showCalendar && (
//               <View style={styles.calendarContainer}>
//                 <Calendar
//                   current={selectedDate}
//                   minDate={new Date().toISOString().split('T')[0]}
//                   onDayPress={handleDateSelect}
//                   markedDates={markedDates}
//                   theme={{
//                     selectedDayBackgroundColor: '#2F4EAA',
//                     todayTextColor: '#2F4EAA',
//                     arrowColor: '#2F4EAA',
//                   }}
//                 />
//               </View>
//             )}

//             {/* Stylist Selection */}
//             <Text style={styles.sectionTitle}>Preferred Stylist</Text>
//             <FlatList
//               horizontal
//               data={stylists}
//               keyExtractor={(item) => item.id.toString()}
//               renderItem={({ item: stylist }) => (
//                 <TouchableOpacity
//                   style={[
//                     styles.stylistCard,
//                     selectedStylist?.id === stylist.id && styles.selectedStylistCard
//                   ]}
//                   onPress={() => handleStylistSelect(stylist)}
//                 >
//                   {renderStylistImage(stylist)}
//                   <Text style={styles.stylistName}>{stylist.name}</Text>
//                   <Text style={styles.stylistSpecialty}>{stylist.specialty}</Text>
//                   <Text style={styles.stylistRating}>★ {stylist.rating}</Text>
//                 </TouchableOpacity>
//               )}
//               contentContainerStyle={styles.stylistContainer}
//               showsHorizontalScrollIndicator={false}
//             />

//             {/* Time Slots */}
//             <Text style={styles.sectionTitle}>Available Time Slots</Text>
//             {loadingSlots ? (
//               <ActivityIndicator size="small" color="#2F4EAA" />
//             ) : (
//               <View style={styles.timeSlotsGrid}>
//                 {timeSlotsFromCScreen1.map((time, index) => {
//                   const isPastTime = isTimeSlotInPast(time);
//                   const isBooked = !availableSlots.includes(time);
//                   const isDisabled = isPastTime || isBooked;
                  
//                   return (
//                     <TouchableOpacity
//                       key={index}
//                       style={[
//                         styles.timeSlot,
//                         selectedTime === time && styles.selectedTimeSlot,
//                         isDisabled && styles.unavailableTimeSlot
//                       ]}
//                       onPress={() => !isDisabled && handleTimeSelect(time)}
//                       disabled={isDisabled}
//                     >
//                       <Text style={[
//                         styles.timeSlotText,
//                         selectedTime === time && styles.selectedTimeSlotText,
//                         isDisabled && { color: '#bbb' }
//                       ]}>
//                         {formatTime(time)}
//                       </Text>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             )}

//             {/* Review Booking Button */}
//             {selectedTime && (
//               <TouchableOpacity
//                 style={styles.bookButton}
//                 onPress={handleReviewBooking}
//               >
//                 <Text style={styles.bookButtonText}>
//                   Review Booking
//                 </Text>
//                 <Text style={styles.bookButtonSubtext}>
//                   {selectedServices.length} service{selectedServices.length > 1 ? 's' : ''} selected
//                 </Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         )}
//       </ScrollView>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#e9ecf0ff',
//   },
//   center: {
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 15,
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   headerTextContainer: {
//     flex: 1,
//   },
//   salonName: {
//     fontSize: 20,
//     fontFamily: 'Inter_600SemiBold',
//     color: '#333',
//   },
//   salonLocation: {
//     fontSize: 14,
//     color: '#666',
//     marginTop: 5,
//     fontFamily: 'Inter_400Regular', 
//   },
//   headerIconsContainer: {
//     flexDirection: 'row',
//     gap: 10,
//   },
//   iconButton: {
//     marginLeft: 15,
//   },
//   tabsWrapper: {
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   tabContainer: {
//     paddingHorizontal: 15,
//   },
//   tab: {
//     paddingVertical: 12,
//     paddingHorizontal: 20,
//     marginRight: 10,
//   },
//   activeTab: {
//     borderBottomWidth: 2,
//     borderBottomColor: '#2F4EAA',
//   },
//   tabText: {
//     fontSize: 16,
//     color: '#666',
//     fontFamily: 'Inter_400Regular',
//   },
//   activeTabText: {
//     color: '#2F4EAA',
//     fontFamily: 'Inter_600SemiBold',
//   },
//   categoryTab: {
//     paddingVertical: 10,
//     paddingHorizontal: 15,
//     marginRight: 10,
//     borderRadius: 20,
//     backgroundColor: '#f5f5f5',
//   },
//   activeCategoryTab: {
//     backgroundColor: '#2F4EAA',
//   },
//   categoryTabText: {
//     fontSize: 14,
//     color: '#666',
//     fontFamily: 'Inter_500Medium',
//   },
//   activeCategoryTabText: {
//     color: '#fff',
//   },
//   selectedServicesSummary: {
//     padding: 15,
//     backgroundColor: '#f9f9f9',
//     margin: 15,
//     borderRadius: 10,
//   },
//   summaryTitle: {
//     fontSize: 20,
//     fontFamily: 'Inter_600SemiBold',
//     marginBottom: 10,
//     color: '#333',
//   },
//   selectedServiceItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//     fontFamily: 'Inter_600SemiBold',
//   },
//   serviceCheckIcon: {
//     marginRight: 10,
//   },
//   serviceDetails: {
//     flex: 1,
//   },
//   selectedServiceName: {
//     fontSize: 18,
//     fontFamily: 'Inter_500Medium',
//   },
//   selectedServiceDetails: {
//     fontSize: 12,
//     color: '#666',
//     fontFamily: 'Inter_400Regular',
//   },
//   removeServiceBtn: {
//     padding: 5,
//   },
//   totalsContainer: {
//     marginTop: 10,
//     paddingTop: 10,
//     borderTopWidth: 1,
//     borderTopColor: '#eee',
//   },
//   totalText: {
//     fontSize: 14,
//     fontFamily: 'Inter_600SemiBold',
//     color: '#333',
//   },
//   servicesContainer: {
//     paddingHorizontal: 15,
//     marginTop: 10,
//   },
//   sectionTitle: {
//     fontSize: 20,
//     fontFamily: 'Inter_600SemiBold',
//     marginVertical: 15,
//     marginHorizontal: 15,
//     color: '#333',
//   },
//   serviceCard: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 15,
//     marginBottom: 10,
//     backgroundColor: '#f9f9f9',
//     borderRadius: 10,
//   },
//   selectedServiceCard: {
//     backgroundColor: '#f0f7ff',
//     borderWidth: 1,
//     borderColor: '#d0e3ff',
//   },
//   serviceInfo: {
//     flex: 1,
//   },
//   serviceName: {
//     fontSize: 14,
//     color: '#333',
//     marginBottom: 5,
//     fontFamily: 'Inter_500Medium', 
//   },
//   serviceMeta: {
//     flexDirection: 'row',
//   },
//   serviceDuration: {
//     fontSize: 12,
//     color: '#666',
//     marginRight: 15,
//     fontFamily: 'Inter_400Regular', 
//   },
//   servicePrice: {
//     fontSize: 12,
//     color: '#666',
//     fontFamily: 'Inter_400Regular', 
//   },
//   bookingSection: {
//     paddingHorizontal: 15,
//     marginTop: 20,
//   },
//   dateSelector: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 15,
//     backgroundColor: '#f9f9f9',
//     borderRadius: 10,
//     marginBottom: 15,
//   },
//   dateText: {
//     marginLeft: 10,
//     fontSize: 14,
//     color: '#333',
//     fontFamily: 'Inter_500Medium',
//   },
//   calendarContainer: {
//     marginBottom: 15,
//     borderRadius: 10,
//     overflow: 'hidden',
//   },
//   stylistContainer: {
//     paddingVertical: 10,
//   },
//   stylistCard: {
//     width: 120,
//     padding: 10,
//     marginRight: 15,
//     alignItems: 'center',
//     backgroundColor: '#f9f9f9',
//     borderRadius: 10,
//   },
//   selectedStylistCard: {
//     backgroundColor: '#f0f7ff',
//     borderWidth: 1,
//     borderColor: '#d0e3ff',
//   },
//   stylistImage: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     marginBottom: 10,
//   },
//   defaultIconContainer: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     backgroundColor: '#e0e0e0',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 10,
//   },
//   stylistName: {
//     fontSize: 15,
//     fontFamily: 'Inter_600SemiBold',
//     color: '#333',
//     textAlign: 'center',
//   },
//   stylistSpecialty: {
//     fontSize: 10,
//     color: '#666',
//     textAlign: 'center',
//     fontFamily: 'Inter_400Regular', 
//   },
//   stylistRating: {
//     fontSize: 10,
//     color: '#2F4EAA',
//     textAlign: 'center',
//     marginTop: 5,
//     fontFamily: 'Inter_500Medium',
//   },
//   timeSlotsGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-between',
//     marginBottom: 20,
//   },
//   timeSlot: {
//     width: '30%',
//     padding: 10,
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 5,
//     alignItems: 'center',
//     justifyContent: 'center',
//     height: 40,
//   },
//   timeSlotText: {
//     fontSize: 12,
//     color: '#333',
//     fontFamily: 'Inter_500Medium',
//   },
//   selectedTimeSlot: {
//     backgroundColor: '#2F4EAA',
//     borderColor: '#2F4EAA',
//   },
//   selectedTimeSlotText: {
//     color: '#fff',
//     fontFamily: 'Inter_600SemiBold', 
//   },
//   unavailableTimeSlot: {
//     backgroundColor: '#f0f0f0',
//     borderColor: '#ddd',
//   },
//   bookedText: {
//     color: 'red',
//     fontSize: 12,
//     fontFamily: 'Inter_600SemiBold',
//   },
//   pastTimeText: {
//     color: '#999',
//     fontSize: 12,
//     fontFamily: 'Inter_600SemiBold', 
//   },
//   bookButton: {
//     backgroundColor: '#2F4EAA',
//     padding: 15,
//     borderRadius: 10,
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   bookButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontFamily: 'Inter_600SemiBold',
//   },
//   bookButtonSubtext: {
//     color: '#fff',
//     fontSize: 12,
//     marginTop: 5,
//     fontFamily: 'Inter_400Regular',
//   },
// });

// export default SalonServices;

// import React, { useState, useEffect } from 'react';
// import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet, ScrollView, Alert, Linking, ActivityIndicator } from 'react-native';
// import FontAwesome from 'react-native-vector-icons/FontAwesome';
// import { Calendar } from 'react-native-calendars';
// import axios from 'axios';
// import { useAuth } from '../../Context/AuthContext';

// const SalonServices = ({ route, navigation }) => {
//   const { salonId, salonName, city, SalonPhoneNumber, SalonLatitude, SalonLongitude, salonStatus  } = route.params;
//   const { customer, logout  } = useAuth();
//   const customerId = customer?.data?.customer_id;
//   const [activeTab, setActiveTab] = useState('Male');
//   const [selectedServices, setSelectedServices] = useState([]);
//   const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
//   const [markedDates, setMarkedDates] = useState({});
//   const [showCalendar, setShowCalendar] = useState(false);
//   const [selectedStylist, setSelectedStylist] = useState(null);
//   const [selectedTime, setSelectedTime] = useState(null);
//   const [servicesData, setServicesData] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [stylists, setStylists] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [timeSlots, setTimeSlots] = useState([]);
//   const [availableSlots, setAvailableSlots] = useState([]);
//   const [loadingSlots, setLoadingSlots] = useState(false);
//   const phoneNumber = SalonPhoneNumber;

//   // Base URL for constructing full image URLs
//   const BASE_URL = 'https://yaslaservice.com:81';

//   // Use the same time slots as in CScreen1.js
//   const timeSlotsFromCScreen1 = [
//     "07:00 AM", "07:30 AM", "08:00 AM", "08:30 AM", "09:00 AM", "09:30 AM",
//     "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
//     "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
//     "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM",
//     "07:00 PM", "07:30 PM", "08:00 PM", "08:30 PM", "09:00 PM", "09:30 PM"
//   ];

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         setLoading(true);
        
//         // Check if salon is offline - don't fetch data if offline
//         if (salonStatus === "Offline") {
//           console.log('Salon is offline, skipping data fetch');
//           setServicesData([]);
//           setCategories([]);
//           setStylists([]);
//           setLoading(false);
//           return;
//         }


//         // Fetch services for the salon and gender
//         const servicesResponse = await axios.get(
//           `https://yaslaservice.com:81/salon/${salonId}/services/${activeTab.toLowerCase()}/`
//         );

//         // Process services data
//         const services = servicesResponse.data || [];
//         setServicesData(services);

//         // Extract unique categories
//         const uniqueCategories = [...new Set(services.map(service => service.category_name))];
//         setCategories(uniqueCategories.map((category, index) => ({
//           id: index + 1,
//           name: category || 'Other Services'
//         })));

//         // Select the first category by default
//         if (uniqueCategories.length > 0) {
//           setSelectedCategory(uniqueCategories[0] || 'Other Services');
//         }

//         // Fetch stylists for this salon
//         // const usersResponse = await axios.get('https://yaslaservice.com:81/users/');
//         // const allUsers = usersResponse.data.data || [];

//         // const salonStylists = allUsers.filter(user =>
//         //   user.user_role === 'Stylist' && user.salon == salonId
//         // ).map(stylist => ({
//         //   id: stylist.id,
//         //   name: stylist.full_name,
//         //   specialty: stylist.user_role,
//         //   rating: '4.5',
//         //   profile_image: stylist.profile_image ? `${BASE_URL}${stylist.profile_image}` : null
//         // }));
// // Fetch stylists for this salon
// const usersResponse = await axios.get('https://yaslaservice.com:81/users/');
// const allUsers = usersResponse.data.data || [];

// // UPDATED: Include both 'Stylist' and 'Stylist/Admin' roles
// const salonStylists = allUsers.filter(user =>
//   (user.user_role === 'Stylist' || user.user_role === 'Stylist/Admin') && user.salon == salonId && 
//   user.status === 'Active'
// ).map(stylist => ({
//   id: stylist.id,
//   name: stylist.full_name,
//   specialty: stylist.user_role,
//   rating: '4.5',
//   profile_image: stylist.profile_image ? `${BASE_URL}${stylist.profile_image}` : null
// }));

// console.log('👨‍💼 Stylists found:', {
//   total: salonStylists.length,
//   byRole: salonStylists.reduce((acc, stylist) => {
//     acc[stylist.specialty] = (acc[stylist.specialty] || 0) + 1;
//     return acc;
//   }, {})
// });


//         setStylists(salonStylists);
//         setLoading(false);
//       } catch (err) {
//         console.error('Error fetching data:', err);
//         setError(err);
//         setLoading(false);
//         Alert.alert("Error", "Failed to load data from server.");
//       }
//     };
//       // Only fetch if salon is online
//     if (salonStatus !== "Offline") {
//       fetchData();
//     }

//     fetchData();
//   },  [salonId, activeTab, salonStatus]);

// useEffect(() => {
//   const fetchAvailableSlots = async () => {
//     if (!selectedStylist || !selectedDate) {
//       console.log("⏳ Skipping fetch: stylist or date not selected");
//       return;
//     }

//     console.log("🔍 Fetching slots for stylist:", selectedStylist.id, "on date:", selectedDate);

//     setLoadingSlots(true);
//     setSelectedTime(null);

//     try {
//       // Use the time slots from CScreen1.js
//       console.log("📌 Time slots from CScreen1:", timeSlotsFromCScreen1);
//       setTimeSlots(timeSlotsFromCScreen1);

//       // Fetch booked appointments for this stylist on selected date
//       const response = await axios.get(
//         `https://yaslaservice.com:81/appointments/stylist/${selectedStylist.id}/?start_date=${selectedDate}`
//       );

//       console.log("📥 API raw response:", response.data);

//       // ✅ Filter out Cancelled (and optionally Declined) appointments
//       const validAppointments = (response.data || []).filter(
//         appt => appt.status !== "Cancelled" 
//       );

//       console.log("✅ Valid appointments (not Cancelled/Declined):", JSON.stringify(validAppointments, null, 2));

//       // Process booked appointments
//       const unavailableSlots = processBookedSlots(validAppointments);
//       console.log("⛔ Unavailable slots:", unavailableSlots);

//       // Filter out unavailable slots
//       const available = timeSlotsFromCScreen1.filter(
//         slot => !unavailableSlots.includes(slot)
//       );
//       console.log("✅ Available slots after filtering:", available);

//       setAvailableSlots(available);
//     } catch (error) {
//       console.error("❌ Error fetching time slots:", error);
//       Alert.alert("Error", "Failed to load available time slots");
//       setAvailableSlots([]);
//     } finally {
//       setLoadingSlots(false);
//       console.log("✅ Finished fetching slots");
//     }
//   };

//   fetchAvailableSlots();
// }, [selectedStylist, selectedDate]);

//   const processBookedSlots = (appointments) => {
//     const bookedSlots = [];
    
//     appointments.forEach(appointment => {
//       const startTime = new Date(appointment.start_datetime);
//       const endTime = new Date(appointment.end_datetime);
      
//       // Convert to 12-hour format with AM/PM
//       let currentTime = new Date(startTime);
      
//       while (currentTime < endTime) {
//         const hours = currentTime.getHours();
//         const minutes = currentTime.getMinutes();
//         const ampm = hours >= 12 ? 'PM' : 'AM';
//         const displayHours = hours % 12 || 12;
//         const timeStr = `${displayHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;
        
//         bookedSlots.push(timeStr);
//         currentTime = new Date(currentTime.getTime() + 30 * 60000); // Add 30 minutes
//       }
//     });
    
//     return bookedSlots;
//   };

//   // Check if salon is offline - show message if offline
// useEffect(() => {
//   if (salonStatus === "Offline") {
//     Alert.alert(
//       "Salon Offline",
//       "This salon is currently offline. Please choose another salon.",
//       [
//         {
//           text: "OK",
//           onPress: () => navigation.goBack()
//         }
//       ]
//     );
//   }
// }, [salonStatus]);

//   // Function to check if a time slot is in the past (same logic as CScreen1.js)
//   const isTimeSlotInPast = (timeSlot) => {
//     const now = new Date();
//     const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
//     const selectedDay = new Date(selectedDate);
//     selectedDay.setHours(0, 0, 0, 0);

//     // If the selected date is today
//     if (selectedDay.getTime() === today.getTime()) {
//       const [time, modifier] = timeSlot.split(' ');
//       let [hours, minutes] = time.split(':').map(Number);

//       // Convert to 24-hour format
//       if (modifier === 'PM' && hours !== 12) hours += 12;
//       if (modifier === 'AM' && hours === 12) hours = 0;

//       // Create a Date object for the time slot
//       const slotTime = new Date(now);
//       slotTime.setHours(hours, minutes, 0, 0);

//       // Add 9 minutes grace period (same as CScreen1.js)
//       const slotAvailableUntil = new Date(slotTime.getTime() + 9 * 60 * 1000);

//       // Disable only if current time is beyond the grace window
//       return now > slotAvailableUntil;
//     }

//     // If the selected date is before today, disable
//     return selectedDay < today;
//   };

//   const groupServicesByCategory = () => {
//     return servicesData.reduce((acc, service) => {
//       const category = service.category_name || 'Other Services';
//       if (!acc[category]) {
//         acc[category] = [];
//       }

//       const [hours, minutes] = service.completion_time.split(':').map(Number);
//       const totalMinutes = hours * 60 + minutes;
//       acc[category].push({
//         id: service.id,
//         service: service.service,
//         name: service.service_name,
//         duration: `${totalMinutes} mins`,
//         price: `₹${service.cost}`,
//         category: category
//       });
//       return acc;
//     }, {});
//   };

//   const servicesByCategory = groupServicesByCategory();

//   useEffect(() => {
//     const today = new Date().toISOString().split('T')[0];
//     setMarkedDates({
//       [today]: { selected: true, selectedColor: '#2F4EAA' }
//     });
//   }, []);

//   useEffect(() => {
//     setSelectedServices([]);
//     setSelectedStylist(null);
//     setSelectedTime(null);
//     setSelectedCategory(null);
//   }, [activeTab]);

//   const makeCall = () => {
//     const url = `tel:${phoneNumber}`;
//     Linking.canOpenURL(url)
//       .then((supported) => {
//         if (!supported) {
//           Alert.alert('Error', 'Calling not supported on this device');
//         } else {
//           return Linking.openURL(url);
//         }
//       })
//       .catch((err) => console.error('Error:', err));
//   };

//   const handleDateSelect = (day) => {
//     setSelectedDate(day.dateString);
//     setMarkedDates({
//       [day.dateString]: { selected: true, selectedColor: '#2F4EAA' }
//     });
//     setShowCalendar(false);
//   };

//   const handleServiceSelect = (service) => {
//     setSelectedServices(prev => {
//       const isSelected = prev.some(s => s.id === service.id);
//       let updatedServices;

//       if (isSelected) {
//         updatedServices = prev.filter(s => s.id !== service.id);
//       } else {
//         updatedServices = [...prev, service];
//       }

//       return updatedServices;
//     });
//   };

//   const isServiceSelected = (service) => {
//     return selectedServices.some(s => s.id === service.id);
//   };

//   const handleTimeSelect = (time) => {
//     setSelectedTime(time);
//   };

//   const handleStylistSelect = (stylist) => {
//     setSelectedStylist(stylist);
//   };

//   const calculateTotals = () => {
//     return selectedServices.reduce((totals, service) => {
//       const durationMatch = service.duration.match(/(\d+)/);
//       const priceMatch = service.price.match(/(\d+)/);

//       const duration = durationMatch ? parseInt(durationMatch[0]) : 0;
//       const price = priceMatch ? parseInt(priceMatch[0]) : 0;

//       return {
//         totalDuration: totals.totalDuration + duration,
//         totalPrice: totals.totalPrice + price
//       };
//     }, { totalDuration: 0, totalPrice: 0 });
//   };

//   const { totalDuration, totalPrice } = calculateTotals();

//   const convertToISOString = (time12h) => {
//     const [time, modifier] = time12h.split(' ');
//     let [hours, minutes] = time.split(':').map(Number);

//     if (modifier === 'PM' && hours !== 12) hours += 12;
//     if (modifier === 'AM' && hours === 12) hours = 0;

//     const date = new Date(selectedDate);
//     date.setHours(hours);
//     date.setMinutes(minutes);
//     date.setSeconds(0);
//     date.setMilliseconds(0);

//     return date.toISOString();
//   };


//     // ADDED: Guest authentication handler
//   const handleGuestAction = (action) => {
//     if (customer?.isGuest) {
//       Alert.alert(
//         "Login Required",
//         "Please register or login to continue.",
//         [
//           { text: "Cancel", style: "cancel" },
         
//           { 
//             text: "Login", 
//             onPress: async () => {
//               // Logout guest first, then navigate to Login
//               await logout();
//               navigation.navigate('Login');
//             }
//           },
//         ]
//       );
//       return true;
//     }
//     return false;
//   };

//   const handleReviewBooking = () => {
//         if (handleGuestAction('review appointment')) return;

//     if (selectedServices.length === 0) {
//       Alert.alert("Error", "Please select at least one service");
//       return;
//     }
//     if (!selectedTime) {
//       Alert.alert("Error", "Please select a time slot");
//       return;
//     }
//     if (!selectedStylist) {
//       Alert.alert("Error", "Please select a stylist");
//       return;
//     }

//     // Navigate to confirmation screen with all booking details
//     navigation.navigate('ReviewAppointment2', {
//       salonId,
//       salonName,
//       city,
//       customerId,
//       selectedServices,
//       selectedDate,
//       selectedStylist,
//       selectedTime,
//       totalDuration,
//       totalPrice
//     });
//   };

//   const formatTime = (time) => {
//     return time.replace(/\s([AP]M)$/, '$1');
//   };

//   // Function to render stylist image or default icon
//   const renderStylistImage = (stylist) => {
//     if (stylist.profile_image) {
//       return (
//         <Image
//           source={{ uri: stylist.profile_image }}
//           style={styles.stylistImage}
//           onError={(e) => {
//             console.log(`Failed to load image for ${stylist.name}:`, e.nativeEvent.error);
//             console.log('Image URL:', stylist.profile_image);
//           }}
//         />
//       );
//     } else {
//       return (
//         <View style={styles.defaultIconContainer}>
//           <FontAwesome name="user" size={30} color="#666" />
//         </View>
//       );
//     }
//   };

//   if (loading) {
//     return (
//       <View style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0000ff" />
//         <Text>Loading data...</Text>
//       </View>
//     );
//   }

//   if (error) {
//     return (
//       <View style={[styles.container, styles.center]}>
//         <Text>Error loading data. Please try again later.</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       {/* Salon Header */}
//       <View style={styles.header}>
//         <View style={styles.headerTextContainer}>
//           <Text style={styles.salonName}>{salonName}</Text>
//           <Text style={styles.salonLocation}>{city}</Text>
//         </View>
//         <View style={styles.headerIconsContainer}>
//           <TouchableOpacity
//             onPress={() => {
//               const lat = 28.6139;
//               const lng = 77.2090;
//               const url = `https://www.google.com/maps/search/?api=1&query=${SalonLatitude},${SalonLongitude}`;
//               Linking.openURL(url).catch(err => Alert.alert("Error", "Could not open maps"));
//             }}
//             style={styles.iconButton}
//           >
//             <FontAwesome name="map-marker" size={24} color="#ff0000ff" />
//           </TouchableOpacity>

//           <TouchableOpacity
//             onPress={() => {
//               const url = `https://wa.me/${phoneNumber}`;
//               Linking.openURL(url).catch(err => Alert.alert("Error", "WhatsApp is not installed"));
//             }}
//             style={styles.iconButton}
//           >
//             <FontAwesome name="whatsapp" size={24} color="#25D366" />
//           </TouchableOpacity>

//           <TouchableOpacity onPress={makeCall} style={styles.iconButton}>
//             <FontAwesome name="phone" size={24} color="#000000ff" />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Gender Tabs */}
//       <View style={styles.tabsWrapper}>
//         <FlatList
//           horizontal
//           data={['Male', 'Female']}
//           keyExtractor={(item) => item}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={[
//                 styles.tab,
//                 activeTab === item && styles.activeTab
//               ]}
//               onPress={() => setActiveTab(item)}
//             >
//               <Text style={[
//                 styles.tabText,
//                 activeTab === item && styles.activeTabText
//               ]}>
//                 {item}
//               </Text>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={styles.tabContainer}
//           showsHorizontalScrollIndicator={false}
//         />
//       </View>

//       {/* Service Category Tabs */}
//       <View style={styles.tabsWrapper}>
//         <FlatList
//           horizontal
//           data={categories}
//           keyExtractor={(item) => item.id.toString()}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={[
//                 styles.categoryTab,
//                 selectedCategory === item.name && styles.activeCategoryTab
//               ]}
//               onPress={() => setSelectedCategory(item.name)}
//             >
//               <Text style={[
//                 styles.categoryTabText,
//                 selectedCategory === item.name && styles.activeCategoryTabText
//               ]}>
//                 {item.name}
//               </Text>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={styles.tabContainer}
//           showsHorizontalScrollIndicator={false}
//         />
//       </View>

//       {/* Services List */}
//       <ScrollView>
//         {/* Selected Services Summary */}
//         {selectedServices.length > 0 && (
//           <View style={styles.selectedServicesSummary}>
//             <Text style={styles.summaryTitle}>Your Selected Services</Text>
//             {selectedServices.map(service => (
//               <View key={service.id} style={styles.selectedServiceItem}>
//                 <FontAwesome
//                   name="check-circle"
//                   size={16}
//                   color="#4CAF50"
//                   style={styles.serviceCheckIcon}
//                 />
//                 <View style={styles.serviceDetails}>
//                   <Text style={styles.selectedServiceName}>{service.name}</Text>
//                   <Text style={styles.selectedServiceDetails}>
//                     {service.duration} • {service.price}
//                   </Text>
//                 </View>
//                 <TouchableOpacity
//                   onPress={() => handleServiceSelect(service)}
//                   style={styles.removeServiceBtn}
//                 >
//                   <FontAwesome name="times" size={16} color="#2F4EAA" />
//                 </TouchableOpacity>
//               </View>
//             ))}
//             <View style={styles.totalsContainer}>
//               <Text style={styles.totalText}>Total: ~{totalDuration} mins • ₹{totalPrice}</Text>
//             </View>
//           </View>
//         )}

//         {/* Services for Selected Category */}
//         {selectedCategory && servicesByCategory[selectedCategory] && (
//           <View style={styles.servicesContainer}>
//             {servicesByCategory[selectedCategory].map(service => (
//               <TouchableOpacity
//                 key={service.id}
//                 style={[
//                   styles.serviceCard,
//                   isServiceSelected(service) && styles.selectedServiceCard
//                 ]}
//                 onPress={() => handleServiceSelect(service)}
//               >
//                 <View style={styles.serviceInfo}>
//                   <Text style={styles.serviceName}>{service.name}</Text>
//                   <View style={styles.serviceMeta}>
//                     <Text style={styles.serviceDuration}>{service.duration}</Text>
//                     <Text style={styles.servicePrice}>{service.price}</Text>
//                   </View>
//                 </View>
//                 <FontAwesome
//                   name={isServiceSelected(service) ? 'check-circle' : 'plus-circle'}
//                   size={20}
//                   color={isServiceSelected(service) ? "#4CAF50" : "#2F4EAA"}
//                 />
//               </TouchableOpacity>
//             ))}
//           </View>
//         )}

//         {/* Booking Section */}
//         {selectedServices.length > 0 && (
//           <View style={styles.bookingSection}>
//             {/* Date Selection */}
//             <Text style={styles.sectionTitle}>Select Date</Text>
//             <TouchableOpacity
//               style={styles.dateSelector}
//               onPress={() => setShowCalendar(!showCalendar)}
//             >
//               <FontAwesome name="calendar" size={20} color="#2F4EAA" />
//               <Text style={styles.dateText}>
//                 {new Date(selectedDate).toLocaleDateString('en-US', {
//                   weekday: 'long',
//                   month: 'long',
//                   day: 'numeric'
//                 })}
//               </Text>
//             </TouchableOpacity>

//             {showCalendar && (
//               <View style={styles.calendarContainer}>
//                 <Calendar
//                   current={selectedDate}
//                   minDate={new Date().toISOString().split('T')[0]}
//                   onDayPress={handleDateSelect}
//                   markedDates={markedDates}
//                   theme={{
//                     selectedDayBackgroundColor: '#2F4EAA',
//                     todayTextColor: '#2F4EAA',
//                     arrowColor: '#2F4EAA',
//                   }}
//                 />
//               </View>
//             )}

//             {/* Stylist Selection */}
//             <Text style={styles.sectionTitle}>Preferred Stylist</Text>
//             <FlatList
//               horizontal
//               data={stylists}
//               keyExtractor={(item) => item.id.toString()}
//               renderItem={({ item: stylist }) => (
//                 <TouchableOpacity
//                   style={[
//                     styles.stylistCard,
//                     selectedStylist?.id === stylist.id && styles.selectedStylistCard
//                   ]}
//                   onPress={() => handleStylistSelect(stylist)}
//                 >
//                   {renderStylistImage(stylist)}
//                   <Text style={styles.stylistName}>{stylist.name}</Text>
//                   <Text style={styles.stylistSpecialty}>{stylist.specialty}</Text>
//                   <Text style={styles.stylistRating}>★ {stylist.rating}</Text>
//                 </TouchableOpacity>
//               )}
//               contentContainerStyle={styles.stylistContainer}
//               showsHorizontalScrollIndicator={false}
//             />

//             {/* Time Slots */}
//             <Text style={styles.sectionTitle}>Available Time Slots</Text>
//             {loadingSlots ? (
//               <ActivityIndicator size="small" color="#2F4EAA" />
//             ) : (
//               <View style={styles.timeSlotsGrid}>
//                 {timeSlotsFromCScreen1.map((time, index) => {
//                   const isPastTime = isTimeSlotInPast(time);
//                   const isBooked = !availableSlots.includes(time);
//                   const isDisabled = isPastTime || isBooked;
                  
//                   return (
//                     <TouchableOpacity
//                       key={index}
//                       style={[
//                         styles.timeSlot,
//                         selectedTime === time && styles.selectedTimeSlot,
//                         isDisabled && styles.unavailableTimeSlot
//                       ]}
//                       onPress={() => !isDisabled && handleTimeSelect(time)}
//                       disabled={isDisabled}
//                     >
//                       <Text style={[
//                         styles.timeSlotText,
//                         selectedTime === time && styles.selectedTimeSlotText,
//                         isDisabled && { color: '#bbb' }
//                       ]}>
//                         {formatTime(time)}
//                       </Text>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             )}

//             {/* Review Booking Button */}
//             {selectedTime && (
//               <TouchableOpacity
//                 style={styles.bookButton}
//                 onPress={handleReviewBooking}
//               >
//                 <Text style={styles.bookButtonText}>
//                   Review Booking
//                 </Text>
//                 <Text style={styles.bookButtonSubtext}>
//                   {selectedServices.length} service{selectedServices.length > 1 ? 's' : ''} selected
//                 </Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         )}
//       </ScrollView>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#e9ecf0ff',
//   },
//   center: {
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 15,
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   headerTextContainer: {
//     flex: 1,
//   },
//   salonName: {
//     fontSize: 20,
//     fontFamily: 'Inter_600SemiBold',
//     color: '#333',
//   },
//   salonLocation: {
//     fontSize: 14,
//     color: '#666',
//     marginTop: 5,
//     fontFamily: 'Inter_400Regular', 
//   },
//   headerIconsContainer: {
//     flexDirection: 'row',
//     gap: 10,
//   },
//   iconButton: {
//     marginLeft: 15,
//   },
//   tabsWrapper: {
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   tabContainer: {
//     paddingHorizontal: 15,
//   },
//   tab: {
//     paddingVertical: 12,
//     paddingHorizontal: 20,
//     marginRight: 10,
//   },
//   activeTab: {
//     borderBottomWidth: 2,
//     borderBottomColor: '#2F4EAA',
//   },
//   tabText: {
//     fontSize: 16,
//     color: '#666',
//     fontFamily: 'Inter_400Regular',
//   },
//   activeTabText: {
//     color: '#2F4EAA',
//     fontFamily: 'Inter_600SemiBold',
//   },
//   categoryTab: {
//     paddingVertical: 10,
//     paddingHorizontal: 15,
//     marginRight: 10,
//     borderRadius: 20,
//     backgroundColor: '#f5f5f5',
//   },
//   activeCategoryTab: {
//     backgroundColor: '#2F4EAA',
//   },
//   categoryTabText: {
//     fontSize: 14,
//     color: '#666',
//     fontFamily: 'Inter_500Medium',
//   },
//   activeCategoryTabText: {
//     color: '#fff',
//   },
//   selectedServicesSummary: {
//     padding: 15,
//     backgroundColor: '#f9f9f9',
//     margin: 15,
//     borderRadius: 10,
//   },
//   summaryTitle: {
//     fontSize: 20,
//     fontFamily: 'Inter_600SemiBold',
//     marginBottom: 10,
//     color: '#333',
//   },
//   selectedServiceItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//     fontFamily: 'Inter_600SemiBold',
//   },
//   serviceCheckIcon: {
//     marginRight: 10,
//   },
//   serviceDetails: {
//     flex: 1,
//   },
//   selectedServiceName: {
//     fontSize: 18,
//     fontFamily: 'Inter_500Medium',
//   },
//   selectedServiceDetails: {
//     fontSize: 12,
//     color: '#666',
//     fontFamily: 'Inter_400Regular',
//   },
//   removeServiceBtn: {
//     padding: 5,
//   },
//   totalsContainer: {
//     marginTop: 10,
//     paddingTop: 10,
//     borderTopWidth: 1,
//     borderTopColor: '#eee',
//   },
//   totalText: {
//     fontSize: 14,
//     fontFamily: 'Inter_600SemiBold',
//     color: '#333',
//   },
//   servicesContainer: {
//     paddingHorizontal: 15,
//     marginTop: 10,
//   },
//   sectionTitle: {
//     fontSize: 20,
//     fontFamily: 'Inter_600SemiBold',
//     marginVertical: 15,
//     marginHorizontal: 15,
//     color: '#333',
//   },
//   serviceCard: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 15,
//     marginBottom: 10,
//     backgroundColor: '#f9f9f9',
//     borderRadius: 10,
//   },
//   selectedServiceCard: {
//     backgroundColor: '#f0f7ff',
//     borderWidth: 1,
//     borderColor: '#d0e3ff',
//   },
//   serviceInfo: {
//     flex: 1,
//   },
//   serviceName: {
//     fontSize: 14,
//     color: '#333',
//     marginBottom: 5,
//     fontFamily: 'Inter_500Medium', 
//   },
//   serviceMeta: {
//     flexDirection: 'row',
//   },
//   serviceDuration: {
//     fontSize: 12,
//     color: '#666',
//     marginRight: 15,
//     fontFamily: 'Inter_400Regular', 
//   },
//   servicePrice: {
//     fontSize: 12,
//     color: '#666',
//     fontFamily: 'Inter_400Regular', 
//   },
//   bookingSection: {
//     paddingHorizontal: 15,
//     marginTop: 20,
//   },
//   dateSelector: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 15,
//     backgroundColor: '#f9f9f9',
//     borderRadius: 10,
//     marginBottom: 15,
//   },
//   dateText: {
//     marginLeft: 10,
//     fontSize: 14,
//     color: '#333',
//     fontFamily: 'Inter_500Medium',
//   },
//   calendarContainer: {
//     marginBottom: 15,
//     borderRadius: 10,
//     overflow: 'hidden',
//   },
//   stylistContainer: {
//     paddingVertical: 10,
//   },
//   stylistCard: {
//     width: 120,
//     padding: 10,
//     marginRight: 15,
//     alignItems: 'center',
//     backgroundColor: '#f9f9f9',
//     borderRadius: 10,
//   },
//   selectedStylistCard: {
//     backgroundColor: '#f0f7ff',
//     borderWidth: 1,
//     borderColor: '#d0e3ff',
//   },
//   stylistImage: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     marginBottom: 10,
//   },
//   defaultIconContainer: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     backgroundColor: '#e0e0e0',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 10,
//   },
//   stylistName: {
//     fontSize: 15,
//     fontFamily: 'Inter_600SemiBold',
//     color: '#333',
//     textAlign: 'center',
//   },
//   stylistSpecialty: {
//     fontSize: 10,
//     color: '#666',
//     textAlign: 'center',
//     fontFamily: 'Inter_400Regular', 
//   },
//   stylistRating: {
//     fontSize: 10,
//     color: '#2F4EAA',
//     textAlign: 'center',
//     marginTop: 5,
//     fontFamily: 'Inter_500Medium',
//   },
//   timeSlotsGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-between',
//     marginBottom: 20,
//   },
//   timeSlot: {
//     width: '30%',
//     padding: 10,
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 5,
//     alignItems: 'center',
//     justifyContent: 'center',
//     height: 40,
//   },
//   timeSlotText: {
//     fontSize: 12,
//     color: '#333',
//     fontFamily: 'Inter_500Medium',
//   },
//   selectedTimeSlot: {
//     backgroundColor: '#2F4EAA',
//     borderColor: '#2F4EAA',
//   },
//   selectedTimeSlotText: {
//     color: '#fff',
//     fontFamily: 'Inter_600SemiBold', 
//   },
//   unavailableTimeSlot: {
//     backgroundColor: '#f0f0f0',
//     borderColor: '#ddd',
//   },
//   bookedText: {
//     color: 'red',
//     fontSize: 12,
//     fontFamily: 'Inter_600SemiBold',
//   },
//   pastTimeText: {
//     color: '#999',
//     fontSize: 12,
//     fontFamily: 'Inter_600SemiBold', 
//   },
//   bookButton: {
//     backgroundColor: '#2F4EAA',
//     padding: 15,
//     borderRadius: 10,
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   bookButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontFamily: 'Inter_600SemiBold',
//   },
//   bookButtonSubtext: {
//     color: '#fff',
//     fontSize: 12,
//     marginTop: 5,
//     fontFamily: 'Inter_400Regular',
//   },
// });

// export default SalonServices;

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet, ScrollView, Alert, Linking, ActivityIndicator } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { Calendar } from 'react-native-calendars';
import axios from 'axios';
import { useAuth } from '../../Context/AuthContext';

const SalonServices = ({ route, navigation }) => {
  const { salonId, salonName, city, SalonPhoneNumber, SalonLatitude, SalonLongitude, salonStatus } = route.params;
  const { customer, logout } = useAuth();
  const customerId = customer?.data?.customer_id;
  const [activeTab, setActiveTab] = useState('Male');
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [markedDates, setMarkedDates] = useState({});
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedStylist, setSelectedStylist] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [servicesData, setServicesData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stylists, setStylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [timeSlots, setTimeSlots] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [unavailableSlots, setUnavailableSlots] = useState([]);
  const phoneNumber = SalonPhoneNumber;

  // Base URL for constructing full image URLs
  const BASE_URL = 'https://yaslaservice.com:81';

  // Time slots - each slot is 30 minutes
  const timeSlotsFromCScreen1 = [
    "07:00 AM", "07:30 AM", "08:00 AM", "08:30 AM", "09:00 AM", "09:30 AM",
    "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
    "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
    "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM",
    "07:00 PM", "07:30 PM", "08:00 PM", "08:30 PM", "09:00 PM", "09:30 PM"
  ];

  // ==================== FIXED: Parse ANY duration from vendor ====================
  const parseDurationFromVendor = (durationInput) => {
    if (!durationInput) {
      console.log("⚠️ No duration provided, defaulting to 30 mins");
      return 30; // Default fallback
    }

    // Convert to string for parsing
    const durationStr = String(durationInput);
    console.log("🕒 Parsing duration input:", durationStr);

    // Case 1: Already in minutes format "45 mins", "60 minutes"
    const minsMatch = durationStr.match(/(\d+)\s*(?:mins?|minutes?)/i);
    if (minsMatch) {
      const minutes = parseInt(minsMatch[1]);
      console.log(`✅ Parsed as minutes: ${minutes} mins`);
      return minutes;
    }

    // Case 2: Time format "01:30:00" or "1:30" (HH:MM:SS or HH:MM)
    if (durationStr.includes(':')) {
      const parts = durationStr.split(':').map(part => parseInt(part) || 0);
      
      if (parts.length >= 2) {
        let totalMinutes = 0;
        
        // If format is "HH:MM:SS" or "HH:MM"
        if (parts.length >= 2) {
          totalMinutes = (parts[0] * 60) + (parts[1] || 0); // Hours to minutes + minutes
        }
        
        console.log(`✅ Parsed time format ${durationStr}: ${totalMinutes} mins`);
        return totalMinutes;
      }
    }

    // Case 3: Plain number "45", "90"
    const numMatch = durationStr.match(/^(\d+)$/);
    if (numMatch) {
      const num = parseInt(numMatch[1]);
      // If number is less than 200, assume minutes
      const minutes = (num < 200) ? num : Math.floor(num / 60);
      console.log(`✅ Parsed as number ${num}: ${minutes} mins`);
      return minutes;
    }

    // Case 4: Hours format "1.5 hours", "2 hours"
    const hoursMatch = durationStr.match(/(\d+(?:\.\d+)?)\s*hours?/i);
    if (hoursMatch) {
      const hours = parseFloat(hoursMatch[1]);
      const minutes = Math.round(hours * 60);
      console.log(`✅ Parsed as hours ${hours}: ${minutes} mins`);
      return minutes;
    }

    console.warn("⚠️ Could not parse duration, defaulting to 30 mins:", durationInput);
    return 30;
  };

  // ==================== FIXED: Calculate slots needed based on ACTUAL duration ====================
  const calculateSlotsNeededForDuration = (durationMinutes) => {
    // Each time slot = 30 minutes
    // ALWAYS ROUND UP to ensure vendor has enough time
    // Examples:
    // 30 mins → 1 slot
    // 40 mins → 2 slots (40 ÷ 30 = 1.33 → ceil to 2)
    // 45 mins → 2 slots (45 ÷ 30 = 1.5 → ceil to 2)
    // 60 mins → 2 slots
    // 90 mins → 3 slots
    // 135 mins → 5 slots (135 ÷ 30 = 4.5 → ceil to 5)
    
    const slotsNeeded = Math.ceil(durationMinutes / 30);
    console.log(`📊 ${durationMinutes} mins → ${slotsNeeded} slot(s) needed`);
    return slotsNeeded;
  };

  // ==================== FIXED: Get total slots needed for selected services ====================
  const getTotalSlotsNeeded = () => {
    if (selectedServices.length === 0) return 0;
    
    const totalMinutes = selectedServices.reduce((total, service) => {
      const serviceDuration = service.durationMinutes || parseDurationFromVendor(service.duration);
      return total + serviceDuration;
    }, 0);
    
    return calculateSlotsNeededForDuration(totalMinutes);
  };

  // ==================== FIXED: Get duration info with accurate slot calculation ====================
  const getDurationInfo = () => {
    if (selectedServices.length === 0) return "No services selected";
    
    const totalMinutes = selectedServices.reduce((total, service) => {
      const serviceDuration = service.durationMinutes || parseDurationFromVendor(service.duration);
      return total + serviceDuration;
    }, 0);
    
    const slotsNeeded = getTotalSlotsNeeded();
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    let durationText = '';
    if (hours > 0) {
      durationText = `${hours} hour${hours > 1 ? 's' : ''}`;
      if (minutes > 0) durationText += ` ${minutes} min`;
    } else {
      durationText = `${minutes} min`;
    }
    
    return `${durationText} (${slotsNeeded} slot${slotsNeeded > 1 ? 's' : ''})`;
  };

  // ==================== FIXED: Check if time slot can accommodate service duration ====================
  const canTimeSlotAccommodateDuration = (startTime, bookedSlots) => {
    const startIndex = timeSlotsFromCScreen1.indexOf(startTime);
    
    if (startIndex === -1) {
      console.log(`❌ Start time "${startTime}" not found`);
      return false;
    }
    
    const slotsNeeded = getTotalSlotsNeeded();
    
    // Check 1: Enough time before end of day?
    if (startIndex + slotsNeeded > timeSlotsFromCScreen1.length) {
      console.log(`❌ ${startTime}: Not enough time before closing (needs ${slotsNeeded} slots)`);
      return false;
    }
    
    // Check 2: All required slots available?
    for (let i = 0; i < slotsNeeded; i++) {
      const slotIndex = startIndex + i;
      const currentSlot = timeSlotsFromCScreen1[slotIndex];
      
      // Check if slot is booked
      if (bookedSlots.includes(currentSlot)) {
        console.log(`❌ ${startTime}: Slot ${currentSlot} is booked`);
        return false;
      }
      
      // Check if slot is in the past
      if (isTimeSlotInPast(currentSlot)) {
        console.log(`❌ ${startTime}: Slot ${currentSlot} is in past`);
        return false;
      }
    }
    
    console.log(`✅ ${startTime}: Can accommodate (${slotsNeeded} slots)`);
    return true;
  };

  // ==================== OLD FUNCTION: Keep for backward compatibility ====================
  const checkConsecutiveSlotAvailability = (bookedSlots, startTime, serviceCount) => {
    return canTimeSlotAccommodateDuration(startTime, bookedSlots);
  };

  // ==================== FIXED: Calculate total duration in minutes ====================
  const calculateTotalDurationMinutes = () => {
    return selectedServices.reduce((total, service) => {
      const serviceDuration = service.durationMinutes || parseDurationFromVendor(service.duration);
      return total + serviceDuration;
    }, 0);
  };

  // ==================== OLD FUNCTION: Keep for backward compatibility ====================
  const totalSlotsNeeded = () => {
    return getTotalSlotsNeeded();
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Check if salon is offline - don't fetch data if offline
        if (salonStatus === "Offline") {
          console.log('Salon is offline, skipping data fetch');
          setServicesData([]);
          setCategories([]);
          setStylists([]);
          setLoading(false);
          return;
        }

        // Fetch services for the salon and gender
        const servicesResponse = await axios.get(
          `https://yaslaservice.com:81/salon/${salonId}/services/${activeTab.toLowerCase()}/`
        );

        // Process services data
        const services = servicesResponse.data || [];
        setServicesData(services);

        // Extract unique categories
        const uniqueCategories = [...new Set(services.map(service => service.category_name))];
        setCategories(uniqueCategories.map((category, index) => ({
          id: index + 1,
          name: category || 'Other Services'
        })));

        // Select the first category by default
        if (uniqueCategories.length > 0) {
          setSelectedCategory(uniqueCategories[0] || 'Other Services');
        }

        // Fetch stylists for this salon
        const usersResponse = await axios.get('https://yaslaservice.com:81/users/');
        const allUsers = usersResponse.data.data || [];

        // CORRECTED: Filter stylists for this salon with Active status
        const salonStylists = allUsers.filter(user => {
          const isStylist = user.user_role === 'Stylist' || user.user_role === 'Stylist/Admin';
          const belongsToSalon = user.salon == salonId;
          const isActive = user.status === 'Active';
          
          return isStylist && belongsToSalon && isActive;
        }).map(stylist => ({
          id: stylist.id,
          name: stylist.full_name,
          specialty: stylist.user_role,
          rating: '4.5',
          status: stylist.status,
          profile_image: stylist.profile_image ? `${BASE_URL}${stylist.profile_image}` : null
        }));

        console.log('👨‍💼 Stylists found (Active only):', {
          total: salonStylists.length,
          details: salonStylists.map(s => ({
            id: s.id,
            name: s.name,
            role: s.specialty,
            status: s.status
          }))
        });

        setStylists(salonStylists);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err);
        setLoading(false);
        Alert.alert("Error", "Failed to load data from server.");
      }
    };

    fetchData();
  }, [salonId, activeTab, salonStatus]);

  useEffect(() => {
    const fetchAvailableSlots = async () => {
      if (!selectedStylist || !selectedDate) {
        console.log("⏳ Skipping fetch: stylist or date not selected");
        return;
      }

      console.log("🔍 Fetching slots for stylist:", selectedStylist.id, "on date:", selectedDate);

      setLoadingSlots(true);
      setSelectedTime(null);

      try {
        // Use the time slots from CScreen1.js
        console.log("📌 Time slots from CScreen1:", timeSlotsFromCScreen1);
        setTimeSlots(timeSlotsFromCScreen1);

        // Fetch booked appointments for this stylist on selected date
        const response = await axios.get(
          `https://yaslaservice.com:81/appointments/stylist/${selectedStylist.id}/?start_date=${selectedDate}`
        );

        console.log("📥 API raw response:", response.data);

        // ✅ Filter out Cancelled (and optionally Declined) appointments
        const validAppointments = (response.data || []).filter(
          appt => appt.status !== "Cancelled"
        );

        console.log("✅ Valid appointments (not Cancelled/Declined):", JSON.stringify(validAppointments, null, 2));

        // Process booked appointments
        const unavailable = processBookedSlots(validAppointments);
        console.log("⛔ Unavailable slots:", unavailable);
        
        // Store unavailable slots for validation
        setUnavailableSlots(unavailable);

        // ==================== FIXED: Filter slots based on ACTUAL service duration ====================
        const available = timeSlotsFromCScreen1.filter(slot => {
          // Check if slot is already booked
          if (unavailable.includes(slot)) return false;
          
          // Check if slot is in the past
          if (isTimeSlotInPast(slot)) return false;
          
          // If services are selected, check if slot can accommodate the duration
          if (selectedServices.length > 0) {
            return canTimeSlotAccommodateDuration(slot, unavailable);
          }
          
          // If no services selected, slot is available
          return true;
        });
        
        console.log("✅ Available slots:", available);
        console.log("📊 Services info:", {
          serviceCount: selectedServices.length,
          totalSlotsNeeded: getTotalSlotsNeeded(),
          totalDuration: getDurationInfo()
        });

        setAvailableSlots(available);
      } catch (error) {
        console.error("❌ Error fetching time slots:", error);
        Alert.alert("Error", "Failed to load available time slots");
        setAvailableSlots([]);
        setUnavailableSlots([]);
      } finally {
        setLoadingSlots(false);
        console.log("✅ Finished fetching slots");
      }
    };

    fetchAvailableSlots();
  }, [selectedStylist, selectedDate, selectedServices]);

  const processBookedSlots = (appointments) => {
    const bookedSlots = [];

    appointments.forEach(appointment => {
      const startTime = new Date(appointment.start_datetime);
      const endTime = new Date(appointment.end_datetime);

      // Convert to 12-hour format with AM/PM
      let currentTime = new Date(startTime);

      while (currentTime < endTime) {
        const hours = currentTime.getHours();
        const minutes = currentTime.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        const timeStr = `${displayHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;

        bookedSlots.push(timeStr);
        currentTime = new Date(currentTime.getTime() + 30 * 60000); // Add 30 minutes
      }
    });

    return bookedSlots;
  };

  // Check if salon is offline - show message if offline
  useEffect(() => {
    if (salonStatus === "Offline") {
      Alert.alert(
        "Salon Offline",
        "This salon is currently offline. Please choose another salon.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack()
          }
        ]
      );
    }
  }, [salonStatus]);

  // Function to check if a time slot is in the past (same logic as CScreen1.js)
  const isTimeSlotInPast = (timeSlot) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const selectedDay = new Date(selectedDate);
    selectedDay.setHours(0, 0, 0, 0);

    // If the selected date is today
    if (selectedDay.getTime() === today.getTime()) {
      const [time, modifier] = timeSlot.split(' ');
      let [hours, minutes] = time.split(':').map(Number);

      // Convert to 24-hour format
      if (modifier === 'PM' && hours !== 12) hours += 12;
      if (modifier === 'AM' && hours === 12) hours = 0;

      // Create a Date object for the time slot
      const slotTime = new Date(now);
      slotTime.setHours(hours, minutes, 0, 0);

      // Add 9 minutes grace period (same as CScreen1.js)
      const slotAvailableUntil = new Date(slotTime.getTime() + 9 * 60 * 1000);

      // Disable only if current time is beyond the grace window
      return now > slotAvailableUntil;
    }

    // If the selected date is before today, disable
    return selectedDay < today;
  };

  const groupServicesByCategory = () => {
    return servicesData.reduce((acc, service) => {
      const category = service.category_name || 'Other Services';
      if (!acc[category]) {
        acc[category] = [];
      }

      // ==================== FIXED: Parse actual duration from completion_time ====================
      const durationMinutes = parseDurationFromVendor(service.completion_time);
      const slotsNeeded = calculateSlotsNeededForDuration(durationMinutes);
      
      acc[category].push({
        id: service.id,
        service: service.service,
        name: service.service_name,
        duration: `${durationMinutes} mins`,
        durationMinutes: durationMinutes, // Store actual minutes
        slotsNeeded: slotsNeeded, // Store slots needed
        price: `₹${service.cost}`,
        category: category
      });
      
      console.log(`📝 Service "${service.service_name}": ${durationMinutes} mins → ${slotsNeeded} slot(s)`);
      
      return acc;
    }, {});
  };

  const servicesByCategory = groupServicesByCategory();

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setMarkedDates({
      [today]: { selected: true, selectedColor: '#2F4EAA' }
    });
  }, []);

  useEffect(() => {
    setSelectedServices([]);
    setSelectedStylist(null);
    setSelectedTime(null);
    setSelectedCategory(null);
  }, [activeTab]);

  const makeCall = () => {
    const url = `tel:${phoneNumber}`;
    Linking.canOpenURL(url)
      .then((supported) => {
        if (!supported) {
          Alert.alert('Error', 'Calling not supported on this device');
        } else {
          return Linking.openURL(url);
        }
      })
      .catch((err) => console.error('Error:', err));
  };

  const handleDateSelect = (day) => {
    setSelectedDate(day.dateString);
    setMarkedDates({
      [day.dateString]: { selected: true, selectedColor: '#2F4EAA' }
    });
    setShowCalendar(false);
  };

  const handleServiceSelect = (service) => {
    console.log(`🔄 Selecting service: ${service.name}`);
    console.log(`📊 Service duration: ${service.duration} (${service.durationMinutes || parseDurationFromVendor(service.duration)} mins)`);
    
    setSelectedServices(prev => {
      const isSelected = prev.some(s => s.id === service.id);
      let updatedServices;

      if (isSelected) {
        updatedServices = prev.filter(s => s.id !== service.id);
        console.log(`❌ Removed service: ${service.name}`);
      } else {
        updatedServices = [...prev, service];
        console.log(`✅ Added service: ${service.name}`);
      }
      
      // Log totals after update
      if (updatedServices.length > 0) {
        const totalMinutes = updatedServices.reduce((total, s) => {
          return total + (s.durationMinutes || parseDurationFromVendor(s.duration));
        }, 0);
        const totalSlots = getTotalSlotsNeeded();
        console.log(`📈 Total: ${totalMinutes} mins, ${totalSlots} slots needed`);
      }
      
      return updatedServices;
    });
  };

  const isServiceSelected = (service) => {
    return selectedServices.some(s => s.id === service.id);
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
  };

  const handleStylistSelect = (stylist) => {
    setSelectedStylist(stylist);
  };

  const calculateTotals = () => {
    return selectedServices.reduce((totals, service) => {
      const duration = service.durationMinutes || parseDurationFromVendor(service.duration);
      const priceMatch = service.price.match(/(\d+)/);
      const price = priceMatch ? parseInt(priceMatch[0]) : 0;

      return {
        totalDuration: totals.totalDuration + duration,
        totalPrice: totals.totalPrice + price
      };
    }, { totalDuration: 0, totalPrice: 0 });
  };

  const { totalDuration, totalPrice } = calculateTotals();

  const convertToISOString = (time12h) => {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':').map(Number);

    if (modifier === 'PM' && hours !== 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;

    const date = new Date(selectedDate);
    date.setHours(hours);
    date.setMinutes(minutes);
    date.setSeconds(0);
    date.setMilliseconds(0);

    return date.toISOString();
  };

  // ADDED: Guest authentication handler
  const handleGuestAction = (action) => {
    if (customer?.isGuest) {
      Alert.alert(
        "Login Required",
        "Please register or login to continue.",
        [
          { text: "Cancel", style: "cancel" },

          {
            text: "Login",
            onPress: async () => {
              // Logout guest first, then navigate to Login
              await logout();
              navigation.navigate('Login');
            }
          },
        ]
      );
      return true;
    }
    return false;
  };

  const handleReviewBooking = () => {
    if (handleGuestAction('review appointment')) return;

    if (selectedServices.length === 0) {
      Alert.alert("Error", "Please select at least one service");
      return;
    }
    
    const slotsNeeded = getTotalSlotsNeeded();
    
    if (!selectedTime) {
      Alert.alert("Error", "Please select a time slot");
      return;
    }
    
    // Check if selected time has enough consecutive slots
    const hasConsecutiveSlots = canTimeSlotAccommodateDuration(selectedTime, unavailableSlots);
    
    if (!hasConsecutiveSlots) {
      Alert.alert(
        "Time Slot Unavailable",
        `The selected time slot doesn't have enough consecutive slots.\n` +
        `You need ${slotsNeeded} consecutive time slot${slotsNeeded > 1 ? 's' : ''} (${getDurationInfo()}).\n` +
        `Please select a different time slot.`,
        [{ text: "OK" }]
      );
      return;
    }
    
    // Check end of day boundary
    const startIndex = timeSlotsFromCScreen1.indexOf(selectedTime);
    if (startIndex + slotsNeeded > timeSlotsFromCScreen1.length) {
      Alert.alert(
        "End of Day Reached",
        `This booking cannot be completed before closing time.\n` +
        `Please select an earlier time slot or book for another day.`,
        [{ text: "OK" }]
      );
      return;
    }

    if (!selectedStylist) {
      Alert.alert("Error", "Please select a stylist");
      return;
    }

    // Navigate to confirmation screen with all booking details
    navigation.navigate('ReviewAppointment2', {
      salonId,
      salonName,
      city,
      customerId,
      selectedServices,
      selectedDate,
      selectedStylist,
      selectedTime,
      totalDuration: calculateTotalDurationMinutes(),
      totalPrice,
      slotsNeeded
    });
  };

  const formatTime = (time) => {
    return time.replace(/\s([AP]M)$/, '$1');
  };

  // Function to render stylist image or default icon
  const renderStylistImage = (stylist) => {
    if (stylist.profile_image) {
      return (
        <Image
          source={{ uri: stylist.profile_image }}
          style={styles.stylistImage}
          onError={(e) => {
            console.log(`Failed to load image for ${stylist.name}:`, e.nativeEvent.error);
            console.log('Image URL:', stylist.profile_image);
          }}
        />
      );
    } else {
      return (
        <View style={styles.defaultIconContainer}>
          <FontAwesome name="user" size={30} color="#666" />
        </View>
      );
    }
  };

  // Show message if no active stylists are available
  const renderStylistList = () => {
    if (stylists.length === 0) {
      return (
        <View style={styles.noStylistsContainer}>
          <FontAwesome name="user-times" size={40} color="#ccc" />
          <Text style={styles.noStylistsText}>No active stylists available</Text>
          <Text style={styles.noStylistsSubtext}>Please check back later</Text>
        </View>
      );
    }

    return (
      <FlatList
        horizontal
        data={stylists}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item: stylist }) => (
          <TouchableOpacity
            style={[
              styles.stylistCard,
              selectedStylist?.id === stylist.id && styles.selectedStylistCard
            ]}
            onPress={() => handleStylistSelect(stylist)}
          >
            {renderStylistImage(stylist)}
            <Text style={styles.stylistName}>{stylist.name}</Text>
            <Text style={styles.stylistSpecialty}>{stylist.specialty}</Text>
            <Text style={styles.stylistRating}>★ {stylist.rating}</Text>
            {/* Optional: Show status badge */}
            <View style={[
              styles.statusBadge,
              stylist.status === 'Active' ? styles.activeBadge : styles.inactiveBadge
            ]}>
              <Text style={styles.statusText}>{stylist.status}</Text>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.stylistContainer}
        showsHorizontalScrollIndicator={false}
      />
    );
  };

  // ==================== FIXED: Render time slots with proper validation ====================
  const renderTimeSlots = () => {
    if (loadingSlots) {
      return <ActivityIndicator size="small" color="#2F4EAA" />;
    }

    const slotsNeeded = getTotalSlotsNeeded();
    const hasServices = selectedServices.length > 0;
    
    console.log(`🎯 Rendering time slots. Slots needed: ${slotsNeeded}, Has services: ${hasServices}`);

    return (
      <View style={styles.timeSlotsContainer}>
        {/* Show duration info */}
        {hasServices && (
          <View style={styles.durationInfoBox}>
            <FontAwesome name="clock-o" size={20} color="#2F4EAA" />
            <View style={styles.durationDetails}>
              <Text style={styles.durationTitle}>
                {selectedServices.length} service{selectedServices.length > 1 ? 's' : ''} selected
              </Text>
              <Text style={styles.durationText}>
                Total: {getDurationInfo()}
              </Text>
              <Text style={styles.slotsInfo}>
                Requires {slotsNeeded} consecutive time slot{slotsNeeded > 1 ? 's' : ''}
              </Text>
            </View>
          </View>
        )}
        
        <View style={styles.timeSlotsGrid}>
          {timeSlotsFromCScreen1.map((time, index) => {
            const isPastTime = isTimeSlotInPast(time);
            const isBooked = unavailableSlots.includes(time);
            
            // Can this time slot accommodate the service duration?
            let canAccommodate = true;
            let reason = '';
            
            if (hasServices) {
              canAccommodate = canTimeSlotAccommodateDuration(time, unavailableSlots);
              
              if (!canAccommodate) {
                const timeSlotIndex = timeSlotsFromCScreen1.indexOf(time);
                const slotsRemaining = timeSlotsFromCScreen1.length - timeSlotIndex;
                
                if (slotsRemaining < slotsNeeded) {
                  reason = 'Not enough time';
                } else if (isBooked) {
                  reason = 'Booked';
                } else if (isPastTime) {
                  reason = 'Past';
                } else {
                  reason = 'Not available';
                }
              }
            } else {
              canAccommodate = !isBooked && !isPastTime;
            }
            
            const isDisabled = isPastTime || isBooked || !canAccommodate;

           return (
  <TouchableOpacity
    key={index}
    style={[
      styles.timeSlot,
      // Selected style should override everything - put it first!
      selectedTime === time && styles.selectedTimeSlot,
      // Disabled style (only if not selected)
      isDisabled && selectedTime !== time && styles.unavailableTimeSlot,
      // Available style (only if not selected and not disabled)
      canAccommodate && !isDisabled && selectedTime !== time && styles.availableTimeSlot
    ]}
    onPress={() => !isDisabled && handleTimeSelect(time)}
    disabled={isDisabled}
  >
    <Text style={[
      styles.timeSlotText,
      // Selected text style (white)
      selectedTime === time && styles.selectedTimeSlotText,
      // Disabled text style (only if not selected)
      isDisabled && selectedTime !== time && styles.disabledTimeSlotText
    ]}>
      {formatTime(time)}
    </Text>
    
    {/* Show why slot is unavailable (only if not selected) */}
    {reason && selectedTime !== time ? (
      <Text style={styles.unavailableReason}>{reason}</Text>
    ) : null}
    
    {/* Show slot requirement for available slots (only if not selected) */}
    {canAccommodate && !isDisabled && selectedTime !== time && hasServices && slotsNeeded > 1 && (
      <Text style={styles.multiSlotIndicator}>
        {slotsNeeded} slots
      </Text>
    )}
    
    {/* Show check icon for selected slot */}
    {selectedTime === time && (
      <FontAwesome 
        name="check" 
        size={14} 
        color="#fff" 
        style={styles.selectedIcon}
      />
    )}
  </TouchableOpacity>
);
          })}
        </View>
        
        {/* No suitable slots message */}
        {hasServices && availableSlots.length === 0 && (
          <View style={styles.noSlotsMessage}>
            <FontAwesome name="calendar-times-o" size={24} color="#ff6b6b" />
            <Text style={styles.noSlotsTitle}>
              No suitable time slots available
            </Text>
            <Text style={styles.noSlotsText}>
              The selected service{selectedServices.length > 1 ? 's' : ''} require{selectedServices.length === 1 ? 's' : ''} {slotsNeeded} consecutive time slot{slotsNeeded > 1 ? 's' : ''}, but none are available.
            </Text>
            <Text style={styles.noSlotsSuggestion}>
              • Try selecting a different date{"\n"}
              • Try selecting different service{selectedServices.length > 1 ? 's' : ''}
            </Text>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Loading data...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text>Error loading data. Please try again later.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Salon Header */}
      <View style={styles.header}>
        <View style={styles.headerTextContainer}>
          <Text style={styles.salonName}>{salonName}</Text>
          <Text style={styles.salonLocation}>{city}</Text>
          {/* Show salon status */}
          <View style={[
            styles.salonStatusBadge,
            salonStatus === "Online" ? styles.onlineBadge : styles.offlineBadge
          ]}>
            <Text style={styles.salonStatusText}>
              {salonStatus === "Online" ? "🟢 Online" : "🔴 Offline"}
            </Text>
          </View>
        </View>
        <View style={styles.headerIconsContainer}>
          <TouchableOpacity
            onPress={() => {
              const lat = 28.6139;
              const lng = 77.2090;
              const url = `https://www.google.com/maps/search/?api=1&query=${SalonLatitude},${SalonLongitude}`;
              Linking.openURL(url).catch(err => Alert.alert("Error", "Could not open maps"));
            }}
            style={styles.iconButton}
          >
            <FontAwesome name="map-marker" size={24} color="#ff0000ff" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              const url = `https://wa.me/${phoneNumber}`;
              Linking.openURL(url).catch(err => Alert.alert("Error", "WhatsApp is not installed"));
            }}
            style={styles.iconButton}
          >
            <FontAwesome name="whatsapp" size={24} color="#25D366" />
          </TouchableOpacity>

          <TouchableOpacity onPress={makeCall} style={styles.iconButton}>
            <FontAwesome name="phone" size={24} color="#000000ff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Show offline message */}
      {salonStatus === "Offline" && (
        <View style={styles.offlineMessageContainer}>
          <FontAwesome name="exclamation-triangle" size={24} color="#ff6b6b" />
          <Text style={styles.offlineMessageText}>
            This salon is currently offline. Services and stylists are not available.
          </Text>
        </View>
      )}

      {/* Only show content if salon is online */}
      {salonStatus !== "Offline" && (
        <>
          {/* Gender Tabs */}
          <View style={styles.tabsWrapper}>
            <FlatList
              horizontal
              data={['Male', 'Female']}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.tab,
                    activeTab === item && styles.activeTab
                  ]}
                  onPress={() => setActiveTab(item)}
                >
                  <Text style={[
                    styles.tabText,
                    activeTab === item && styles.activeTabText
                  ]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
              contentContainerStyle={styles.tabContainer}
              showsHorizontalScrollIndicator={false}
            />
          </View>

          {/* Service Category Tabs */}
          {categories.length > 0 && (
            <View style={styles.tabsWrapper}>
              <FlatList
                horizontal
                data={categories}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.categoryTab,
                      selectedCategory === item.name && styles.activeCategoryTab
                    ]}
                    onPress={() => setSelectedCategory(item.name)}
                  >
                    <Text style={[
                      styles.categoryTabText,
                      selectedCategory === item.name && styles.activeCategoryTabText
                    ]}>
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                )}
                contentContainerStyle={styles.tabContainer}
                showsHorizontalScrollIndicator={false}
              />
            </View>
          )}

          {/* Services List */}
          <ScrollView>
            {/* Selected Services Summary */}
            {selectedServices.length > 0 && (
              <View style={styles.selectedServicesSummary}>
                <Text style={styles.summaryTitle}>Your Selected Services</Text>
                {selectedServices.map(service => (
                  <View key={service.id} style={styles.selectedServiceItem}>
                    <FontAwesome
                      name="check-circle"
                      size={16}
                      color="#4CAF50"
                      style={styles.serviceCheckIcon}
                    />
                    <View style={styles.serviceDetails}>
                      <Text style={styles.selectedServiceName}>{service.name}</Text>
                      <Text style={styles.selectedServiceDetails}>
                        {service.duration} • {service.price}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleServiceSelect(service)}
                      style={styles.removeServiceBtn}
                    >
                      <FontAwesome name="times" size={16} color="#2F4EAA" />
                    </TouchableOpacity>
                  </View>
                ))}
                <View style={styles.totalsContainer}>
                  <Text style={styles.totalText}>Total: {getDurationInfo()} • ₹{totalPrice}</Text>
                  <Text style={styles.consecutiveSlotsInfo}>
                    Requires {getTotalSlotsNeeded()} consecutive time slot{getTotalSlotsNeeded() > 1 ? 's' : ''}
                  </Text>
                </View>
              </View>
            )}

            {/* Services for Selected Category */}
            {selectedCategory && servicesByCategory[selectedCategory] && (
              <View style={styles.servicesContainer}>
                {servicesByCategory[selectedCategory].map(service => (
                  <TouchableOpacity
                    key={service.id}
                    style={[
                      styles.serviceCard,
                      isServiceSelected(service) && styles.selectedServiceCard
                    ]}
                    onPress={() => handleServiceSelect(service)}
                  >
                    <View style={styles.serviceInfo}>
                      <Text style={styles.serviceName}>{service.name}</Text>
                      <View style={styles.serviceMeta}>
                        <Text style={styles.serviceDuration}>{service.duration}</Text>
                        <Text style={styles.servicePrice}>{service.price}</Text>
                      </View>
                    </View>
                    <FontAwesome
                      name={isServiceSelected(service) ? 'check-circle' : 'plus-circle'}
                      size={20}
                      color={isServiceSelected(service) ? "#4CAF50" : "#2F4EAA"}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Booking Section */}
            {selectedServices.length > 0 && (
              <View style={styles.bookingSection}>
                {/* Date Selection */}
                <Text style={styles.sectionTitle}>Select Date</Text>
                <TouchableOpacity
                  style={styles.dateSelector}
                  onPress={() => setShowCalendar(!showCalendar)}
                >
                  <FontAwesome name="calendar" size={20} color="#2F4EAA" />
                  <Text style={styles.dateText}>
                    {new Date(selectedDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </Text>
                </TouchableOpacity>

                {showCalendar && (
                  <View style={styles.calendarContainer}>
                    <Calendar
                      current={selectedDate}
                      minDate={new Date().toISOString().split('T')[0]}
                      onDayPress={handleDateSelect}
                      markedDates={markedDates}
                      theme={{
                        selectedDayBackgroundColor: '#2F4EAA',
                        todayTextColor: '#2F4EAA',
                        arrowColor: '#2F4EAA',
                      }}
                    />
                  </View>
                )}

                {/* Stylist Selection */}
                <Text style={styles.sectionTitle}>Preferred Stylist</Text>
                {renderStylistList()}

                {/* Time Slots */}
                <Text style={styles.sectionTitle}>Available Time Slots</Text>
                {renderTimeSlots()}

                {/* Review Booking Button */}
                {selectedTime && (
                  <TouchableOpacity
                    style={styles.bookButton}
                    onPress={handleReviewBooking}
                  >
                    <Text style={styles.bookButtonText}>
                      Review Booking
                    </Text>
                    <Text style={styles.bookButtonSubtext}>
                      {selectedServices.length} service{selectedServices.length > 1 ? 's' : ''} • {getDurationInfo()}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </ScrollView>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e9ecf0ff',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTextContainer: {
    flex: 1,
  },
  salonName: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
    color: '#333',
  },
  salonLocation: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
    fontFamily: 'Inter_400Regular',
  },
  salonStatusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 5,
  },
  onlineBadge: {
    backgroundColor: '#e8f5e9',
  },
  offlineBadge: {
    backgroundColor: '#ffebee',
  },
  salonStatusText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  headerIconsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  iconButton: {
    marginLeft: 15,
  },
  offlineMessageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffebee',
    padding: 15,
    margin: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#ff6b6b',
  },
  offlineMessageText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#d32f2f',
    fontFamily: 'Inter_500Medium',
    flex: 1,
  },
  tabsWrapper: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tabContainer: {
    paddingHorizontal: 15,
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginRight: 10,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#2F4EAA',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'Inter_400Regular',
  },
  activeTabText: {
    color: '#2F4EAA',
    fontFamily: 'Inter_600SemiBold',
  },
  categoryTab: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
  },
  activeCategoryTab: {
    backgroundColor: '#2F4EAA',
  },
  categoryTabText: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'Inter_500Medium',
  },
  activeCategoryTabText: {
    color: '#fff',
  },
  selectedServicesSummary: {
    padding: 15,
    backgroundColor: '#f9f9f9',
    margin: 15,
    borderRadius: 10,
  },
  summaryTitle: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 10,
    color: '#333',
  },
  selectedServiceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    fontFamily: 'Inter_600SemiBold',
  },
  serviceCheckIcon: {
    marginRight: 10,
  },
  serviceDetails: {
    flex: 1,
  },
  selectedServiceName: {
    fontSize: 18,
    fontFamily: 'Inter_500Medium',
  },
  selectedServiceDetails: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Inter_400Regular',
  },
  removeServiceBtn: {
    padding: 5,
  },
  totalsContainer: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: '#333',
  },
  consecutiveSlotsInfo: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    fontFamily: 'Inter_400Regular',
    fontStyle: 'italic',
  },
  servicesContainer: {
    paddingHorizontal: 15,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
    marginVertical: 15,
    marginHorizontal: 15,
    color: '#333',
  },
  serviceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    marginBottom: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
  },
  selectedServiceCard: {
    backgroundColor: '#f0f7ff',
    borderWidth: 1,
    borderColor: '#d0e3ff',
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 14,
    color: '#333',
    marginBottom: 5,
    fontFamily: 'Inter_500Medium',
  },
  serviceMeta: {
    flexDirection: 'row',
  },
  serviceDuration: {
    fontSize: 12,
    color: '#666',
    marginRight: 15,
    fontFamily: 'Inter_400Regular',
  },
  servicePrice: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Inter_400Regular',
  },
  bookingSection: {
    paddingHorizontal: 15,
    marginTop: 20,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    marginBottom: 15,
  },
  dateText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#333',
    fontFamily: 'Inter_500Medium',
  },
  calendarContainer: {
    marginBottom: 15,
    borderRadius: 10,
    overflow: 'hidden',
  },
  stylistContainer: {
    paddingVertical: 10,
  },
  stylistCard: {
    width: 140,
    padding: 10,
    marginRight: 15,
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
  },
  selectedStylistCard: {
    backgroundColor: '#f0f7ff',
    borderWidth: 1,
    borderColor: '#d0e3ff',
  },
  stylistImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 10,
  },
  defaultIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  stylistName: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: '#333',
    textAlign: 'center',
  },
  stylistSpecialty: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
  },
  stylistRating: {
    fontSize: 10,
    color: '#2F4EAA',
    textAlign: 'center',
    marginTop: 5,
    fontFamily: 'Inter_500Medium',
  },
  statusBadge: {
    marginTop: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activeBadge: {
    backgroundColor: '#e8f5e9',
  },
  inactiveBadge: {
    backgroundColor: '#ffebee',
  },
  statusText: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
  },
  noStylistsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    marginHorizontal: 15,
    marginBottom: 20,
  },
  noStylistsText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#666',
    marginTop: 10,
    textAlign: 'center',
  },
  noStylistsSubtext: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'Inter_400Regular',
    marginTop: 5,
    textAlign: 'center',
  },
  
  // ==================== NEW TIME SLOT STYLES ====================
  timeSlotsContainer: {
    marginBottom: 20,
  },
  durationInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f8ff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#2F4EAA',
  },
  durationDetails: {
    marginLeft: 12,
    flex: 1,
  },
  durationTitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
    fontFamily: 'Inter_500Medium',
  },
  durationText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2F4EAA',
    marginBottom: 4,
    fontFamily: 'Inter_600SemiBold',
  },
  slotsInfo: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    fontFamily: 'Inter_400Regular',
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  timeSlot: {
    width: '31%',
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    height: 50,
  },
  availableTimeSlot: {
    backgroundColor: '#e8f5e8',
    borderColor: '#4CAF50',
  },
  unavailableTimeSlot: {
    backgroundColor: '#f5f5f5',
    borderColor: '#ddd',
  },
  selectedTimeSlot: {
    backgroundColor: '#2F4EAA',
    borderColor: '#2F4EAA',
  },
  timeSlotText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    fontFamily: 'Inter_500Medium',
  },
  selectedTimeSlotText: {
   color: '#fff', // White text like bookButtonText
  fontWeight: 'bold',
  fontFamily: 'Inter_600SemiBold',
  },
  disabledTimeSlotText: {
    color: '#bbb',
  },
  unavailableReason: {
    fontSize: 9,
    color: '#ff6b6b',
    textAlign: 'center',
    marginTop: 4,
    fontFamily: 'Inter_500Medium',
  },
  multiSlotIndicator: {
    fontSize: 10,
    color: '#4CAF50',
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
    overflow: 'hidden',
    fontFamily: 'Inter_500Medium',
  },
  noSlotsMessage: {
    backgroundColor: '#ffebee',
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#ff6b6b',
  },
  noSlotsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginTop: 8,
    marginBottom: 8,
    textAlign: 'center',
    fontFamily: 'Inter_600SemiBold',
  },
  noSlotsText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
  },
  noSlotsSuggestion: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
  },
  durationRequirement: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f4fd',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
  },
  durationRequirementText: {
    marginLeft: 8,
    color: '#2F4EAA',
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'Inter_500Medium',
  },
  notEnoughSlotsText: {
    fontSize: 10,
    color: '#ff6b6b',
    marginTop: 2,
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
  },
  multiServiceSlot: {
    backgroundColor: '#e8f5e8',
  },
  
  bookButton: {
    backgroundColor: '#2F4EAA',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  bookButtonSubtext: {
    color: '#fff',
    fontSize: 12,
    marginTop: 5,
    fontFamily: 'Inter_400Regular',
  },

  // ==================== OLD STYLES (keep for compatibility) ====================
  bookedText: {
    color: 'red',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  pastTimeText: {
    color: '#999',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
});

export default SalonServices;