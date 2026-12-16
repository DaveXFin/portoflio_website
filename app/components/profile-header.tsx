"use client";
import Image from "next/image";
import { motion } from "framer-motion";

export default function ProfileHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="card p-6 flex flex-col gap-6 mb-12"
    >
      {/* Top row: image + name/subtitle */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
        <div className="shrink-0">
          <Image
            src="/profile.png"
            alt="David Xu - Software Developer"
            width={144}
            height={144}
            className="profile-image rounded-full object-cover"
            priority
            unoptimized
          />
        </div>

        <div className="flex-1 text-center md:text-left">
          <h1 className="card-title text-3xl font-semibold tracking-tight">
            David Xu
          </h1>
          <p className="card-text text-lg leading-7 mt-1">
            Software Developer & Digital Transformation Associate
          </p>
          <p className="card-meta mt-2">Amsterdam, Netherlands</p>
          <p className="card-text text-[15px] leading-6 mt-4">
            Welcome to my personal portfolio/blog where I share and showcase
            projects I've been working on. This is a casual space for me to
            document my journey as a junior developer. Currently I am working on
            expanding my skills in full-stack development and exploring
            opportunities in tech. I have an active travel planning app project
            which I am documenting on the blog section.
          </p>
        </div>
      </div>

      <p className="card-divider card-text text-[15px] leading-6 pt-6">
        My work experience and projects are below. Select a role to read the
        longer story behind it.
      </p>
    </motion.div>
  );
}
