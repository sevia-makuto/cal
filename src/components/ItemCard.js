// components/ItemCard.js
import React from 'react';

const ItemCard = ({ item, onEdit, onDelete }) => {
  const getCategoryStyles = () => {
    switch(item.category) {
      case 'fish':
        return { bg: 'bg-blue-50', border: 'border-blue-200', icon: '🐟', color: 'text-blue-700' };
      case 'milk':
        return { bg: 'bg-gray-50', border: 'border-gray-200', icon: '🥛', color: 'text-gray-700' };
      case 'vegetable':
        return { bg: 'bg-green-50', border: 'border-green-200', icon: '🥬', color: 'text-green-700' };
      case 'fruit':
        return { bg: 'bg-orange-50', border: 'border-orange-200', icon: '🍎', color: 'text-orange-700' };
      default:
        return { bg: 'bg-gray-50', border: 'border-gray-200', icon: '📦', color: 'text-gray-700' };
    }
  };

  const styles = getCategoryStyles();
  const isExpired = new Date(item.expirationDate) < new Date();
  const isExpiringSoon = !isExpired && (new Date(item.expirationDate) - new Date()) < 3 * 24 * 60 * 60 * 1000;
  const isTempWarning = item.temperature < item.tempMin || item.temperature > item.tempMax;

  return (
    <div className={`${styles.bg} border ${styles.border} rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden`}>
      <div className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{styles.icon}</span>
            <h3 className={`font-bold text-lg ${styles.color} capitalize`}>{item.name}</h3>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onEdit}
              className="text-blue-600 hover:text-blue-800 transition p-1 text-lg"
              title="Edit"
            >
              ✏️
            </button>
            <button
              onClick={onDelete}
              className="text-red-600 hover:text-red-800 transition p-1 text-lg"
              title="Delete"
            >
              🗑️
            </button>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Temperature:</span>
            <span className={`font-semibold ${isTempWarning ? 'text-red-600' : 'text-gray-800'}`}>
              {item.temperature}°C
              {isTempWarning && ' ⚠️'}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Expires:</span>
            <span className={`font-semibold ${isExpired ? 'text-red-600' : isExpiringSoon ? 'text-orange-600' : 'text-gray-800'}`}>
              {new Date(item.expirationDate).toLocaleDateString()}
              {isExpired && ' (Expired)'}
              {isExpiringSoon && !isExpired && ' (Soon!)'}
            </span>
          </div>
          
          <div className="pt-2 border-t border-gray-200">
            <div className="text-xs text-gray-500">
              Ideal range: {item.tempMin}°C - {item.tempMax}°C
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemCard;