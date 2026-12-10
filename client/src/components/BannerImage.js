import React, { useEffect, useState } from "react";
import img2 from "./photo.jpg.svg";
import "./Banner.css";

const images = [img2];

const BannerImage = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="banner-wrapper">

      {/* TEXT BOX */}
      <div className="banner-text">
        <h1>Connect. Grow. Give Back.</h1>
        <p>
          Unlocking student potential and empowering families to turn everyday aspirations 
          into extraordinary performance.
        </p>
      </div>

      {/* IMAGE */}
      <img
        src={images[index]}
        alt="Banner"
        className="banner-img fade"
      />
    </div>
  );
};

export default BannerImage;
