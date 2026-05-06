import mongoose from "mongoose";
import bcrypt from "bcrypt";
import "dotenv/config";
import doctorModel from "./models/doctorModel.js";

const basePath = "http://localhost:8000/uploads/";

const doctors = [
  // 👨 9 MALE DOCTORS
  {
    name: "د. أحمد محمود",
    email: "ahmed.mahmoud@prescripto.com",
    speciality: "General physician",
    degree: "MBBS",
    experience: "4 سنوات",
    about:
      "طبيب عام يهتم بتشخيص الأمراض الشائعة ومتابعة الحالات المزمنة وتقديم رعاية صحية شاملة.",
    fees: 50,
    image: `${basePath}doc1_m.png`,
    address: { line1: "شارع التحرير", line2: "الدقي، الجيزة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. محمد علي",
    email: "mohamed.ali@prescripto.com",
    speciality: "Dermatologist",
    degree: "MBBS",
    experience: "3 سنوات",
    about:
      "متخصص في علاج مشاكل البشرة والشعر باستخدام أحدث التقنيات الطبية.",
    fees: 40,
    image: `${basePath}doc2_m.png`,
    address: { line1: "شارع فيصل", line2: "الجيزة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. كريم سامي",
    email: "karim.samy@prescripto.com",
    speciality: "Pediatricians",
    degree: "MBBS",
    experience: "2 سنوات",
    about:
      "طبيب أطفال يهتم بصحة الطفل منذ الولادة وحتى المراهقة.",
    fees: 45,
    image: `${basePath}doc3_m.png`,
    address: { line1: "مدينة نصر", line2: "القاهرة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. ياسر عبد الله",
    email: "yasser.abdullah@prescripto.com",
    speciality: "Neurologist",
    degree: "MBBS",
    experience: "5 سنوات",
    about:
      "متخصص في أمراض الجهاز العصبي والصداع المزمن والصرع.",
    fees: 70,
    image: `${basePath}doc4_m.png`,
    address: { line1: "المهندسين", line2: "الجيزة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. مصطفى خالد",
    email: "mostafa.khaled@prescripto.com",
    speciality: "Neurologist",
    degree: "MBBS",
    experience: "4 سنوات",
    about:
      "طبيب مخ وأعصاب متخصص في تشخيص وعلاج الحالات العصبية الدقيقة.",
    fees: 65,
    image: `${basePath}doc5_m.png`,
    address: { line1: "الدقي", line2: "الجيزة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. خالد إبراهيم",
    email: "khaled.ibrahim@prescripto.com",
    speciality: "General physician",
    degree: "MBBS",
    experience: "6 سنوات",
    about:
      "طبيب عام يقدم رعاية طبية شاملة ومتابعة الأمراض المزمنة.",
    fees: 50,
    image: `${basePath}doc6_m.png`,
    address: { line1: "شبرا", line2: "القاهرة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. عمرو حسن",
    email: "amr.hassan@prescripto.com",
    speciality: "Cardiologist",
    degree: "MBBS",
    experience: "7 سنوات",
    about:
      "متخصص في أمراض القلب وضغط الدم ومتابعة الحالات الحرجة.",
    fees: 80,
    image: `${basePath}doc7_m.png`,
    address: { line1: "مدينة نصر", line2: "القاهرة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. سامح فاروق",
    email: "sameh.farouk@prescripto.com",
    speciality: "Orthopedic",
    degree: "MBBS",
    experience: "5 سنوات",
    about:
      "طبيب عظام متخصص في إصابات العظام والمفاصل والكسور.",
    fees: 75,
    image: `${basePath}doc8_m.png`,
    address: { line1: "المعادي", line2: "القاهرة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. حسام نادر",
    email: "hossam.nader@prescripto.com",
    speciality: "General physician",
    degree: "MBBS",
    experience: "3 سنوات",
    about:
      "يقدم خدمات طبية عامة وتشخيص أولي دقيق للحالات المختلفة.",
    fees: 45,
    image: `${basePath}doc9_m.png`,
    address: { line1: "حلوان", line2: "القاهرة" },
    date: Date.now(),
    available: true,
  },

  // 👩 6 FEMALE DOCTORS
  {
    name: "د. منى حسن",
    email: "mona.hassan@prescripto.com",
    speciality: "Gynecologist",
    degree: "MBBS",
    experience: "3 سنوات",
    about:
      "طبيبة نساء وتوليد تقدم رعاية متكاملة للمرأة في جميع المراحل العمرية.",
    fees: 60,
    image: `${basePath}doc1_f.png`,
    address: { line1: "شارع الهرم", line2: "الجيزة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. ندى فؤاد",
    email: "nada.fouad@prescripto.com",
    speciality: "Gynecologist",
    degree: "MBBS",
    experience: "3 سنوات",
    about:
      "متخصصة في متابعة الحمل والولادة وصحة المرأة بشكل عام.",
    fees: 60,
    image: `${basePath}doc2_f.png`,
    address: { line1: "التجمع الخامس", line2: "القاهرة الجديدة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. هبة جمال",
    email: "heba.gamal@prescripto.com",
    speciality: "Dermatologist",
    degree: "MBBS",
    experience: "2 سنوات",
    about:
      "متخصصة في الجلدية والتجميل وعلاج مشاكل البشرة الحديثة.",
    fees: 50,
    image: `${basePath}doc3_f.png`,
    address: { line1: "المعادي", line2: "القاهرة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. سارة عبد الرحمن",
    email: "sara.abdelrahman@prescripto.com",
    speciality: "Pediatricians",
    degree: "MBBS",
    experience: "4 سنوات",
    about:
      "طبيبة أطفال تهتم بصحة ونمو الطفل منذ الولادة.",
    fees: 55,
    image: `${basePath}doc4_f.png`,
    address: { line1: "مدينة نصر", line2: "القاهرة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. مي أحمد",
    email: "mai.ahmed@prescripto.com",
    speciality: "Dermatologist",
    degree: "MBBS",
    experience: "1 سنة",
    about:
      "متخصصة في علاج مشاكل البشرة والبقع والتجميل غير الجراحي.",
    fees: 45,
    image: `${basePath}doc5_f.png`,
    address: { line1: "الزمالك", line2: "القاهرة" },
    date: Date.now(),
    available: true,
  },
  {
    name: "د. رنا مصطفى",
    email: "rana.mostafa@prescripto.com",
    speciality: "Gynecologist",
    degree: "MBBS",
    experience: "5 سنوات",
    about:
      "طبيبة نساء وتوليد بخبرة في متابعة الحمل والولادة الدقيقة.",
    fees: 65,
    image: `${basePath}doc6_f.png`,
    address: { line1: "التجمع الأول", line2: "القاهرة الجديدة" },
    date: Date.now(),
    available: true,
  },
];

const generateRandomAvailability = () => {
  const availability = [];
  const today = new Date();
  
  // Random timeframe: Next 7 to 14 days
  const numDays = Math.floor(Math.random() * 8) + 7; 
  
  const generateSlots = (isWeekend) => {
    const possibleSlots = [];
    let currentTime = new Date();
    currentTime.setHours(10, 0, 0, 0); // 10:00 AM
    
    const endTime = new Date();
    endTime.setHours(20, 30, 0, 0); // 8:30 PM
    
    while (currentTime <= endTime) {
      let hours = currentTime.getHours();
      const minutes = currentTime.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      
      hours = hours % 12;
      hours = hours ? hours : 12; // '0' should be '12'
      
      const strTime = hours.toString().padStart(2, '0') + ':' + minutes.toString().padStart(2, '0') + ' ' + ampm;
      possibleSlots.push(strTime);
      
      currentTime.setMinutes(currentTime.getMinutes() + 30);
    }
    
    // Reduce slots on weekends (1-3 slots) vs weekdays (3-8 slots)
    const maxSlots = isWeekend 
      ? Math.floor(Math.random() * 3) + 1  
      : Math.floor(Math.random() * 6) + 3; 
    
    for (let i = possibleSlots.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [possibleSlots[i], possibleSlots[j]] = [possibleSlots[j], possibleSlots[i]];
    }
    
    const selectedSlots = possibleSlots.slice(0, maxSlots);
    
    selectedSlots.sort((a, b) => {
        const parseTime = (time) => {
            const [timeStr, modifier] = time.split(' ');
            let [hours, minutes] = timeStr.split(':');
            hours = parseInt(hours, 10);
            if (hours === 12) {
                hours = modifier === 'AM' ? 0 : 12;
            } else if (modifier === 'PM') {
                hours += 12;
            }
            return hours * 60 + parseInt(minutes, 10);
        };
        return parseTime(a) - parseTime(b);
    });
    
    return selectedSlots;
  };
  
  for (let i = 1; i <= numDays; i++) {
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + i);
    
    const dayOfWeek = targetDate.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    if (isWeekend && Math.random() > 0.4) {
        continue;
    }
    
    const dateStr = targetDate.toISOString().split("T")[0];
    
    availability.push({
      date: dateStr,
      slots: generateSlots(isWeekend)
    });
  }
  
  return availability;
};

const seed = async () => {
  try {
    await mongoose.connect(`${process.env.MONGODB_URI}/prescripto`);
    console.log("Database connected!");

    const existing = await doctorModel.countDocuments();
    if (existing > 0) {
      console.log(`Database already has ${existing} doctor(s). Dropping and re-seeding to add appointments...`);
      await doctorModel.deleteMany({});
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("Doctor@123456", salt);

    const doctorsWithPassword = doctors.map((doc) => ({
      ...doc,
      password: hashedPassword,
      available_slots: generateRandomAvailability()
    }));

    await doctorModel.insertMany(doctorsWithPassword);
    console.log(`✅ Successfully seeded ${doctors.length} doctors with random appointment slots!`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  }
};

seed();
