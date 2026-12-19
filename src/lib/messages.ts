// Translate known application and server responses at render time, even after an error is shown.
const messages: Record<string, string> = {
  "Get this lesson from your teacher in Classroom sharing.": "Kunin ang araling ito sa guro sa Bahaginan sa klase.",
  "Could not check storage on this phone. Try again before saving.": "Hindi masuri ang espasyo sa telepono. Subukan muli bago magtabi.",
  "Free up storage on this phone, then try again.": "Magbakante ng espasyo sa teleponong ito at subukan muli.",
  "The lesson files do not match this app. Check for an app update on Wi-Fi.": "Hindi tugma ang mga aralin sa app. Tingnan sa Wi-Fi kung may bagong bersyon.",
  "Offline network stopped.": "Huminto ang offline na network.",
  "Bluetooth connection lost. Move closer, check the teacher’s code and try again.": "Naputol ang Bluetooth. Lumapit, suriin ang code ng guro at subukan muli.",
  "Bluetooth lessons require Android 10 or later. Use classroom Wi-Fi instead.": "Kailangan ng Android 10 pataas para sa Bluetooth. Gamitin ang Wi-Fi ng klase.",
  "Allow Nearby devices to receive Bluetooth lessons.": "Payagan ang Nearby devices para tumanggap ng mga aralin sa Bluetooth.",
  "On Android 10 or 11, allow Location for Bluetooth discovery. MangoMeow does not read your location.": "Sa Android 10 o 11, payagan ang Location para makahanap ng Bluetooth. Hindi binabasa ng MangoMeow ang iyong lokasyon.",
  "Could not connect. Keep both phones nearby with Bluetooth on. On Android 10 or 11, turn on Location for Bluetooth discovery.": "Hindi makakonekta. Paglapitin ang mga telepono at i-on ang Bluetooth. Sa Android 10 o 11, i-on ang Location para makahanap ng Bluetooth.",
  "Turn on Bluetooth and try again.": "I-on ang Bluetooth at subukan muli.",
  "Bluetooth timed out. Move closer and try the teacher’s current code.": "Lumampas sa oras ang Bluetooth. Lumapit at subukan ang kasalukuyang code ng guro.",
  "Allow Bluetooth for MangoMeow in Settings, then try again.": "Payagan ang Bluetooth para sa MangoMeow sa Settings at subukan muli.",
  "Turn on Bluetooth on both phones and try again.": "I-on ang Bluetooth sa dalawang telepono at subukan muli.",
  "This phone cannot use direct Bluetooth sharing.": "Hindi kaya ng teleponong ito ang direktang pagbabahagi sa Bluetooth.",
  "This phone could not open a Bluetooth channel.": "Hindi makapagsimula ng koneksyon sa Bluetooth ang teleponong ito.",
  "Could not start Bluetooth sharing.": "Hindi masimulan ang pagbabahagi sa Bluetooth.",
  "Bluetooth is busy. Move closer and try again.": "Abala ang Bluetooth. Lumapit at subukan muli.",
  "Bluetooth disconnected. Check the teacher’s code and try again.": "Nadiskonekta ang Bluetooth. Suriin ang code ng guro at subukan muli.",
  "Could not reach the teacher. Move closer and try again.": "Hindi makakonekta sa guro. Lumapit at subukan muli.",
  "Bluetooth sharing stopped.": "Huminto ang pagbabahagi sa Bluetooth.",
  "Camera unavailable. Allow camera access or paste the sharing code.": "Hindi magamit ang kamera. Payagang gamitin ito o i-paste ang code ng pagbabahagi.",
  "Close the app to stop sharing.": "Isara ang app para ihinto ang pagbabahagi.",
  "Sharing ended. Start again for a new code.": "Tapos na ang pagbabahagi. Magsimula muli para sa bagong code.",
  "Check your Wi-Fi and try again.": "Suriin ang Wi-Fi at subukan muli.",
  "Use the temporary sharing code shown in your teacher’s app.": "Gamitin ang pansamantalang code na makikita sa app ng guro.",
}

export function filMessage(text: string) {
  return Object.hasOwn(messages, text) ? messages[text] : text
}
