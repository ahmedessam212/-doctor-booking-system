import { useContext } from "react";
import { DoctorContext } from "../../context/DoctorContext";
import { useEffect } from "react";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";

const DoctorAppointments = () => {
  const { dToken, appointments, getAppointments, cancelAppointment, completeAppointment, acceptAppointment } = useContext(DoctorContext);
  const { currencySymbol, calculateAge, formatDateString } =
    useContext(AppContext);

  useEffect(() => {
    if (dToken) {
      getAppointments();
    }
  }, [dToken]);

  return (
    <div className="w-full max-w-6xl m-5">
      <p className="mb-3 text-lg font-medium">All Appointments</p>
      <div className="bg-white border border-gray-400 rounded text-sm min-h-[60vh] max-h-[80vh] overflow-y-scroll">
        <div className="max-sm:hidden grid grid-cols-[0.5fr_2fr_1fr_1fr_3fr_1fr_1fr] gap-1 py-3 px-6 border-b border-gray-400">
          <p>#</p>
          <p>Patient</p>
          <p>Payment</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>Fees</p>
          <p>Action</p>
        </div>
        {appointments.map((item, index) => (
          <div
            key={index}
            className="flex flex-wrap justify-between max-sm:gap-5 max-sm:text-base sm:grid sm:grid-cols-[0.5fr_2fr_1fr_1fr_3fr_1fr_1fr] gap-1 items-center text-gray-500 py-3 px-6 border-b border-gray-400 hover:bg-gray-50"
          >
            <p className="max-sm:hidden">{index + 1}</p>
            <div className="flex items-center gap-2">
              {item.userData.image ? (
                <img
                  className="w-8 rounded-full"
                  src={item.userData.image}
                  alt=""
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                  {item.userData.name[0]}
                </div>
              )}
              <p>{item.userData.name}</p>
            </div>
            <p
              className={`text-xs w-fit border px-2 rounded-full ${
                item.payment
                  ? "bg-green-400 text-white border-green-600"
                  : "text-primary border-primary"
              }`}
            >
              {item.payment ? "ONLINE" : "CASH"}
            </p>
            <p className="max-sm:hidden">{calculateAge(item.userData.dob)}</p>
            <div className="flex flex-col">
              <p>
                {formatDateString(item.slotDate)}, {item.slotTime}
              </p>
              {item.message && (
                <p className="text-xs text-gray-500 mt-1 italic" title={item.message}>
                  Note: {item.message.length > 20 ? item.message.substring(0, 20) + "..." : item.message}
                </p>
              )}
            </div>
            <p>
              {currencySymbol}
              {item.amount}
            </p>

            {item.cancelled ? (
              <p className="text-red-400 text-xs font-medium">Cancelled</p>
            ) : item.isCompleted ? (
              <p className="text-green-500 text-xs font-medium">Completed</p>
            ) : item.isAccepted ? (
              <div className="flex items-center gap-2">
                <p className="text-blue-500 text-xs font-medium">Accepted</p>
                <button 
                  onClick={() => completeAppointment(item._id)}
                  className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded border border-green-200 hover:bg-green-100 transition-colors"
                >
                  Complete
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => cancelAppointment(item._id)}
                  className="text-xs text-red-500 border border-red-500 rounded px-2 py-1 hover:bg-red-50 transition-colors"
                >
                  Reject
                </button>
                <button
                  onClick={() => acceptAppointment(item._id)}
                  className="text-xs text-green-500 border border-green-500 rounded px-2 py-1 hover:bg-green-50 transition-colors"
                >
                  Accept
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DoctorAppointments;
