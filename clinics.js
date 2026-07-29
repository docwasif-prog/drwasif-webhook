// Static clinic + doctor info pulled from https://drwasif.online/
// Edit this file whenever timings/locations change — no code logic lives here.

module.exports = {
  doctorName: "Dr. Wasif Iqbal",
  doctorWhatsApp: process.env.DOCTOR_WHATSAPP_NUMBER || "923346534004", // no "+", no spaces
  onlineHours: "9:00 AM – 11:00 PM, daily",
  bookingUrl: "https://drwasif.online/app.html",
  marhamUrl: "https://www.marham.pk/doctors/faisalabad/pediatrician/dr-wasif-iqbal",
  oladocUrl: "https://oladoc.com/pakistan/faisalabad/dr/pediatrician/wasif-iqbal-pediatrician/1290016",
  clinics: [
    {
      name: "Islamabad Diagnostic Center (IDC)",
      days: "Mon–Sat",
      time: "2:00 PM – 6:00 PM",
      address: "Susan Road, Madina Town, Faisalabad",
      phone: "+92 345 0048037"
    },
    {
      name: "Hajra Karim Hospital",
      days: "Mon–Sat",
      time: "7:30 PM – 9:45 PM",
      address: "Batala Colony, Babar Chowk, Faisalabad",
      phone: "+92 302 8699277"
    },
    {
      name: "Mujahid Hospital",
      days: "Mon–Sat",
      time: "10:00 PM – 11:00 PM",
      address: "Madina Town, Faisalabad",
      phone: "+92 41 8737959"
    }
  ]
};
