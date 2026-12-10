import React from "react";
import "./Collab.css";

import a from "../components/file/a.jpg";
import b from "../components/file/b.jpg";
import c from "../components/file/c.jpg";
import d from "../components/file/d.jpg";
import e from "../components/file/e.jpg";
import f from "../components/file/f.jpg";
import g from "../components/file/g.jpg";
import h from "../components/file/h.jpg";

const images = [a, b, c, d, e, f, g, h];

const Collab = () => {
  return (
    <section className="collab-section">
      <h2 className="collab-title">Recognition & Collaborations</h2>

      <div className="slider">
        <div className="slider-track">
          {images.concat(images).map((img, index) => (
            <div className="slide" key={index}>
              <img src={img} alt="collab logo" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Collab;
