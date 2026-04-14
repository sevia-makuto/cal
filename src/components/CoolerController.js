// components/CoolerControl.js
import React, { useState } from 'react';

const CoolerControl = ({ onNotification, items, setItems }) => {
  const [coolers, setCoolers] = useState({
    fish: { running: false, temp: 2 },
    milk: { running: false, temp: 4 },
    vegetable: { running: false, temp: 5 },
    fruit: { running: false, temp: 6 },
  });
  
  const [temperatureRanges, setTemperatureRanges] = useState({
    fish: { min: 0, max: 4 },
    milk: { min: 2, max: 6 },
    vegetable: { min: 3, max: 7 },
    fruit: { min: 4, max: 8 },
  });
  
  const [apiKeys, setApiKeys] = useState({
    cloudService: '',
    iotAgent: '',
  });
  
  const [logs, setLogs] = useState([]);
  const [selectedCooler, setSelectedCooler] = useState('fish');
  const [newMin, setNewMin] = useState('');
  const [newMax, setNewMax] = useState('');

  const toggleCooler = (category) => {
    setCoolers(prev => ({
      ...prev,
      [category]: { ...prev[category], running: !prev[category].running }
    }));
    const action = !coolers[category].running ? 'Started' : 'Stopped';
    const message = `${action} ${category} cooler`;
    addLog(message);
    onNotification(`Cooler ${action.toLowerCase()}: ${category}`);
    
    // Send to cloud if API key exists
    if (apiKeys.cloudService) {
      console.log('Sending to cloud:', message);
    }
  };

  const addLog = (message) => {
    const newLog = {
      id: Date.now(),
      message,
      timestamp: new Date().toLocaleTimeString(),
    };
    setLogs(prev => [newLog, ...prev].slice(0, 20));
  };

  const updateTemperatureRange = () => {
    if (newMin !== '' && newMax !== '') {
      const min = parseFloat(newMin);
      const max = parseFloat(newMax);
      if (min < max) {
        setTemperatureRanges(prev => ({
          ...prev,
          [selectedCooler]: { min, max }
        }));
        
        // Update all items in this category with new ranges
        const updatedItems = items.map(item => {
          if (item.category === selectedCooler) {
            return { ...item, tempMin: min, tempMax: max };
          }
          return item;
        });
        setItems(updatedItems);
        
        addLog(`Updated ${selectedCooler} temperature range: ${min}°C - ${max}°C`);
        onNotification(`Temperature range updated for ${selectedCooler}`);
        setNewMin('');
        setNewMax('');
      } else {
        alert('Minimum temperature must be less than maximum temperature');
      }
    }
  };

  const getCoolerIcon = (category) => {
    const icons = { fish: '🐟', milk: '🥛', vegetable: '🥬', fruit: '🍎' };
    return icons[category];
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4">
        <h3 className="text-xl font-bold">IoT Agent - Cooler Control System</h3>
        <p className="text-blue-100 text-sm">Monitor and control your cooling units</p>
      </div>
      
      <div className="p-6">
        {/* Cooler Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {Object.keys(coolers).map(category => (
            <div key={category} className={`border rounded-lg p-4 ${coolers[category].running ? 'bg-green-50 border-green-300' : 'bg-gray-50 border-gray-300'}`}>
              <div className="flex justify-between items-center mb-3">
                <div>
                  <span className="text-2xl mr-2">{getCoolerIcon(category)}</span>
                  <span className="font-semibold capitalize">{category}</span>
                </div>
                <div className={`w-3 h-3 rounded-full ${coolers[category].running ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
              </div>
              
              <div className="space-y-2 mb-3">
                <div className="flex justify-between text-sm">
                  <span>Temperature:</span>
                  <span className="font-bold">{coolers[category].temp}°C</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Range:</span>
                  <span>{temperatureRanges[category].min}°C - {temperatureRanges[category].max}°C</span>
                </div>
              </div>
              
              <button
                onClick={() => toggleCooler(category)}
                className={`w-full py-2 rounded-lg font-semibold transition duration-200 ${
                  coolers[category].running 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : 'bg-green-500 hover:bg-green-600 text-white'
                }`}
              >
                {coolers[category].running ? 'Stop Cooler' : 'Start Cooler'}
              </button>
            </div>
          ))}
        </div>
        
        {/* Temperature Range Configuration */}
        <div className="border-t pt-6 mb-6">
          <h4 className="font-semibold text-gray-800 mb-3">Configure Temperature Ranges</h4>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[150px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Cooler</label>
              <select
                value={selectedCooler}
                onChange={(e) => setSelectedCooler(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="fish">🐟 Fish Cooler</option>
                <option value="milk">🥛 Milk Cooler</option>
                <option value="vegetable">🥬 Vegetable Cooler</option>
                <option value="fruit">🍎 Fruit Cooler</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min °C</label>
              <input
                type="number"
                step="0.1"
                placeholder="Min"
                value={newMin}
                onChange={(e) => setNewMin(e.target.value)}
                className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max °C</label>
              <input
                type="number"
                step="0.1"
                placeholder="Max"
                value={newMax}
                onChange={(e) => setNewMax(e.target.value)}
                className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={updateTemperatureRange}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              Update Range
            </button>
          </div>
        </div>
        
        {/* API Configuration */}
        <div className="border-t pt-6 mb-6">
          <h4 className="font-semibold text-gray-800 mb-3">Cloud Integration</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cloud Service API Key</label>
              <input
                type="password"
                placeholder="Enter your cloud service API key"
                value={apiKeys.cloudService}
                onChange={(e) => setApiKeys({...apiKeys, cloudService: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">IoT Agent API Key</label>
              <input
                type="password"
                placeholder="Enter your IoT agent API key"
                value={apiKeys.iotAgent}
                onChange={(e) => setApiKeys({...apiKeys, iotAgent: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {apiKeys.cloudService && (
              <div className="text-xs text-green-600">✓ Cloud integration ready</div>
            )}
          </div>
        </div>
        
        {/* Activity Logs */}
        <div className="border-t pt-6">
          <h4 className="font-semibold text-gray-800 mb-3">Activity Logs</h4>
          <div className="bg-gray-50 rounded-lg p-3 max-h-48 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-gray-400 text-sm text-center">No logs yet</p>
            ) : (
              logs.map(log => (
                <div key={log.id} className="text-sm py-1 border-b border-gray-200 last:border-0">
                  <span className="text-gray-500">[{log.timestamp}]</span>{' '}
                  <span className="text-gray-700">{log.message}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoolerControl;