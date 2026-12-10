import React from 'react';
import './CareerFlowchart.css';

const CareerFlowchart = () => {
  return (
    <div className="career-flowchart">
      <div className="flowchart-header">
        <h1>Career Path Flowchart</h1>
        <p>Explore different career paths and their progression</p>
      </div>
      
      <div className="flowchart-container">
        <div className="flowchart-node start">
          <h3>Start</h3>
          <p>Choose Your Path</p>
        </div>
        
        <div className="flowchart-branches">
          <div className="branch">
            <div className="flowchart-node">
              <h4>Technology</h4>
              <p>Software Development, AI, Data Science</p>
            </div>
            <div className="flowchart-node">
              <h4>Healthcare</h4>
              <p>Medicine, Nursing, Research</p>
            </div>
            <div className="flowchart-node">
              <h4>Business</h4>
              <p>Management, Finance, Marketing</p>
            </div>
          </div>
          
          <div className="branch">
            <div className="flowchart-node">
              <h4>Education</h4>
              <p>Teaching, Administration, Research</p>
            </div>
            <div className="flowchart-node">
              <h4>Arts & Design</h4>
              <p>Creative, Visual Arts, Design</p>
            </div>
            <div className="flowchart-node">
              <h4>Engineering</h4>
              <p>Mechanical, Civil, Electrical</p>
            </div>
          </div>
        </div>
        
        <div className="flowchart-node end">
          <h3>Success</h3>
          <p>Achieve Your Career Goals</p>
        </div>
      </div>
    </div>
  );
};

export default CareerFlowchart;