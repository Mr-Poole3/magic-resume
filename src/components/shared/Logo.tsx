"use client";
import React from "react";
import Image from "next/image";

interface LogoProps {
  size?: number;
  className?: string;
  onClick?: () => void;
}

const Logo: React.FC<LogoProps> = ({
  size = 100,
  className = "",
  onClick,
}) => {
  return (
    <Image
      src="/favicon.ico"
      width={size}
      height={size}
      className={className}
      alt="Logo"
      onClick={onClick}
      priority
    />
  );
};

export default Logo;
