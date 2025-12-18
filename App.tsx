
import React, { useState, useMemo } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ScheduleGrid from './components/ScheduleGrid';
import { MOCK_STAFF, MOCK_SHIFTS } from './constants';
import { Department, ViewType, MenuTab, Staff, ShiftType } from './types';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  CartesianGrid
} from 'recharts';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<MenuTab>('schedule');
  const [staffList, setStaffList] = useState<Staff[]>(MOCK_STAFF);
  const [selectedDept, setSelectedDept] = useState<string>('All Departments');
  const [viewType, setViewType] = useState<ViewType>('สัปดาห์');
  const [searchQuery, setSearchQuery] = useState('');
  const [shiftFilters, setShiftFilters] = useState<Record<string, boolean>>({
    เช้า: true,
    ดึก: true,
    หยุด: false,
  });

  // Staff Form State
  const [isAddingStaff, setIsAddingStaff] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffDept, setNewStaffDept] = useState<Department>(Department.GENERAL);
  const [tempUnavailableDates, setTempUnavailableDates] = useState<string>('');
  const [tempUnavailableDays, setTempUnavailableDays] = useState<number[]>([]);

  const weekDates = useMemo(() => {
    const dates = [];
    const baseDate = new Date('2023-10-16T00:00:00');
    for (let i = 0; i < 7; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      dates.push(d);
    }
    return dates;
  }, []);

  const filteredStaff = useMemo(() => {
    return staffList.filter(staff => {
      const deptMatch = selectedDept === 'All Departments' || staff.department === selectedDept;
      const searchMatch = staff.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          staff.department.toLowerCase().includes(searchQuery.toLowerCase());
      return deptMatch && searchMatch;
    });
  }, [staffList, selectedDept, searchQuery]);

  // --- Statistics Calculation for Reports ---
  const deptData = useMemo(() => {
    const counts: Record<string, number> = {};
    staffList.forEach(s => {
      counts[s.department] = (counts[s.department] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [staffList]);

  const shiftDistributionData = useMemo(() => {
    const counts: Record<string, number> = {
      'เวรเช้า': 0,
      'เวรบ่าย': 0,
      'เวรดึก': 0,
      'ลา': 0,
    };
    MOCK_SHIFTS.forEach(s => {
      if (counts.hasOwnProperty(s.type)) {
        counts[s.type as string]++;
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, []);

  const staffWorkloadData = useMemo(() => {
    return staffList.slice(0, 5).map(s => {
      const shiftCount = MOCK_SHIFTS.filter(sh => sh.staffId === s.id && sh.type !== ShiftType.OFF).length;
      return {
        name: s.name.replace('พว. ', ''),
        เวร: shiftCount
      };
    });
  }, [staffList]);

  const COLORS = ['#136dec', '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const handleShiftFilterChange = (type: string, checked: boolean) => {
    setShiftFilters(prev => ({ ...prev, [type]: checked }));
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName) return;

    const newStaff: Staff = {
      id: Math.random().toString(36).substr(2, 9),
      name: `พว. ${newStaffName}`,
      role: 'พยาบาลวิชาชีพ',
      department: newStaffDept,
      initials: newStaffName.substring(0, 2).toUpperCase(),
      unavailableDates: tempUnavailableDates.split(',').map(d => d.trim()).filter(d => d),
      unavailableDaysOfWeek: tempUnavailableDays,
    };

    setStaffList([...staffList, newStaff]);
    setNewStaffName('');
    setTempUnavailableDates('');
    setTempUnavailableDays([]);
    setIsAddingStaff(false);
  };

  const toggleDayOfWeek = (day: number) => {
    setTempUnavailableDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const daysOfWeek = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background-light dark:bg-background-dark text-text-primary dark:text-white">
      <Header />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          selectedDept={selectedDept}
          onDeptChange={setSelectedDept}
          shiftFilters={shiftFilters}
          onShiftFilterChange={handleShiftFilterChange}
        />
        
        <main className="flex-1 flex flex-col min-w-0 bg-background-light dark:bg-background-dark overflow-hidden">
          {activeTab === 'schedule' ? (
            <>
              {/* Toolbar Area */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 bg-surface-light dark:bg-surface-dark border-b border-border-light dark:border-border-dark sticky top-0 z-20">
                <div className="flex flex-col gap-1">
                  <h1 className="text-2xl font-bold">ตารางเวร</h1>
                  <div className="flex items-center gap-2 text-sm text-text-secondary dark:text-slate-400">
                    <button className="hover:bg-slate-100 dark:hover:bg-slate-800 rounded p-0.5 transition-colors">
                      <span className="material-symbols-outlined !text-[18px]">chevron_left</span>
                    </button>
                    <span className="font-medium text-text-primary dark:text-slate-200 mx-1">ตุลาคม 2023</span>
                    <button className="hover:bg-slate-100 dark:hover:bg-slate-800 rounded p-0.5 transition-colors">
                      <span className="material-symbols-outlined !text-[18px]">chevron_right</span>
                    </button>
                  </div>
                </div>
                
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary material-symbols-outlined !text-[20px]">search</span>
                    <input 
                      className="w-full pl-10 h-10 rounded-lg border-none bg-slate-100 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-primary/20 placeholder:text-text-secondary/70"
                      placeholder="ค้นหารายชื่อพยาบาล..." 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  
                  <div className="flex h-10 items-center rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                    {(['วัน', 'สัปดาห์', 'เดือน'] as ViewType[]).map((type) => (
                      <button
                        key={type}
                        onClick={() => setViewType(type)}
                        className={`px-3 h-full rounded-md text-sm font-medium transition-all ${
                          viewType === type 
                            ? 'bg-white dark:bg-slate-700 shadow-sm text-primary dark:text-white' 
                            : 'text-text-secondary dark:text-slate-400'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                  
                  <button className="flex items-center justify-center h-10 w-10 sm:w-auto sm:px-4 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                    <span className="material-symbols-outlined !text-[20px] sm:mr-2">download</span>
                    <span className="hidden sm:inline">ส่งออก</span>
                  </button>
                </div>
              </div>

              <ScheduleGrid 
                staff={filteredStaff}
                shifts={MOCK_SHIFTS}
                dates={weekDates}
              />

              {/* Legend Footer */}
              <div className="px-6 py-4 bg-surface-light dark:bg-surface-dark border-t border-border-light dark:border-border-dark flex items-center gap-6 overflow-x-auto text-xs sm:text-sm">
                <span className="font-semibold mr-2 whitespace-nowrap">คำอธิบาย:</span>
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <div className="size-3 rounded-full bg-blue-500"></div>
                  <span className="text-text-secondary dark:text-slate-400">เวรเช้า</span>
                </div>
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <div className="size-3 rounded-full bg-indigo-500"></div>
                  <span className="text-text-secondary dark:text-slate-400">เวรบ่าย</span>
                </div>
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <div className="size-3 rounded-full bg-slate-700"></div>
                  <span className="text-text-secondary dark:text-slate-400">เวรดึก</span>
                </div>
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <div className="size-3 rounded-full bg-orange-400"></div>
                  <span className="text-text-secondary dark:text-slate-400">เวรพิเศษ/บางส่วน</span>
                </div>
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <div className="size-3 rounded-full bg-red-400"></div>
                  <span className="text-text-secondary dark:text-slate-400">ลา</span>
                </div>
              </div>
            </>
          ) : activeTab === 'staff' ? (
            <div className="flex-1 flex flex-col p-6 overflow-auto custom-scrollbar">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-2xl font-bold">จัดการบุคลากร</h1>
                  <p className="text-text-secondary dark:text-slate-400 text-sm mt-1">เพิ่ม แก้ไข และกำหนดวันไม่สะดวกของพยาบาลในสังกัด</p>
                </div>
                <button 
                  onClick={() => setIsAddingStaff(true)}
                  className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg font-semibold transition-all shadow-md"
                >
                  <span className="material-symbols-outlined !text-[20px]">person_add</span>
                  <span>เพิ่มพยาบาลใหม่</span>
                </button>
              </div>

              {isAddingStaff && (
                <div className="mb-8 p-6 bg-white dark:bg-surface-dark rounded-xl border-2 border-primary/20 shadow-sm animate-in fade-in slide-in-from-top-4 duration-300">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">add_circle</span>
                    ข้อมูลพยาบาลใหม่
                  </h3>
                  <form onSubmit={handleAddStaff} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">ชื่อ-นามสกุล (ไม่รวมคำนำหน้า)</label>
                        <input 
                          type="text" 
                          required
                          value={newStaffName}
                          onChange={(e) => setNewStaffName(e.target.value)}
                          className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-primary"
                          placeholder="เช่น กัลยา นามดี"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">แผนก</label>
                        <select 
                          value={newStaffDept}
                          onChange={(e) => setNewStaffDept(e.target.value as Department)}
                          className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-primary"
                        >
                          {Object.values(Department).map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">วันที่ไม่สะดวกเข้าเวร (ระบุวันที่ 1-31 คั่นด้วยจุลภาค)</label>
                        <input 
                          type="text" 
                          value={tempUnavailableDates}
                          onChange={(e) => setTempUnavailableDates(e.target.value)}
                          className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-primary"
                          placeholder="เช่น 15, 20, 25"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">วันในสัปดาห์ที่ไม่สะดวก</label>
                        <div className="flex flex-wrap gap-2">
                          {daysOfWeek.map((day, idx) => (
                            <button
                              key={day}
                              type="button"
                              onClick={() => toggleDayOfWeek(idx)}
                              className={`size-10 rounded-full border text-xs font-bold transition-all ${
                                tempUnavailableDays.includes(idx)
                                  ? 'bg-primary border-primary text-white shadow-sm'
                                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                              }`}
                            >
                              {day}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2 flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                      <button 
                        type="button"
                        onClick={() => setIsAddingStaff(false)}
                        className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                      >
                        ยกเลิก
                      </button>
                      <button 
                        type="submit"
                        className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-bold shadow-sm hover:bg-primary-dark transition-all"
                      >
                        บันทึกข้อมูล
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {staffList.map((staff) => (
                  <div key={staff.id} className="bg-white dark:bg-surface-dark p-5 rounded-xl border border-border-light dark:border-border-dark hover:shadow-md transition-shadow relative group">
                    <div className="flex items-start gap-4">
                      <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold overflow-hidden border-2 border-white dark:border-slate-700 shadow-sm">
                        {staff.avatar ? (
                          <img src={staff.avatar} className="w-full h-full object-cover" />
                        ) : (
                          <span>{staff.initials}</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-lg">{staff.name}</h4>
                        <p className="text-sm text-text-secondary dark:text-slate-400">{staff.department}</p>
                        
                        <div className="mt-4 space-y-3">
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary dark:text-slate-500">วันในเดือนที่ไม่สะดวก:</span>
                            <div className="flex flex-wrap gap-1">
                              {staff.unavailableDates && staff.unavailableDates.length > 0 ? staff.unavailableDates.map(date => (
                                <span key={date} className="px-2 py-0.5 bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 rounded text-[11px] font-medium border border-orange-100 dark:border-orange-900/50">
                                  {date}
                                </span>
                              )) : <span className="text-xs text-slate-400 italic">ไม่ได้ระบุ</span>}
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary dark:text-slate-500">วันในสัปดาห์ที่ไม่สะดวก:</span>
                            <div className="flex flex-wrap gap-1">
                              {staff.unavailableDaysOfWeek && staff.unavailableDaysOfWeek.length > 0 ? staff.unavailableDaysOfWeek.map(dayIdx => (
                                <span key={dayIdx} className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded text-[11px] font-medium border border-indigo-100 dark:border-indigo-900/50">
                                  {daysOfWeek[dayIdx]}
                                </span>
                              )) : <span className="text-xs text-slate-400 italic">ไม่ได้ระบุ</span>}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'reports' ? (
            <div className="flex-1 flex flex-col p-6 overflow-auto custom-scrollbar bg-slate-50 dark:bg-background-dark">
              <div className="mb-8">
                <h1 className="text-2xl font-bold">รายงานและสถิติ</h1>
                <p className="text-text-secondary dark:text-slate-400 text-sm mt-1">สรุปข้อมูลพยาบาลและการปฏิบัติงานในสังกัด</p>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white dark:bg-surface-dark p-6 rounded-xl border border-border-light dark:border-border-dark shadow-sm">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                      <span className="material-symbols-outlined">group</span>
                    </div>
                    <span className="text-sm font-medium text-text-secondary dark:text-slate-400">พยาบาลทั้งหมด</span>
                  </div>
                  <p className="text-3xl font-bold">{staffList.length} คน</p>
                </div>
                <div className="bg-white dark:bg-surface-dark p-6 rounded-xl border border-border-light dark:border-border-dark shadow-sm">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
                      <span className="material-symbols-outlined">domain</span>
                    </div>
                    <span className="text-sm font-medium text-text-secondary dark:text-slate-400">แผนกในสังกัด</span>
                  </div>
                  <p className="text-3xl font-bold">{deptData.length} แผนก</p>
                </div>
                <div className="bg-white dark:bg-surface-dark p-6 rounded-xl border border-border-light dark:border-border-dark shadow-sm">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg">
                      <span className="material-symbols-outlined">calendar_today</span>
                    </div>
                    <span className="text-sm font-medium text-text-secondary dark:text-slate-400">จำนวนเวรรวมเดือนนี้</span>
                  </div>
                  <p className="text-3xl font-bold">{MOCK_SHIFTS.filter(s => s.type !== ShiftType.OFF).length} เวร</p>
                </div>
                <div className="bg-white dark:bg-surface-dark p-6 rounded-xl border border-border-light dark:border-border-dark shadow-sm">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg">
                      <span className="material-symbols-outlined">event_busy</span>
                    </div>
                    <span className="text-sm font-medium text-text-secondary dark:text-slate-400">จำนวนการลาเดือนนี้</span>
                  </div>
                  <p className="text-3xl font-bold">{MOCK_SHIFTS.filter(s => s.type === ShiftType.LEAVE).length} ครั้ง</p>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Department Pie Chart */}
                <div className="bg-white dark:bg-surface-dark p-6 rounded-xl border border-border-light dark:border-border-dark shadow-sm">
                  <h3 className="text-lg font-bold mb-6">สัดส่วนพยาบาลตามแผนก</h3>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={deptData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {deptData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Shift Type Distribution */}
                <div className="bg-white dark:bg-surface-dark p-6 rounded-xl border border-border-light dark:border-border-dark shadow-sm">
                  <h3 className="text-lg font-bold mb-6">ความหนาแน่นของประเภทเวร (เดือนปัจจุบัน)</h3>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={shiftDistributionData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Bar dataKey="value" name="จำนวนเวร" fill="#136dec" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Staff Workload Chart */}
                <div className="bg-white dark:bg-surface-dark p-6 rounded-xl border border-border-light dark:border-border-dark shadow-sm lg:col-span-2">
                  <h3 className="text-lg font-bold mb-6">ภาระงานรายบุคคล (จำนวนเวรรวมต่อสัปดาห์)</h3>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart layout="vertical" data={staffWorkloadData}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={100} />
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Legend />
                        <Bar dataKey="เวร" fill="#6366f1" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-center items-center justify-center p-12 text-slate-400">
              <div className="text-center">
                <span className="material-symbols-outlined !text-[64px] mb-4 block">construction</span>
                <h2 className="text-xl font-bold text-slate-600 dark:text-slate-300">ขออภัย หน้า "{activeTab}" ยังอยู่ระหว่างการพัฒนา</h2>
                <button onClick={() => setActiveTab('schedule')} className="mt-4 text-primary font-bold hover:underline">กลับไปที่ตารางเวร</button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
