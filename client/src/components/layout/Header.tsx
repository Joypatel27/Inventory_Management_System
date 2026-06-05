import React from "react";
import Logo from "../../assets/dashboardlogo.jpg";

const Header: React.FC = () => {
  return (
    <div className="fixed top-[20px] left-[20px] z-20">
      <img src={Logo} alt="logo" className="w-[35px]" />
    </div>
  );
};

export default Header;