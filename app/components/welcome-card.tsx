"use client";

import React from "react";
import { motion } from "framer-motion";

interface WelcomeCardProps {
  title: string;
  description: string;
}

const WelcomeCard: React.FC<WelcomeCardProps> = ({ title, description }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="card p-6 mb-8"
    >
      <h2 className="card-title text-3xl font-semibold tracking-tight mb-4">
        {title}
      </h2>
      <p className="card-text text-lg leading-7">
        {description}
      </p>
    </motion.div>
  );
};

export default WelcomeCard;
