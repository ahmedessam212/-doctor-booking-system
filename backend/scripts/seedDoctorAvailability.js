import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Construct __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env
dotenv.config({ path: path.join(__dirname, "../.env") });

// Import the Doctor model
import doctorModel from "../models/doctorModel.js";

const generateRandomAvailability = () => {
  const availability = [];
  const today = new Date();
  
  // Rules:
  // - Range: 10:00 AM -> 8:30 PM (10:00 to 20:30)
  // - Interval: 30 minutes
  // - Next 7-14 days
  // - Random 3-8 slots each day
  // - Bonus: avoid or reduce slots on weekends
  
  const numDays = Math.floor(Math.random() * 8) + 7; // 7 to 14 days
  
  const generateSlots = (isWeekend) => {
    const slots = [];
    let currentTime = new Date();
    currentTime.setHours(10, 0, 0, 0);
    const endTime = new Date();
    endTime.setHours(20, 30, 0, 0); // 8:30 PM
    
    const possibleSlots = [];
    while (currentTime <= endTime) {
      let hours = currentTime.getHours();
      const minutes = currentTime.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      
      const strTime = hours.toString().padStart(2, '0') + ':' + minutes.toString().padStart(2, '0') + ' ' + ampm;
      possibleSlots.push(strTime);
      
      currentTime.setMinutes(currentTime.getMinutes() + 30);
    }
    
    // Randomly select slots
    // Reduce slots on weekends (1-3 slots), weekdays (3-8 slots)
    const maxSlots = isWeekend 
      ? Math.floor(Math.random() * 3) + 1  // 1 to 3 slots
      : Math.floor(Math.random() * 6) + 3; // 3 to 8 slots
    
    // Shuffle possible slots to pick randomly
    for (let i = possibleSlots.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [possibleSlots[i], possibleSlots[j]] = [possibleSlots[j], possibleSlots[i]];
    }
    
    const selectedSlots = possibleSlots.slice(0, maxSlots);
    
    // Sort slots by time chronologically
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
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // Sunday = 0, Saturday = 6
    
    // Randomly skip some weekends entirely (40% chance to keep)
    if (isWeekend && Math.random() > 0.4) {
        continue;
    }
    
    // Format to ISO YYYY-MM-DD
    const dateStr = targetDate.toISOString().split("T")[0];
    
    availability.push({
      date: dateStr,
      slots: generateSlots(isWeekend)
    });
  }
  
  return availability;
};

const seedDoctorAvailability = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI is not defined in backend/.env");
    }
    
    console.log("Connecting to MongoDB...");
    await mongoose.connect(`${uri}/prescripto`);
    console.log("Connected to MongoDB successfully!");
    
    const doctors = await doctorModel.find({});
    console.log(`Found ${doctors.length} doctors in the database.\n`);
    
    let updatedCount = 0;
    let skippedCount = 0;
    
    for (const doctor of doctors) {
      // Check if available_slots is missing or empty
      if (!doctor.available_slots || doctor.available_slots.length === 0) {
        const newAvailability = generateRandomAvailability();
        doctor.available_slots = newAvailability;
        await doctor.save();
        updatedCount++;
        console.log(`✅ Updated availability for Dr. ${doctor.name} (${doctor.email})`);
      } else {
        skippedCount++;
        console.log(`⏩ Skipped Dr. ${doctor.name} (already has availability)`);
      }
    }
    
    console.log("\n-----------------------------------------");
    console.log("Seeding Summary:");
    console.log(`Total Doctors Processed: ${doctors.length}`);
    console.log(`Doctors Updated:         ${updatedCount}`);
    console.log(`Doctors Skipped:         ${skippedCount}`);
    console.log("-----------------------------------------");
    
  } catch (error) {
    console.error("Error seeding doctor availability:", error);
  } finally {
    console.log("\nDisconnecting from MongoDB...");
    await mongoose.disconnect();
    process.exit(0);
  }
};

seedDoctorAvailability();
