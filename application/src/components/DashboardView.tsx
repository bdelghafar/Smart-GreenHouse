import React, { useEffect, useState } from 'react';
import { Thermometer, Droplets, Wind, Activity, Zap, Waves, Sprout, Sun } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Cell } from 'recharts';
import { cn } from '@/src/lib/utils';
import { motion } from 'motion/react';

interface DashboardData {
  stats: {
    temp: number;
    humidity: number;
    soilMoisture: number;
    lightIntensity: number;
    plantHealth: number;
  };
  nutrients: Array<{ name: string; value: number; color: string }>;
  history: Array<{ time: string; temp: number; humidity: number }>;
}

export default function DashboardView() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      // COMMENT: Replace this fetch with real sensor data from your IoT backend
      const res = await fetch('/api/dashboard');
      const json = await res.json();
      setData(json);
    };
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!data) return <div className="p-8">Loading dashboard...</div>;

  const stats = [
    { label: 'Temperature', value: `${data.stats.temp.toFixed(1)}°C`, icon: Thermometer, color: 'text-orange-500', bg: 'bg-orange-500/10', trend: '+ 2.5% vs last hour' },
    { label: 'Humidity', value: `${data.stats.humidity.toFixed(1)}%`, icon: Droplets, color: 'text-blue-500', bg: 'bg-blue-500/10', trend: '- 1.2% vs last hour' },
    { label: 'Soil Moisture', value: `${data.stats.soilMoisture.toFixed(1)}%`, icon: Wind, color: 'text-emerald-500', bg: 'bg-emerald-500/10', trend: '+ 5.8% vs last hour' },
    { label: 'Light Intensity', value: `${data.stats.lightIntensity.toFixed(0)} lx`, icon: Sun, color: 'text-amber-500', bg: 'bg-amber-500/10', trend: 'Optimal' },
    { label: 'Plant Health', value: `${data.stats.plantHealth.toFixed(1)}%`, icon: Activity, color: 'text-rose-500', bg: 'bg-rose-500/10', trend: 'Stable' },
  ];

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Farm Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">Real-time monitoring & analytics</p>
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 text-xs font-medium rounded-full flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
            Live
          </span>
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02, translateY: -5 }}
            transition={{ delay: i * 0.1, type: "spring", stiffness: 300 }}
            className="bg-card border border-border p-6 rounded-2xl space-y-4 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex justify-between items-start">
              <span className="text-sm font-medium text-muted-foreground">{stat.label}</span>
              <motion.div 
                whileHover={{ rotate: 15 }}
                className={cn("p-2 rounded-xl", stat.bg)}
              >
                <stat.icon size={20} className={stat.color} />
              </motion.div>
            </div>
            <div>
              <motion.div 
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                className="text-2xl font-bold"
              >
                {stat.value}
              </motion.div>
              <p className="text-xs text-muted-foreground mt-1">{stat.trend}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-6"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-lg">Temperature Monitor</h3>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.history}>
                  <defs>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="time" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 12, fill: 'var(--foreground)'}} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 12, fill: 'var(--foreground)'}} 
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="temp" stroke="#f97316" fillOpacity={1} fill="url(#colorTemp)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-6"
          >
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <Sprout className="text-emerald-500" size={20} />
              Soil Nutrients (NPK)
            </h3>
            <div className="space-y-6">
              {data.nutrients.map((n) => (
                <div key={n.name} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground font-medium">{n.name}</span>
                    <span className="font-bold" style={{ color: n.color }}>{n.value}%</span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${n.value}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full" 
                      style={{ backgroundColor: n.color }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-6 h-fit"
        >
          <h4 className="text-sm font-medium mb-4 flex items-center gap-2">
            <Waves size={16} className="text-blue-500" />
            Water Reservoir
          </h4>
          <div className="relative h-64 w-full bg-muted rounded-xl overflow-hidden">
            <motion.div 
              initial={{ height: 0 }}
              animate={{ 
                height: '72%',
                backgroundColor: ['rgba(59, 130, 246, 0.4)', 'rgba(59, 130, 246, 0.5)', 'rgba(59, 130, 246, 0.4)']
              }}
              transition={{ 
                height: { duration: 1.5, ease: "easeInOut" },
                backgroundColor: { duration: 3, repeat: Infinity, ease: "linear" }
              }}
              className="absolute bottom-0 w-full flex items-center justify-center overflow-hidden"
            >
              {/* Wave effect overlay */}
              <motion.div 
                animate={{ 
                  x: [-100, 0],
                }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity, 
                  ease: "linear" 
                }}
                className="absolute top-0 left-0 w-[200%] h-4 bg-blue-400/20 blur-sm"
                style={{ borderRadius: '40% 40% 0 0' }}
              />
              
              <span className="text-2xl font-bold text-blue-700 dark:text-white relative z-10">72%</span>
            </motion.div>
          </div>
          <p className="text-[10px] text-muted-foreground mt-4 text-center uppercase tracking-widest font-bold">Current Reservoir Level</p>
        </motion.div>
      </div>
    </div>
  );
}
