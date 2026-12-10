import React from 'react';
import './ProblemStatement.css';

export const ProblemStatement = () => {
  const problems = [
    {
      image: '/lowenroll.jpg', // Changed from 'emoji' to 'image'
      title: 'Low Enrollment',
      description: 'Students unaware of government college benefits and quality programs.',
      color: 'red',
    },
    {
      image: '/highdroup.jpg', // Fixed typo: 'highdroup.jpg' to 'highdropout.jpg'
      title: 'High Dropout Rates',
      description: 'Lack of career clarity leads to frequent course changes and dropouts.',
      color: 'orange',
    },
    {
      image: '/carrierconf.jpg', // Fixed: 'carrierconf' to 'careerconf.jpg'
      title: 'Career Confusion',
      description: 'Students struggle to choose the right streams and understand job prospects.',
      color: 'yellow',
    },
    {
      image: '/girlsgap.jpg', // Fixed: 'girlsgap.jpg'
      title: "Girls' Education Gap",
      description: 'Transportation and safety concerns limit girls\' access to higher education.',
      color: 'purple',
    },
    {
      image: '/parentgap.jpg', // Fixed: 'parentgap.jpg'
      title: 'Parent Awareness Gap',
      description: 'Parents lack understanding of career opportunities and education value.',
      color: 'indigo',
    },
  ];

  return (
    <section className="problem-section">
      <div className="problem-container">
        <div className="problem-header">
          <h2 className="problem-title">The Hidden Crisis</h2>
        </div>

        <div className="problem-grid">
          {problems.map((problem, index) => (
            <div key={index} className={`problem-card ${problem.color}`}>
              {/* Using img tag to display images */}
              <div className="problem-image">
                <img 
                  src={problem.image} 
                  alt={problem.title}
                  className="problem-img"
                />
              </div>
              <h4>{problem.title}</h4>
              <p>{problem.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};