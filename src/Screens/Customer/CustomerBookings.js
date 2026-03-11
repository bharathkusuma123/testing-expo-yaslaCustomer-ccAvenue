import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Linking,
  RefreshControl,
  Modal,
  ScrollView,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { MaterialIcons } from "@expo/vector-icons";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import moment from "moment";
import { WebView } from "react-native-webview";
import RatingModal from "./RatingModal";
import { useAuth } from "../../Context/AuthContext";
import axios from "axios";

const TABS = ["All", "Pending", "Confirmed", "Cancelled", "Completed"];
const getStatusColor = (status) => {
  switch (status.toLowerCase()) {
    case "confirmed":
      return "#4CAF50";
    case "accepted":
      return "#2196F3";
    case "pending":
      return "#FF9800";
    case "cancelled":
      return "#F44336";
    case "completed":
      return "#2196F3";
    default:
      return "#9E9E9E";
  }
};

const getServiceIcon = (service) => {
  if (service.includes("Hair")) return "content-cut";
  if (service.includes("Massage")) return "spa";
  if (service.includes("Face")) return "face";
  return "calendar-today";
};

const CustomerBookings = () => {
  const navigation = useNavigation();
  const { customer } = useAuth();
  const customerId = customer?.data?.customer_id;

  const [selectedTab, setSelectedTab] = useState("All");
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [countdowns, setCountdowns] = useState({});
  const [refreshing, setRefreshing] = useState(false);

  // Payment states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedBookingForPayment, setSelectedBookingForPayment] =
    useState(null);
  const [processingPayment, setProcessingPayment] = useState(false);

  // CCAvenue Payment states - SIMPLIFIED
  const [showCCAPayment, setShowCCAPayment] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState(null);
  const webViewRef = useRef(null);

  const BASE_URL = "https://yaslaservice.com:5000";

  // Countdown timer effect
  useEffect(() => {
    const intervals = {};

    bookings.forEach((booking) => {
      if (booking.status === "Pending" && booking.booking_time) {
        const createdTime = new Date(booking.booking_time);
        const now = new Date();
        const elapsed = Math.floor((now - createdTime) / 1000);
        const remaining = Math.max(120 - elapsed, 0);

        setCountdowns((prev) => ({
          ...prev,
          [booking.id]: remaining,
        }));

        if (remaining > 0) {
          intervals[booking.id] = setInterval(() => {
            setCountdowns((prev) => {
              const current = prev[booking.id];
              if (current > 1) {
                return { ...prev, [booking.id]: current - 1 };
              } else {
                clearInterval(intervals[booking.id]);
                fetchAppointments();
                return { ...prev, [booking.id]: 0 };
              }
            });
          }, 1000);
        }
      }
    });

    return () => {
      Object.values(intervals).forEach(clearInterval);
    };
  }, [bookings]);

  // Function to make phone call
  const makeCall = (phoneNumber) => {
    if (!phoneNumber || phoneNumber.trim() === "") {
      Alert.alert(
        "Phone Not Available",
        "Stylist phone number is not available",
      );
      return;
    }

    const cleanPhone = phoneNumber.replace(/[^\d+]/g, "");
    if (cleanPhone.length < 10) {
      Alert.alert("Invalid Phone", "The phone number is not valid");
      return;
    }

    const url = `tel:${cleanPhone}`;
    Linking.canOpenURL(url)
      .then((supported) => {
        if (!supported) {
          Alert.alert("Error", "Calling not supported on this device");
        } else {
          return Linking.openURL(url);
        }
      })
      .catch((err) => {
        console.error("Error:", err);
        Alert.alert("Error", "Failed to make call");
      });
  };

  // Function to open WhatsApp
  const openWhatsApp = (phoneNumber) => {
    if (!phoneNumber || phoneNumber.trim() === "") {
      Alert.alert(
        "Phone Not Available",
        "Stylist phone number is not available",
      );
      return;
    }

    const cleanPhone = phoneNumber.replace(/[^\d+]/g, "");
    let whatsappNumber = cleanPhone;
    if (!whatsappNumber.startsWith("+")) {
      if (whatsappNumber.startsWith("0")) {
        whatsappNumber = whatsappNumber.substring(1);
      }
      whatsappNumber = `+91${whatsappNumber}`;
    }

    const url = `https://wa.me/${whatsappNumber}`;
    Linking.openURL(url).catch((err) => {
      console.error("Error opening WhatsApp:", err);
      Alert.alert("Error", "WhatsApp is not installed or couldn't be opened");
    });
  };

  // Function to open maps
  const openMaps = (latitude, longitude, salonName) => {
    if (!latitude || !longitude || latitude === null || longitude === null) {
      Alert.alert(
        "Location Not Available",
        "Salon location coordinates are not available",
      );
      return;
    }

    const encodedSalonName = encodeURIComponent(salonName || "Salon");
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}&query_place_id=${encodedSalonName}`;

    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          return Linking.openURL(url);
        } else {
          const fallbackUrl = `geo:${latitude},${longitude}`;
          return Linking.openURL(fallbackUrl);
        }
      })
      .catch((err) => {
        console.error("Error opening maps:", err);
        Alert.alert("Error", "Could not open maps application");
      });
  };

  const fetchAppointments = async (isPullToRefresh = false) => {
    try {
      if (isPullToRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const appointmentsResponse = await axios.get(
        `https://yaslaservice.com:81/appointments/customer/${customerId}/`,
      );

      if (
        !appointmentsResponse.data ||
        !Array.isArray(appointmentsResponse.data)
      ) {
        throw new Error("Invalid data format received from server");
      }

      const [salonsResponse, usersResponse] = await Promise.all([
        axios.get("https://yaslaservice.com:81/salons/"),
        axios.get("https://yaslaservice.com:81/users/"),
      ]);

      const allSalons = Array.isArray(salonsResponse.data?.data)
        ? salonsResponse.data.data
        : Array.isArray(salonsResponse.data)
          ? salonsResponse.data
          : [salonsResponse.data].filter(Boolean);

      const allUsers = Array.isArray(usersResponse.data?.data)
        ? usersResponse.data.data.filter(
            (user) =>
              user.user_role === "Stylist" ||
              user.user_role === "Stylist/Admin" ||
              user.user_role === "Admin",
          )
        : Array.isArray(usersResponse.data)
          ? usersResponse.data.filter(
              (user) =>
                user.user_role === "Stylist" ||
                user.user_role === "Stylist/Admin" ||
                user.user_role === "Admin",
            )
          : usersResponse.data?.user_role === "Stylist" ||
              usersResponse.data?.user_role === "Stylist/Admin" ||
              usersResponse.data?.user_role === "Admin"
            ? [usersResponse.data]
            : [];

      const salonMap = allSalons.reduce((map, salon) => {
        if (salon && salon.id) {
          map[salon.id] = {
            ...salon,
            phoneNumber:
              salon.phone || salon.phone_number || salon.contact_number || "",
            latitude: salon.latitude || null,
            longitude: salon.longitude || null,
          };
        }
        return map;
      }, {});

      const stylistMap = allUsers.reduce((map, user) => {
        if (user && user.id) {
          map[user.id] = {
            ...user,
            phone: user.phone || user.mobile || user.phone_number || "",
            full_name: user.full_name || user.name || `Admin ${user.id}`,
          };
        }
        return map;
      }, {});

      const transformedBookings = appointmentsResponse.data.map(
        (appointment) => {
          const services = appointment.appointment_services || [];
          const serviceNames = services
            .map(
              (service) =>
                service.service_name || `Service ${service.service || ""}`,
            )
            .join(", ");

          const totalBillAmount = services.reduce((total, service) => {
            return total + (parseFloat(service.price) || 0);
          }, 0);

          const salon = salonMap[appointment.salon];
          const stylist = stylistMap[appointment.stylist];

          const stylistFullName =
            stylist?.full_name?.trim() ||
            stylist?.name?.trim() ||
            stylist?.email?.split("@")[0] ||
            `Stylist ${appointment.stylist}`;

          const stylistPhone =
            stylist?.phone?.trim() ||
            stylist?.mobile?.trim() ||
            stylist?.phone_number?.trim() ||
            "";

          return {
            id: appointment.id.toString(),
            salon: salon?.salon_name || `Salon ${appointment.salon}`,
            salonId: appointment.salon,
            services: services,
            service: serviceNames,
            serviceCount: services.length,
            serviceId: services.length > 0 ? services[0].service : null,
            stylist: stylistFullName,
            stylistId: appointment.stylist,
            date: appointment.start_datetime,
            timeslot: moment(appointment.start_datetime).format("h:mm A"),
            graceTime: moment(appointment.start_datetime)
              .add(15, "minutes")
              .format("h:mm A"),
            booking_time: appointment.created_at,
            bill_amount: parseFloat(appointment.bill_amount) || totalBillAmount,
            status: appointment.status,
            payment_status: appointment.payment_status,
            payment_mode: appointment.payment_mode,
            location: salon
              ? `${salon.street_address || ""}, ${salon.locality || ""}, ${
                  salon.city || ""
                }`.trim()
              : "Location not available",
            appointmentData: appointment,
            updated_at: appointment.updated_at,
            stylistPhoneNumber: stylistPhone || salon?.phoneNumber || "",
            SalonLatitude: salon?.latitude || null,
            SalonLongitude: salon?.longitude || null,
            city: salon?.city || "",
            payment_verified: appointment.payment_verified || false,
          };
        },
      );

      const sortedBookings = transformedBookings.sort(
        (a, b) => new Date(b.updated_at) - new Date(a.updated_at),
      );

      setBookings(sortedBookings);
      setError(null);
    } catch (err) {
      console.error("Error fetching appointments:", err);
      setError("Failed to load bookings. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Handle pull-to-refresh
  const onRefresh = useCallback(() => {
    if (customerId) {
      fetchAppointments(true);
    }
  }, [customerId]);

  useFocusEffect(
    useCallback(() => {
      if (customerId) {
        fetchAppointments();
      }
    }, [customerId, selectedTab]),
  );

  // Updated filter logic to exclude Confirmed+Paid bookings from Confirmed tab
  const filteredBookings = bookings.filter((item) => {
    if (item.appointmentData?.payment_verified === true) {
      return false;
    }
    if (selectedTab === "All") return true;
    if (selectedTab === "Confirmed") {
      return item.status === "Confirmed" && item.payment_status !== "Paid";
    }
    if (selectedTab === "Pending") return item.status === "Pending";
    if (selectedTab === "Cancelled") return item.status === "Cancelled";
    if (selectedTab === "Completed") return item.status === "Completed";
    return false;
  });

  const handleRateBooking = (booking) => {
    setSelectedBooking(booking);
    setShowRatingModal(true);
  };

  // New integrated payment function
  const handlePayNow = (booking) => {
    setSelectedBookingForPayment(booking);
    setShowPaymentModal(true);
  };

  // CCAvenue Payment function - UPDATED
  const handlePayment = async () => {
    if (!selectedBookingForPayment) {
      Alert.alert("Error", "No booking selected for payment");
      return;
    }

    setProcessingPayment(true);

    try {
      // Get customer data
      const customerData = customer?.data || {};

      // Prepare payload for CCAvenue using actual customer data
      const payload = {
        amount: selectedBookingForPayment.bill_amount,
        currency: "INR",
        shippingAddress: {
          fullName: customerData.full_name || "Customer Name",
          email: customerData.email || "customer@example.com",
          phone: customerData.phone || customerData.mobile || "9876543210",
          addressLine1: customerData.address_line1 || "Address Line 1",
          city: customerData.city || "City",
          state: customerData.state || "State",
          postalCode: customerData.pincode || "123456",
          country: customerData.country || "India",
        },
        orderMeta: {
          userId: customerId || "user_123",
          productId: `booking_${selectedBookingForPayment.id}`,
          description: `Payment for booking #${selectedBookingForPayment.id}`,
          bookingId: selectedBookingForPayment.id,
          salonId: selectedBookingForPayment.salonId,
          stylistId: selectedBookingForPayment.stylistId,
          serviceType: "appointment",
        },
      };

      console.log(
        "Sending payment request to:",
        `${BASE_URL}/api/ccavenue/create-order`,
      );
      console.log("Payload:", payload);

      // Call your backend to create order
      const response = await fetch(`${BASE_URL}/api/ccavenue/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Backend error:", errorText);
        throw new Error(`Payment gateway error: ${response.status}`);
      }

      const data = await response.json();
      console.log("Backend response:", data);

      if (data.htmlForm) {
        // Direct HTML form from backend
        setShowPaymentModal(false);
        setPaymentUrl(data.htmlForm);
        setShowCCAPayment(true);
      } else if (data.redirectUrl && data.paymentData) {
        // Create HTML form with auto-submit
        const htmlForm = createAutoSubmitForm(
          data.redirectUrl,
          data.paymentData,
        );
        setShowPaymentModal(false);
        setPaymentUrl(htmlForm);
        setShowCCAPayment(true);
      } else if (data.redirectUrl) {
        // Direct redirect URL
        setShowPaymentModal(false);
        setPaymentUrl(createRedirectPage(data.redirectUrl));
        setShowCCAPayment(true);
      } else {
        throw new Error("Invalid response format from payment gateway");
      }
    } catch (error) {
      console.error("Payment error:", error);
      Alert.alert(
        "Payment Failed",
        error.message || "Unable to process payment. Please try again.",
      );
    } finally {
      setProcessingPayment(false);
    }
  };

  // Helper function to create auto-submit form
  const createAutoSubmitForm = (url, paymentData) => {
    let formFields = "";
    Object.keys(paymentData).forEach((key) => {
      formFields += `<input type="hidden" name="${key}" value="${paymentData[key]}" />`;
    });

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>CCAvenue Payment</title>
        <script>
          // Auto-submit form immediately
          document.addEventListener('DOMContentLoaded', function() {
            document.getElementById('paymentForm').submit();
          });
        </script>
      </head>
      <body style="margin:0;padding:0;background:#f5f5f5;">
        <div style="display:none;">
          Submitting payment form...
        </div>
        <form id="paymentForm" method="POST" action="${url}">
          ${formFields}
        </form>
      </body>
      </html>`;
  };

  // Create simple redirect page
  const createRedirectPage = (url) => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Redirecting...</title>
        <script>
          window.location.href = "${url}";
        </script>
      </head>
      <body style="margin:0;padding:0;background:#f5f5f5;">
        <div style="display:flex;justify-content:center;align-items:center;height:100vh;">
          <div style="text-align:center;">
            <h3 style="color:#2F4EAA;">Redirecting to payment gateway...</h3>
            <p>Please wait...</p>
          </div>
        </div>
      </body>
      </html>`;
  };

  const handleWebViewClose = () => {
    setShowCCAPayment(false);
    setPaymentUrl(null);
    // Refresh bookings when closing payment modal
    setTimeout(() => {
      fetchAppointments();
    }, 1000);
  };

  const handleWebViewNavigationStateChange = (navState) => {
    const url = navState.url;

    if (!url || url === "about:blank") {
      return;
    }

    console.log("Navigating to:", url);

    // Check for CCAvenue gateway
    if (
      url.includes("test.ccavenue.com") ||
      url.includes("secure.ccavenue.com")
    ) {
      console.log("Reached CCAvenue gateway");
      return;
    }

    // Check if this is the ccavResponseHandler URL (payment response)
    if (url.includes("/ccavResponseHandler")) {
      console.log("Payment response received - will close window in 3 seconds");

      // Close the payment window after 3 seconds
      setTimeout(() => {
        handleWebViewClose();

        // Since we can't get the order status from URL (POST request),
        // we'll assume success for now and refresh bookings
        // You might want to update your backend to include status in the HTML
        Alert.alert(
          "Payment Processed",
          "Your payment has been processed. Please check your bookings.",
          [
            {
              text: "OK",
              onPress: () => {
                fetchAppointments();
              },
            },
          ],
        );
      }, 3000);

      return;
    }

    // Check for success/failure in URL parameters (alternative method)
    if (
      url.includes("order_status=Success") ||
      url.includes("order_status=success") ||
      url.includes("status=Success") ||
      url.includes("status=success")
    ) {
      console.log("Payment success detected via URL");
      handleWebViewClose();
      setTimeout(() => {
        Alert.alert(
          "Payment Successful!",
          "Your payment was processed successfully.",
          [
            {
              text: "OK",
              onPress: () => {
                fetchAppointments();
              },
            },
          ],
        );
      }, 500);
    } else if (
      url.includes("order_status=Failure") ||
      url.includes("order_status=failure") ||
      url.includes("status=Failure") ||
      url.includes("status=failure")
    ) {
      console.log("Payment failure detected via URL");
      handleWebViewClose();
      setTimeout(() => {
        Alert.alert(
          "Payment Failed",
          "Payment was not successful. Please try again.",
          [{ text: "OK" }],
        );
      }, 500);
    }
  };

  const handlePayLater = async (booking) => {
    Alert.alert(
      "Direct Payment",
      "You have selected Direct Payment. Please pay directly at the salon.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "OK",
          style: "default",
          onPress: async () => {
            try {
              const response = await fetch(
                `https://yaslaservice.com:81/appointments/${booking.id}/`,
                {
                  method: "PUT",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    status: "Completed",
                  }),
                },
              );

              if (!response.ok) {
                throw new Error("Failed to update booking status");
              }

              // Update local state
              setBookings(
                bookings.map((b) =>
                  b.id === booking.id ? { ...b, status: "Completed" } : b,
                ),
              );

              Alert.alert(
                "Service Completed",
                "This booking has been marked as completed. Thank you for your visit!",
                [{ text: "OK" }],
              );

              // Refresh bookings
              fetchAppointments();
            } catch (err) {
              console.error("Error completing booking:", err);
              Alert.alert("Error", "Failed to mark booking as completed");
            }
          },
        },
      ],
    );
  };

  const handleSubmitRating = async ({ rating, review }) => {
    try {
      if (!selectedBooking) {
        Alert.alert("Error", "No booking selected");
        return;
      }

      const feedbackData = {
        rating: rating,
        review_text: review || null,
        customer: customer?.data?.customer_id,
        booking: selectedBooking.id,
        stylist: selectedBooking.stylistId,
      };

      await axios.post("https://yaslaservice.com:81/feedbacks/", feedbackData);
      Alert.alert("Thank You!", `You rated this booking ${rating} stars`);
    } catch (error) {
      Alert.alert("Error", "Failed to submit rating. Please try again.");
    } finally {
      setShowRatingModal(false);
    }
  };

  // Payment Modal Component
  const PaymentModal = () => (
    <Modal
      visible={showPaymentModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => {
        setShowPaymentModal(false);
        setSelectedBookingForPayment(null);
      }}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Confirm Your Booking</Text>
            <TouchableOpacity
              onPress={() => {
                setShowPaymentModal(false);
                setSelectedBookingForPayment(null);
              }}
              style={styles.closeButton}
            >
              <MaterialIcons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalScrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.modalContent}
          >
            {selectedBookingForPayment && (
              <>
                <View style={styles.paymentCard}>
                  <Text style={styles.paymentCardTitle}>
                    {selectedBookingForPayment.salon}
                  </Text>
                  <Text style={styles.paymentSubText}>
                    {selectedBookingForPayment.location}
                  </Text>
                </View>

                <View style={styles.paymentCard}>
                  <Text style={styles.paymentCardTitle}>Hairstylist</Text>
                  <View style={[styles.paymentRow, { marginTop: 10 }]}>
                    <View style={styles.paymentAvatar} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.paymentStylistName}>
                        {selectedBookingForPayment.stylist}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.paymentCard}>
                  <Text style={styles.paymentCardTitle}>Booking Date</Text>
                  <Text style={styles.paymentBigDate}>
                    {moment(selectedBookingForPayment.date).format(
                      "MMMM D, YYYY",
                    )}
                  </Text>
                  <Text style={styles.paymentTimeText}>
                    ⏰ {selectedBookingForPayment.timeslot}
                  </Text>
                </View>

                <View style={styles.paymentCard}>
                  <Text style={styles.paymentCardTitle}>Services</Text>
                  <View style={styles.paymentServiceRow}>
                    <Text style={styles.paymentServiceText}>
                      {selectedBookingForPayment.service}
                    </Text>
                    <Text style={styles.paymentPriceText}>
                      ₹{selectedBookingForPayment.bill_amount.toLocaleString()}
                    </Text>
                  </View>
                </View>

                <View style={[styles.paymentCard, styles.paymentTotalCard]}>
                  <Text style={styles.paymentTotalText}>Total Amount</Text>
                  <Text style={styles.paymentTotalAmount}>
                    ₹{selectedBookingForPayment.bill_amount.toLocaleString()}
                  </Text>
                </View>
              </>
            )}
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={[
                styles.confirmPaymentButton,
                processingPayment && styles.disabledButton,
              ]}
              onPress={handlePayment}
              disabled={processingPayment}
            >
              {processingPayment ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.confirmPaymentButtonText}>
                  Proceed to Pay
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // CCAvenue Payment Modal - SIMPLIFIED (No loading spinner)
  const CCAvenuePaymentModal = () => {
    if (!showCCAPayment) return null;

    return (
      <Modal
        visible={showCCAPayment}
        animationType="slide"
        onRequestClose={handleWebViewClose}
        statusBarTranslucent={true}
      >
        <SafeAreaView style={styles.webviewSafeArea}>
          <View style={styles.webviewContainer}>
            <View style={styles.webviewHeader}>
              <TouchableOpacity
                onPress={handleWebViewClose}
                style={styles.closeButton}
              >
                <MaterialIcons name="close" size={24} color="#333" />
              </TouchableOpacity>
              <Text style={styles.webviewTitle}>Secure Payment</Text>
              <View style={styles.headerSpacer} />
            </View>

            <View style={styles.webviewContent}>
              {paymentUrl ? (
                <WebView
                  ref={webViewRef}
                  source={{ html: paymentUrl }}
                  style={styles.webview}
                  onNavigationStateChange={handleWebViewNavigationStateChange}
                  onError={(syntheticEvent) => {
                    const { nativeEvent } = syntheticEvent;
                    console.error("WebView error:", nativeEvent);
                    Alert.alert("Error", "Failed to load payment page");
                    handleWebViewClose();
                  }}
                  onLoadEnd={() => {
                    console.log("WebView loaded successfully");
                  }}
                  javaScriptEnabled={true}
                  domStorageEnabled={true}
                  startInLoadingState={false}
                  originWhitelist={["https://*", "http://*", "about:*"]}
                  mixedContentMode="always"
                  allowsBackForwardNavigationGestures={true}
                  scalesPageToFit={true}
                  useWebKit={true}
                />
              ) : (
                <View style={styles.noPaymentContent}>
                  <MaterialIcons
                    name="error-outline"
                    size={60}
                    color="#F44336"
                  />
                  <Text style={styles.errorText}>
                    No payment data available
                  </Text>
                  <TouchableOpacity
                    style={styles.retryButton}
                    onPress={handleWebViewClose}
                  >
                    <Text style={styles.retryButtonText}>Close</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, { borderLeftColor: getStatusColor(item.status) }]}
      onPress={() => navigation.navigate("BookingSummary", { booking: item })}
      activeOpacity={0.8}
    >
      <View style={styles.cardHeader}>
        <View style={styles.serviceIcon}>
          <MaterialIcons
            name={getServiceIcon(item.service)}
            size={24}
            color={getStatusColor(item.status)}
          />
        </View>
        <View style={styles.serviceInfo}>
          <Text style={styles.salonName}>{item.salon}</Text>
          <Text style={styles.serviceText}>
            {item.serviceCount > 1
              ? `${item.serviceCount} services • ${item.stylist}`
              : `${item.service} • ${item.stylist}`}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) + "20" },
          ]}
        >
          <Text
            style={[styles.statusText, { color: getStatusColor(item.status) }]}
          >
            {item.status}
          </Text>
        </View>
      </View>

      <Text style={styles.bookingIdText}>Booking ID: {item.id}</Text>

      <View style={styles.cardBody}>
        <View style={styles.dateTimeSection}>
          <View style={styles.dateTimeContainer}>
            <MaterialIcons name="calendar-today" size={16} color="#666" />
            <Text style={styles.dateText}>
              {moment(item.date).format("MMM D, YYYY")}
            </Text>
            <MaterialIcons
              name="access-time"
              size={16}
              color="#666"
              style={styles.timeIcon}
            />
            <Text style={styles.timeText}>{item.timeslot}</Text>
          </View>

          {item.status === "Confirmed" && (
            <View style={styles.serviceStartContainer}>
              <Text style={styles.serviceStartLabel}>Service Start At:</Text>
              <Text style={styles.serviceStartTime}>{item.graceTime}</Text>
            </View>
          )}
        </View>

        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Amount</Text>
          <Text style={styles.priceValue}>
            ₹{item.bill_amount.toLocaleString()}
          </Text>
        </View>
      </View>

      <View style={styles.locationContainer}>
        <MaterialIcons name="location-on" size={16} color="#666" />
        <Text style={styles.locationText}>{item.location}</Text>
      </View>

      {item.status === "Confirmed" && (
        <View style={styles.iconsContainer}>
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              openMaps(item.SalonLatitude, item.SalonLongitude, item.salon);
            }}
            style={styles.iconButton}
          >
            <FontAwesome name="map-marker" size={20} color="#ff0000" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              if (item.stylistPhoneNumber) {
                openWhatsApp(item.stylistPhoneNumber);
              } else {
                Alert.alert(
                  "Phone Not Available",
                  "Stylist phone number is not available",
                );
              }
            }}
            style={styles.iconButton}
          >
            <FontAwesome name="whatsapp" size={20} color="#25D366" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              if (item.stylistPhoneNumber) {
                makeCall(item.stylistPhoneNumber);
              } else {
                Alert.alert(
                  "Phone Not Available",
                  "Stylist phone number is not available",
                );
              }
            }}
            style={styles.iconButton}
          >
            <FontAwesome name="phone" size={20} color="#000000" />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.cardFooter}>
        {item.status === "Confirmed" && (
          <View style={styles.paymentButtonsContainer}>
            <TouchableOpacity
              style={styles.payLaterButton}
              onPress={(e) => {
                e.stopPropagation();
                handlePayLater(item);
              }}
            >
              <Text style={styles.payLaterButtonText}>Direct Payment</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.payNowButton}
              onPress={(e) => {
                e.stopPropagation();
                handlePayNow(item);
              }}
            >
              <Text style={styles.payNowButtonText}>Pay Online</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {item.status === "Pending" && countdowns[item.id] > 0 && (
        <View style={styles.countdownContainer}>
          <MaterialIcons name="access-time" size={16} color="#FF9800" />
          <Text style={styles.countdownText}>
            Please wait for {countdowns[item.id]}s for stylist to accept
          </Text>
        </View>
      )}

      <View style={styles.actionButtons}>
        {item.status === "Completed" && (
          <TouchableOpacity
            style={styles.rateButton}
            onPress={(e) => {
              e.stopPropagation();
              handleRateBooking(item);
            }}
          >
            <View style={styles.rateButtonContent}>
              <MaterialIcons name="star" size={20} color="#FFD700" />
              <Text style={styles.rateButtonText}>Rate Us</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text>Loading your bookings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !refreshing) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <MaterialIcons name="error-outline" size={50} color="#F44336" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => fetchAppointments()}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#e9ecf0ff" />
      <View style={styles.container}>
        <Text style={styles.heading}>My Bookings</Text>

        <View style={styles.tabContainer}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tabButton,
                selectedTab === tab && styles.activeTabButton,
              ]}
              onPress={() => setSelectedTab(tab)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.tabText,
                  selectedTab === tab && styles.activeTabText,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <FlatList
          data={filteredBookings}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#2F4EAA"]}
              tintColor="#2F4EAA"
              title="Pull to refresh"
              titleColor="#2F4EAA"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialIcons name="event-busy" size={60} color="#E0E0E0" />
              <Text style={styles.emptyText}>
                {selectedTab === "All"
                  ? "No bookings found"
                  : `No ${selectedTab.toLowerCase()} bookings`}
              </Text>
              <TouchableOpacity
                style={styles.refreshButton}
                onPress={onRefresh}
              >
                <MaterialIcons name="refresh" size={20} color="#FFF" />
                <Text style={styles.refreshButtonText}>Refresh</Text>
              </TouchableOpacity>
            </View>
          }
        />
      </View>

      <RatingModal
        visible={showRatingModal}
        onClose={() => setShowRatingModal(false)}
        onSubmit={handleSubmitRating}
      />

      <PaymentModal />
      <CCAvenuePaymentModal />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#e9ecf0ff" },
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
  heading: {
    fontSize: 24,
    fontFamily: "Inter_600Bold",
    color: "#333",
    marginBottom: 24,
  },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    backgroundColor: "#FFF",
    borderRadius: 10,
    padding: 5,
    elevation: 2,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  activeTabButton: { backgroundColor: "#2F4EAA" },
  tabText: { fontSize: 14, fontFamily: "Inter_500Medium", color: "#666" },
  activeTabText: { color: "#FFF", fontFamily: "Inter_600SemiBold" },
  listContent: { paddingBottom: 30 },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    elevation: 2,
  },
  bookingIdText: {
    fontSize: 14,
    color: "black",
    marginBottom: 6,
    fontFamily: "Inter_600SemiBold",
  },
  cardHeader: { flexDirection: "row", marginBottom: 12 },
  serviceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  serviceInfo: { flex: 1, justifyContent: "center" },
  salonName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#333",
    marginBottom: 2,
  },
  serviceText: { fontSize: 14, color: "#666", fontFamily: "Inter_400Regular" },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  cardBody: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  dateTimeSection: {
    flex: 1,
  },
  dateTimeContainer: { flexDirection: "row", alignItems: "center" },
  dateText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 4,
    fontFamily: "Inter_400Regular",
  },
  timeIcon: { marginLeft: 12 },
  timeText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 4,
    fontFamily: "Inter_400Regular",
  },
  priceContainer: { alignItems: "flex-end" },
  priceLabel: { fontSize: 12, color: "#888", fontFamily: "Inter_400Regular" },
  priceValue: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#333" },
  iconsContainer: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    marginVertical: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#F0F0F0",
  },
  iconButton: {
    marginRight: 20,
    padding: 8,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
  },
  paymentButtonsContainer: {
    flexDirection: "row",
    gap: 10,
    flex: 1,
    justifyContent: "flex-end",
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 4,
    fontFamily: "Inter_400Regular",
  },
  payNowButton: {
    backgroundColor: "#2F4EAA",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  payNowButtonText: {
    color: "#FFF",
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  payLaterButton: {
    backgroundColor: "#FF9800",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  payLaterButtonText: {
    color: "#FFF",
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  countdownContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    padding: 8,
    backgroundColor: "#FFF3E0",
    borderRadius: 8,
  },
  countdownText: {
    marginLeft: 6,
    fontSize: 13,
    color: "#FF9800",
    fontFamily: "Inter_500Medium",
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
  },
  rateButton: {
    backgroundColor: "#FFF8E1",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  rateButtonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  rateButtonText: {
    color: "#FBC02D",
    fontFamily: "Inter_600SemiBold",
    marginLeft: 6,
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: "#F44336",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#2F4EAA",
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  retryButtonText: {
    color: "#FFF",
    fontFamily: "Inter_600SemiBold",
  },
  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: "#999",
    fontFamily: "Inter_500Medium",
  },
  serviceStartContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    marginLeft: 20,
  },
  serviceStartLabel: {
    fontSize: 13,
    color: "#444",
    fontFamily: "Inter_500Medium",
    marginRight: 6,
  },
  serviceStartTime: {
    fontSize: 13,
    color: "#2F4EAA",
    fontFamily: "Inter_600SemiBold",
  },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2F4EAA",
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  refreshButtonText: {
    color: "#FFF",
    fontFamily: "Inter_600SemiBold",
    marginLeft: 8,
  },

  // Payment Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: "#333",
  },
  closeButton: {
    padding: 4,
  },
  modalScrollView: {
    maxHeight: 400,
  },
  modalContent: {
    padding: 16,
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  confirmPaymentButton: {
    backgroundColor: "#2F4EAA",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: "#8c9dc5",
  },
  confirmPaymentButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },

  // Payment Card Styles
  paymentCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  paymentCardTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    marginBottom: 6,
    color: "#333",
  },
  paymentSubText: {
    fontSize: 13,
    color: "gray",
    fontFamily: "Inter_400Regular",
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  paymentAvatar: {
    width: 45,
    height: 45,
    borderRadius: 22,
    backgroundColor: "#E0E0E0",
    marginRight: 10,
  },
  paymentStylistName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  paymentBigDate: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: "#222",
    marginTop: 5,
  },
  paymentTimeText: {
    fontSize: 14,
    color: "#555",
    marginTop: 4,
    fontFamily: "Inter_400Regular",
  },
  paymentServiceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  paymentServiceText: {
    fontSize: 14,
    color: "#444",
    fontFamily: "Inter_400Regular",
  },
  paymentPriceText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#222",
  },
  paymentTotalCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paymentTotalText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#333",
  },
  paymentTotalAmount: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },

  // WebView Styles
  webviewSafeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  webviewContainer: {
    flex: 1,
  },
  webviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: "#f8f8f8",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  webviewTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#333",
  },
  headerSpacer: {
    width: 40,
  },
  webviewContent: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  noPaymentContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
});

export default CustomerBookings;
