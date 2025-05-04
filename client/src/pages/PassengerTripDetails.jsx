import React from 'react';
import DriverInfo from '../components/DriverInfo';
import '../components/DriverInfo.css';

const TripDetails = () => {
  // 使用我们数据库中实际的司机ID
  const driverId = '6816ecff5ee4b579fbcd4de1';

  return (
    <div className="trip-details">
      <h1>Trip Details</h1>
      {/* 这里可以放置其他同学完成的行程信息组件 */}
      <div className="trip-info">
        {/* 行程信息组件将放在这里 */}
      </div>
      
      {/* 司机信息组件 */}
      <DriverInfo driverId={driverId} />
      
      {/* 这里可以放置用户操作按钮组件 */}
      <div className="user-actions">
        {/* 用户操作按钮组件将放在这里 */}
      </div>
    </div>
  );
};

export default TripDetails; 