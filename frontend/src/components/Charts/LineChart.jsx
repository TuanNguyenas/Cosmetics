import React from 'react';
import { Line } from 'react-chartjs-2';

const LineChart = ({ data, options }) => {
  if (!data) return null;
  
  return <Line data={data} options={options} />;
};

export default LineChart;
