import "../../../styles/loginstyle.css";

const Card = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      {/* BACKGROUND */}
      <div className="bg-grid-fade"></div>

      {/* CONTENT */}
      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <div className="w-[360px] bg-white p-[30px] rounded-[12px] shadow-[0_10px_25px_rgba(0,0,0,0.08)] border border-gray-200 transition-all duration-300">
          
          {children} {/*  Inject form here */}

        </div>
      </div>
    </>
  );
};

export default Card;