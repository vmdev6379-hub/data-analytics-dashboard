import React, { useState, useEffect } from 'react';
import { BarChart3, LineChart, PieChart, Upload, Database, TrendingUp, Users, DollarSign } from 'lucide-react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [data, setData] = useState([]);
  const [stats, setStats] = useState(null);
  const [correlation, setCorrelation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [chartType, setChartType] = useState('bar');
  const [xColumn, setXColumn] = useState('');
  const [yColumn, setYColumn] = useState('');
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    loadSampleData();
  }, []);

  const loadSampleData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/sample-data`);
      setData(response.data);
      await analyzeData(response.data);
    } catch (error) {
      console.error('Error loading sample data:', error);
    }
    setLoading(false);
  };

  const analyzeData = async (dataset) => {
    try {
      const [statsRes, corrRes] = await Promise.all([
        axios.post(`${API_URL}/analyze`, dataset),
        axios.post(`${API_URL}/correlation`, dataset)
      ]);
      setStats(statsRes.data);
      setCorrelation(corrRes.data);
      
      // Set default columns for chart
      const numericCols = Object.keys(statsRes.data.numeric_stats || {});
      if (numericCols.length >= 2) {
        setXColumn(numericCols[0]);
        setYColumn(numericCols[1]);
      }
    } catch (error) {
      console.error('Error analyzing data:', error);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const jsonData = JSON.parse(event.target.result);
          setData(jsonData);
          await analyzeData(jsonData);
        } catch (error) {
          alert('Please upload a valid JSON file');
        }
      };
      reader.readAsText(file);
    }
  };

  const generateChart = async () => {
    if (!xColumn || !yColumn) return;
    try {
      const response = await axios.post(`${API_URL}/chart-data?type=${chartType}&x=${xColumn}&y=${yColumn}`, data);
      setChartData(response.data);
    } catch (error) {
      console.error('Error generating chart:', error);
    }
  };

  useEffect(() => {
    if (xColumn && yColumn) {
      generateChart();
    }
  }, [xColumn, yColumn, chartType, data]);

  const renderChart = () => {
    const ChartComponent = chartType === 'bar' ? BarChart3 : chartType === 'line' ? LineChart : PieChart;
    
    if (chartData.length === 0) return <div className="text-gray-500">No data to display</div>;

    const maxValue = Math.max(...chartData.map(d => d.y));
    const minValue = Math.min(...chartData.map(d => d.y));

    return (
      <div className="chart-container">
        <svg width="100%" height="300" viewBox="0 0 600 300">
          {chartType === 'bar' && chartData.map((d, i) => {
            const barHeight = (d.y / maxValue) * 250;
            const x = i * (600 / chartData.length) + 20;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={280 - barHeight}
                  width={(600 / chartData.length) - 30}
                  height={barHeight}
                  fill="#3b82f6"
                  rx="4"
                />
                <text x={x + (600 / chartData.length) / 2} y="295" fontSize="10" textAnchor="middle" fill="#666">
                  {d.x}
                </text>
                <text x={x + (600 / chartData.length) / 2} y={275 - barHeight} fontSize="10" textAnchor="middle" fill="#333">
                  {d.y}
                </text>
              </g>
            );
          })}
          {chartType === 'line' && (
            <>
              <polyline
                fill="none"
                stroke="#3b82f6"
                strokeWidth="2"
                points={chartData.map((d, i) => {
                  const x = i * (600 / (chartData.length - 1)) + 20;
                  const y = 280 - ((d.y - minValue) / (maxValue - minValue || 1)) * 250;
                  return `${x},${y}`;
                }).join(' ')}
              />
              {chartData.map((d, i) => {
                const x = i * (600 / (chartData.length - 1)) + 20;
                const y = 280 - ((d.y - minValue) / (maxValue - minValue || 1)) * 250;
                return (
                  <circle key={i} cx={x} cy={y} r="4" fill="#3b82f6" />
                );
              })}
            </>
          )}
          {chartType === 'scatter' && chartData.map((d, i) => {
            const x = ((d.x - Math.min(...chartData.map(d => d.x))) / (Math.max(...chartData.map(d => d.x)) - Math.min(...chartData.map(d => d.x)) || 1)) * 550 + 25;
            const y = 280 - ((d.y - minValue) / (maxValue - minValue || 1)) * 250;
            return (
              <circle key={i} cx={x} cy={y} r="6" fill="#3b82f6" opacity="0.7" />
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <nav className="bg-black/30 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Database className="w-8 h-8 text-blue-400" />
            <h1 className="text-2xl font-bold text-white">Data Analytics Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer transition">
              <Upload className="w-4 h-4" />
              Upload JSON
              <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
            </label>
            <button
              onClick={loadSampleData}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
            >
              Load Sample Data
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center text-white text-xl">Loading data...</div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Rows</p>
                    <p className="text-3xl font-bold text-white">{stats?.rows || 0}</p>
                  </div>
                  <Database className="w-10 h-10 text-blue-400" />
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Columns</p>
                    <p className="text-3xl font-bold text-white">{stats?.columns || 0}</p>
                  </div>
                  <TrendingUp className="w-10 h-10 text-green-400" />
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Numeric Fields</p>
                    <p className="text-3xl font-bold text-white">{Object.keys(stats?.numeric_stats || {}).length}</p>
                  </div>
                  <DollarSign className="w-10 h-10 text-yellow-400" />
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Categorical Fields</p>
                    <p className="text-3xl font-bold text-white">{Object.keys(stats?.categorical_stats || {}).length}</p>
                  </div>
                  <Users className="w-10 h-10 text-purple-400" />
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 mb-8">
              <div className="border-b border-white/10">
                <div className="flex gap-4 p-4">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`px-4 py-2 rounded-lg transition ${activeTab === 'overview' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab('charts')}
                    className={`px-4 py-2 rounded-lg transition ${activeTab === 'charts' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
                  >
                    Charts
                  </button>
                  <button
                    onClick={() => setActiveTab('statistics')}
                    className={`px-4 py-2 rounded-lg transition ${activeTab === 'statistics' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
                  >
                    Statistics
                  </button>
                  <button
                    onClick={() => setActiveTab('correlation')}
                    className={`px-4 py-2 rounded-lg transition ${activeTab === 'correlation' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
                  >
                    Correlation
                  </button>
                </div>
              </div>

              <div className="p-6">
                {activeTab === 'overview' && (
                  <div>
                    <h3 className="text-xl font-bold text-white mb-4">Data Preview</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-white/20">
                            {stats?.column_names.map((col, i) => (
                              <th key={i} className="px-4 py-3 text-gray-300 font-semibold">{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {data.slice(0, 5).map((row, i) => (
                            <tr key={i} className="border-b border-white/10">
                              {stats?.column_names.map((col, j) => (
                                <td key={j} className="px-4 py-3 text-gray-400">{row[col]}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'charts' && (
                  <div>
                    <div className="flex gap-4 mb-6">
                      <select
                        value={chartType}
                        onChange={(e) => setChartType(e.target.value)}
                        className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                      >
                        <option value="bar">Bar Chart</option>
                        <option value="line">Line Chart</option>
                        <option value="scatter">Scatter Plot</option>
                      </select>
                      <select
                        value={xColumn}
                        onChange={(e) => setXColumn(e.target.value)}
                        className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                      >
                        <option value="">Select X Column</option>
                        {stats?.column_names.map((col) => (
                          <option key={col} value={col}>{col}</option>
                        ))}
                      </select>
                      <select
                        value={yColumn}
                        onChange={(e) => setYColumn(e.target.value)}
                        className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                      >
                        <option value="">Select Y Column</option>
                        {stats?.column_names.map((col) => (
                          <option key={col} value={col}>{col}</option>
                        ))}
                      </select>
                    </div>
                    {renderChart()}
                  </div>
                )}

                {activeTab === 'statistics' && (
                  <div>
                    <h3 className="text-xl font-bold text-white mb-4">Numeric Statistics</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Object.entries(stats?.numeric_stats || {}).map(([col, stat]) => (
                        <div key={col} className="bg-white/5 rounded-lg p-4 border border-white/10">
                          <h4 className="text-lg font-semibold text-blue-400 mb-3">{col}</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between text-gray-400">
                              <span>Mean:</span>
                              <span className="text-white">{stat.mean.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-400">
                              <span>Median:</span>
                              <span className="text-white">{stat.median.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-400">
                              <span>Std Dev:</span>
                              <span className="text-white">{stat.std.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-400">
                              <span>Min:</span>
                              <span className="text-white">{stat.min.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-400">
                              <span>Max:</span>
                              <span className="text-white">{stat.max.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'correlation' && correlation && (
                  <div>
                    <h3 className="text-xl font-bold text-white mb-4">Correlation Matrix</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-white/20">
                            <th className="px-4 py-3"></th>
                            {Object.keys(correlation).map((col) => (
                              <th key={col} className="px-4 py-3 text-gray-300 font-semibold">{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(correlation).map(([row, cols]) => (
                            <tr key={row} className="border-b border-white/10">
                              <td className="px-4 py-3 text-gray-300 font-semibold">{row}</td>
                              {Object.entries(cols).map(([col, value]) => (
                                <td key={col} className="px-4 py-3">
                                  <span
                                    className={`px-2 py-1 rounded ${
                                      value > 0.5 ? 'bg-green-500/30 text-green-300' :
                                      value < -0.5 ? 'bg-red-500/30 text-red-300' :
                                      'bg-gray-500/30 text-gray-300'
                                    }`}
                                  >
                                    {value.toFixed(2)}
                                  </span>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
