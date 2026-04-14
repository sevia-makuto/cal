// components/AddItemForm.js
import React, { useState } from 'react';

const AddItemForm = ({ item, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: item?.name || '',
    category: item?.category || 'vegetable',
    temperature: item?.temperature !== undefined ? item.temperature : 4,
    expirationDate: item?.expirationDate || '',
    tempMin: item?.tempMin !== undefined ? item.tempMin : 0,
    tempMax: item?.tempMax !== undefined ? item.tempMax : 10,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.expirationDate) {
      alert('Please fill in all required fields');
      return;
    }
    if (formData.tempMin >= formData.tempMax) {
      alert('Minimum temperature must be less than maximum temperature');
      return;
    }
    onSave(formData);
  };

  const categories = [
    { value: 'fish', label: 'Fish', icon: '🐟', defaultMin: 0, defaultMax: 4 },
    { value: 'milk', label: 'Milk & Dairy', icon: '🥛', defaultMin: 2, defaultMax: 6 },
    { value: 'vegetable', label: 'Vegetable', icon: '🥬', defaultMin: 3, defaultMax: 7 },
    { value: 'fruit', label: 'Fruit', icon: '🍎', defaultMin: 4, defaultMax: 8 },
  ];

  const handleCategoryChange = (categoryValue) => {
    const category = categories.find(c => c.value === categoryValue);
    setFormData({
      ...formData,
      category: categoryValue,
      tempMin: category.defaultMin,
      tempMax: category.defaultMax,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="bg-green-600 text-white p-4 rounded-t-xl">
          <h2 className="text-xl font-bold">{item ? 'Edit Item' : 'Add New Item'}</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">Item Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="e.g., Atlantic Salmon"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">Category *</label>
            <select
              value={formData.category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>
                  {cat.icon} {cat.label}
                </option>
              ))}
            </select>
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">Current Temperature (°C)</label>
            <input
              type="number"
              step="0.1"
              value={formData.temperature}
              onChange={(e) => setFormData({...formData, temperature: parseFloat(e.target.value)})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">Expiration Date *</label>
            <input
              type="date"
              value={formData.expirationDate}
              onChange={(e) => setFormData({...formData, expirationDate: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Min Temp (°C)</label>
              <input
                type="number"
                step="0.1"
                value={formData.tempMin}
                onChange={(e) => setFormData({...formData, tempMin: parseFloat(e.target.value)})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Max Temp (°C)</label>
              <input
                type="number"
                step="0.1"
                value={formData.tempMax}
                onChange={(e) => setFormData({...formData, tempMax: parseFloat(e.target.value)})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
          
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition duration-200 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200 font-semibold"
            >
              {item ? 'Update Item' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddItemForm;