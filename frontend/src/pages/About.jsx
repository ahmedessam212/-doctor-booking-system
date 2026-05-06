import { assets } from "../assets/assets_frontend/assets";

const About = () => {
  return (
    <div>
      <div className="text-center text-2xl pt-10 text-gray-500">
        <p>
          ABOUT <span className="text-gray-700 font-medium">US</span>
        </p>
      </div>

      <div className="my-10 flex flex-col md:flex-row gap-12">
        <img
          className="w-full md:max-w-[360px]"
          src={assets.about_image}
          alt=""
        />
        <div className="flex flex-col justify-center gap-6 md:w-2/4 text-sm text-gray-600">
          <p>
            Welcome to NMU_QuickClinic, a healthcare appointment management system developed by a student team at New Mansoura University as part of the Advanced Web Programming course.
          </p>
          <p>
            NMU_QuickClinic aims to simplify the process of booking doctor appointments and managing healthcare interactions in a modern and user-friendly way.
          </p>
          <p>
            This project represents our practical application of modern web technologies to build a real-world system that improves user experience and system efficiency.
          </p>
          <b className="text-gray-800">Our Vision</b>
          <p>
            Our vision is to create a seamless healthcare experience through technology, making it easier for users to connect with doctors and manage their appointments efficiently.
          </p>
        </div>
      </div>

      <div className="text-xl my-4">
        <p className="uppercase">
          Why <span className="text-gray-700 font-semibold">Choose Us</span>
        </p>
      </div>
      <div className="flex flex-col md:flex-row mb-20">
        <div className="border border-gray-300 px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white transition-all duration-300 text-gray-600 cursor-pointer">
          <b>Personalization:</b>
          <p>Providing simple tools to help users manage their appointments effectively.</p>
        </div>
        <div className="border border-gray-300 px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white transition-all duration-300 text-gray-600 cursor-pointer">
          <b>Access:</b>
          <p>Helping users connect with available doctors in an organized and clear way.</p>
        </div>
        <div className="border border-gray-300 px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white transition-all duration-300 text-gray-600 cursor-pointer">
          <b>Efficiency:</b>
          <p>Making appointment booking fast, simple, and suitable for all users.</p>
        </div>
      </div>
    </div>
  );
};

export default About;
